require('dotenv').config();
const express = require('express');
const cors = require('cors');
const sequelize = require('./config/database');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const clinicRoutes = require('./routes/clinicRoutes');
const hospitalRoutes = require('./routes/hospitalRoutes');
const medicineRoutes = require('./routes/medicineRoutes');
const sendEmail = require('./utils/sendEmail');

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/clinic', clinicRoutes);
app.use('/api/hospital', hospitalRoutes);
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

sequelize.sync({ alter: true })
  .then(() => {
    console.log('📦 Connected to Local SQLite Database');
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('❌ SQL connection error:', err);
  });




