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
const sendEmail = require('./utils/sendEmail');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Attach Socket.IO to express app so controllers can access it via req.app.get('io')
app.set('io', io);

io.on('connection', (socket) => {
  // Real-time queue subscription rooms
  socket.on('join-queue-room', (roomId) => {
    socket.join(roomId);
  });

  socket.on('disconnect', () => {});
});

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/clinic', clinicRoutes);
app.use('/api/hospital', hospitalRoutes);
app.use('/api/doctor', doctorRoutes);
app.use('/api/medicines', medicineRoutes);

app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    
    // Use the existing email service
    await sendEmail({
      to: 'priyanshu.shah@somaiya.edu',
      subject: `[Contact Form] ${subject}`,
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`
    });
    
    res.json({ success: true, message: 'Message sent successfully' });
  } catch (err) {
    console.error('Contact error:', err);
    res.status(500).json({ error: 'Failed to send message. Please try again later.' });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'MediVerse API is running' });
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

server.listen(PORT, () => console.log(`🚀 Server with Socket.IO running on port ${PORT}`));

sequelize.sync()
  .then(async () => {
    console.log('📦 Connected to Local SQLite Database');
    // Ensure new columns exist on Users table if not created yet
    try {
      await sequelize.query("ALTER TABLE Users ADD COLUMN gender VARCHAR(255);");
    } catch (e) {}
    try {
      await sequelize.query("ALTER TABLE Users ADD COLUMN dob VARCHAR(255);");
    } catch (e) {}
    try {
      await sequelize.query("ALTER TABLE Users ADD COLUMN height VARCHAR(255);");
    } catch (e) {}
    try {
      await sequelize.query("ALTER TABLE Users ADD COLUMN weight VARCHAR(255);");
    } catch (e) {}
    // Ensure new columns exist on Queues table if not created yet
    try {
      await sequelize.query("ALTER TABLE Queues ADD COLUMN date VARCHAR(255);");
    } catch (e) {}
    try {
      await sequelize.query("ALTER TABLE Queues ADD COLUMN appointmentSlot VARCHAR(255);");
    } catch (e) {}
    try {
      await sequelize.query("ALTER TABLE Queues ADD COLUMN source VARCHAR(255) DEFAULT 'ONLINE_APPOINTMENT';");
    } catch (e) {}
    try {
      await sequelize.query("ALTER TABLE ClinicSettings ADD COLUMN enableOnlineAppointments TINYINT(1) DEFAULT 1;");
    } catch (e) {}
    try {
      await sequelize.query("ALTER TABLE ClinicSettings ADD COLUMN enablePhysicalQrQueue TINYINT(1) DEFAULT 1;");
    } catch (e) {}
    try {
      await sequelize.query("ALTER TABLE ClinicSettings ADD COLUMN queueOpeningTime VARCHAR(255) DEFAULT '08:30';");
    } catch (e) {}
    try {
      await sequelize.query("ALTER TABLE ClinicSettings ADD COLUMN queueClosingTime VARCHAR(255) DEFAULT '18:00';");
    } catch (e) {}
    try {
      await sequelize.query("ALTER TABLE ClinicSettings ADD COLUMN maxQueueCapacity INTEGER DEFAULT 60;");
    } catch (e) {}
    try {
      await sequelize.query("ALTER TABLE ClinicSettings ADD COLUMN maxPatientsPerSlot INTEGER DEFAULT 10;");
    } catch (e) {}
  })
  .catch((err) => {
    console.error('❌ SQL connection error:', err);
  });
