const Schedule = require('../models/Schedule');
const Appointment = require('../models/Appointment');
const Queue = require('../models/Queue');
const User = require('../models/User');

exports.saveSchedule = async (req, res) => {
  try {
    const { doctorId, workingDays, startTime, endTime, slotDuration, breaks } = req.body;
    const clinicId = req.user.id.toString();
    
    let schedule = await Schedule.findOne({ where: { doctorId, clinicId } });
    if (schedule) {
      await schedule.update({ workingDays, startTime, endTime, slotDuration, breaks });
    } else {
      schedule = await Schedule.create({ doctorId, clinicId, workingDays, startTime, endTime, slotDuration, breaks });
    }
    res.json(schedule);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getSlots = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { date } = req.query; // YYYY-MM-DD
    
    const schedule = await Schedule.findOne({ where: { doctorId } });
    if (!schedule) return res.json([]);
    
    const dateObj = new Date(date);
    const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
    if (!schedule.workingDays.includes(dayName)) return res.json([]);
    
    const appointments = await Appointment.findAll({ where: { doctorId, date, status: 'scheduled' } });
    
    let slots = [];
    let current = new Date(`2000-01-01T${schedule.startTime}:00`);
    const end = new Date(`2000-01-01T${schedule.endTime}:00`);
    
    while (current < end) {
      let slotStart = current.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
      let slotEndObj = new Date(current.getTime() + schedule.slotDuration * 60000);
      let slotEnd = slotEndObj.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
      
      // Check breaks
      let isBreak = false;
      for (let b of schedule.breaks) {
        if (slotStart >= b.start && slotStart < b.end) {
          isBreak = true;
          break;
        }
      }
      
      // Check booked
      let isBooked = appointments.some(a => a.startTime === slotStart);
      
      if (!isBreak && !isBooked) {
        slots.push({ start: slotStart, end: slotEnd });
      }
      
      current = slotEndObj;
    }
    
    res.json(slots);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.bookAppointment = async (req, res) => {
  try {
    const { doctorId, clinicId, date, startTime, endTime } = req.body;
    const patientId = req.user.id.toString();
    
    const existing = await Appointment.findOne({ where: { doctorId, date, startTime, status: 'scheduled' } });
    if (existing) return res.status(400).json({ message: 'Slot already booked' });
    
    const appt = await Appointment.create({ patientId, clinicId, doctorId, date, startTime, endTime });
    res.json(appt);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.checkIn = async (req, res) => {
  try {
    const { doctorId, mobile, name } = req.body;
    const clinicId = req.user.id.toString();
    
    // Find if they have an appointment today
    const today = new Date().toISOString().split('T')[0];
    
    let patient = await User.findOne({ where: { phone: mobile, role: 'patient' } });
    let patientId = patient ? patient.id.toString() : null;
    
    let priority = 0;
    let appointmentId = null;
    
    if (patientId) {
      const appt = await Appointment.findOne({ where: { patientId, doctorId, date: today, status: 'scheduled' } });
      if (appt) {
        priority = 1; // Prioritize online appointments
        appointmentId = appt.id;
        await appt.update({ status: 'checked-in' });
      }
    }
    
    const q = await Queue.create({
      clinicId, doctorId, patientId, patientName: name || (patient ? patient.name : 'Walk-in Patient'),
      patientMobile: mobile, appointmentId, priority
    });
    
    res.json(q);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getQueue = async (req, res) => {
  try {
    const clinicId = req.user.id.toString();
    // Sort by priority descending (1 first), then checkInTime ascending
    const q = await Queue.findAll({ where: { clinicId, status: ['waiting', 'serving'] }, order: [['priority', 'DESC'], ['checkInTime', 'ASC']] });
    res.json(q);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const { sendWhatsAppMessage, sendCustomWhatsAppMessage } = require('../utils/whatsapp');
const MessageLog = require('../models/MessageLog');

exports.sendWhatsApp = async (req, res) => {
  try {
    const { patients, messageType, templateName, customText, variables } = req.body;
    const clinicId = req.user.id.toString();

    if (!patients || patients.length === 0) {
      return res.status(400).json({ message: 'No patients selected.' });
    }

    let successCount = 0;
    
    for (let patient of patients) {
      let result;
      if (messageType === 'template') {
        result = await sendWhatsAppMessage(patient.mobile, templateName, variables || []);
      } else {
        result = await sendCustomWhatsAppMessage(patient.mobile, customText);
      }

      await MessageLog.create({
        clinicId,
        patientId: patient.id || null,
        recipientMobile: patient.mobile,
        messageType: messageType,
        content: messageType === 'template' ? templateName : customText,
        status: result.success ? 'sent' : 'failed',
        providerResponse: result.mocked ? 'MOCKED_SUCCESS' : JSON.stringify(result.data)
      });
      
      if (result.success) successCount++;
    }

    res.json({ message: `Successfully sent messages to ${successCount} patients.` });
  } catch (err) {
    console.error('WhatsApp Error:', err.message);
    res.status(500).json({ error: 'Failed to send WhatsApp messages.' });
  }
};

