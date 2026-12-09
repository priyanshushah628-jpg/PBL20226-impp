const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const sequelize = require('./config/database');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const clinicRoutes = require('./routes/clinicRoutes');
const hospitalRoutes = require('./routes/hospitalRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const medicineRoutes = require('./routes/medicineRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const patientRoutes = require('./routes/patientRoutes');
const chatRoutes = require('./routes/chatRoutes');
const masterAdminRoutes = require('./routes/masterAdminRoutes');
const sendEmail = require('./utils/sendEmail');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Attach Socket.IO & live socket metrics helper to express app
app.set('io', io);

const socketStats = {
  totalConnectionsServed: 0
};

const getSocketMetrics = () => {
  const rooms = [];
  for (const [roomName, memberSet] of io.sockets.adapter.rooms.entries()) {
    // Exclude individual socket-id rooms to report named application rooms cleanly
    if (!io.sockets.sockets.has(roomName)) {
      rooms.push({ room: roomName, members: memberSet.size });
    }
  }
  return {
    activeConnections: io.sockets.sockets.size,
    totalConnectionsServed: socketStats.totalConnectionsServed,
    totalRooms: rooms.length,
    rooms
  };
};

io.getMetrics = getSocketMetrics;
app.set('getSocketMetrics', getSocketMetrics);

io.on('connection', (socket) => {
  socketStats.totalConnectionsServed += 1;

  // Real-time queue subscription rooms
  socket.on('join-queue-room', (roomId) => {
    if (roomId) socket.join(String(roomId));
  });

  // Patient / general user notification rooms (`user-${id}` / email room)
  socket.on('join-user-room', (payload) => {
    if (!payload) return;
    if (typeof payload === 'string' || typeof payload === 'number') {
      const val = String(payload).trim();
      if (!val) return;
      socket.join(val.startsWith('user-') ? val : `user-${val.includes('@') ? val.toLowerCase() : val}`);
      return;
    }
    if (typeof payload === 'object') {
      if (payload.userId || payload.id) {
        socket.join(`user-${String(payload.userId || payload.id).trim()}`);
      }
      if (payload.email) {
        socket.join(`user-${String(payload.email).trim().toLowerCase()}`);
      }
    }
  });

  // Doctor rooms (`doctor-${doctorId}` / `doctor-${id}`)
  socket.on('join-doctor-room', (payload) => {
    if (!payload) return;
    if (typeof payload === 'string' || typeof payload === 'number') {
      const val = String(payload).trim();
      if (!val) return;
      socket.join(val.startsWith('doctor-') ? val : `doctor-${val}`);
      return;
    }
    if (typeof payload === 'object') {
      if (payload.doctorId) socket.join(`doctor-${String(payload.doctorId).trim()}`);
      if (payload.id) socket.join(`doctor-${String(payload.id).trim()}`);
    }
  });

  // In-app Web Chat rooms
  socket.on('join-chat-room', (payload) => {
    const roomId = typeof payload === 'object' && payload ? payload.roomId : payload;
    if (roomId) socket.join(String(roomId).trim());
  });

  // Master Admin live monitor room
  socket.on('join-admin-room', () => {
    socket.join('master-admin');
  });

  // Relay typing & read receipts within a chat room
  socket.on('chat:typing', (payload) => {
    if (payload && payload.roomId) {
      socket.to(String(payload.roomId)).emit('chat:typing', payload);
    }
  });

  socket.on('chat:read', (payload) => {
    if (payload && payload.roomId) {
      socket.to(String(payload.roomId)).emit('chat:read', payload);
    }
  });

  socket.on('disconnect', () => {});
});

app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/clinic', clinicRoutes);
app.use('/api/hospital', hospitalRoutes);
app.use('/api/doctor', doctorRoutes);
app.use('/api/medicines', medicineRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/patient', patientRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/master-admin', masterAdminRoutes);

app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const emailSent = await sendEmail({
      to: 'priyanshu.shah@somaiya.edu',
      replyTo: email,
      subject: `[MediVerse Support] ${subject}`,
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`
    });

    if (!emailSent) {
      console.warn('⚠️  Contact inquiry failed SMTP dispatch:', {
        name,
        email,
        subject
      });
      return res.status(502).json({
        success: false,
        delivered: false,
        error: 'SMTP email delivery failed.'
      });
    }

    res.json({ success: true, delivered: true, message: 'Message sent successfully' });
  } catch (err) {
    console.error('Contact error:', err);
    res.status(500).json({ error: 'Failed to send message. Please try again later.' });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'MediVerse API is running', sockets: getSocketMetrics() });
});

const PORT = process.env.PORT || 5000;

require('./models/User');
require('./models/PendingRegistration');
require('./models/AuditLog');
require('./models/Surgery');
require('./models/Department');
require('./models/Invoice');
require('./models/BloodRequest');
require('./models/Schedule');
require('./models/Appointment');
require('./models/Queue');
require('./models/MessageLog');
require('./models/ClinicSetting');
require('./models/ClinicTransaction');
require('./models/DoctorConsultationLog');
require('./models/PatientHealthRecord');
require('./models/MedicineOrder');
require('./models/ChatMessage');
require('./models/PatientDoctorLink');
require('./models/PlatformSetting');

async function ensureColumns(tableName, columns) {
  const [existingCols] = await sequelize.query(`PRAGMA table_info("${tableName}");`);
  const existingNames = new Set(existingCols.map((col) => col.name));
  for (const [colName, colDef] of columns) {
    if (!existingNames.has(colName)) {
      await sequelize.query(`ALTER TABLE "${tableName}" ADD COLUMN "${colName}" ${colDef};`);
    }
  }
}

server.listen(PORT, () => console.log(`🚀 Server with Socket.IO running on port ${PORT}`));

sequelize
  .sync()
  .then(async () => {
    console.log('📦 Connected to Local SQLite Database');

    await ensureColumns('Users', [
      ['gender', 'VARCHAR(255)'],
      ['dob', 'VARCHAR(255)'],
      ['height', 'VARCHAR(255)'],
      ['weight', 'VARCHAR(255)']
    ]);

    await ensureColumns('Appointments', [
      ['hospitalId', 'VARCHAR(255)'],
      ['patientAge', 'VARCHAR(255)'],
      ['patientGender', 'VARCHAR(255)']
    ]);

    await ensureColumns('Queues', [
      ['date', 'VARCHAR(255)'],
      ['appointmentSlot', 'VARCHAR(255)'],
      ['source', "VARCHAR(255) DEFAULT 'ONLINE_APPOINTMENT'"]
    ]);

    await ensureColumns('ClinicSettings', [
      ['enableOnlineAppointments', 'TINYINT(1) DEFAULT 1'],
      ['enablePhysicalQrQueue', 'TINYINT(1) DEFAULT 1'],
      ['queueOpeningTime', "VARCHAR(255) DEFAULT '08:30'"],
      ['queueClosingTime', "VARCHAR(255) DEFAULT '18:00'"],
      ['maxQueueCapacity', 'INTEGER DEFAULT 60'],
      ['maxPatientsPerSlot', 'INTEGER DEFAULT 10']
    ]);
  })
  .catch((err) => {
    console.error('❌ SQL connection error:', err);
  });
