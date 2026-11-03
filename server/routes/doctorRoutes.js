const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const doctorController = require('../controllers/doctorController');

// Secure all doctor routes with auth token verification
router.use(authMiddleware);

// Profile
router.get('/profile', doctorController.getProfile);
router.put('/profile', doctorController.updateProfile);

// Appointments & Calendar
router.get('/appointments', doctorController.getAppointments);
router.get('/calendar', doctorController.getCalendar);
router.post('/appointments', doctorController.createAppointment);
router.put('/appointments/:id/status', doctorController.updateAppointmentStatus);

// Patient Details with Strict Privacy Isolation
router.get('/patient-details', doctorController.getPatientDetails);

// Consultation Log Book & Digital Rx
router.get('/logbook', doctorController.getLogBook);
router.post('/consultation', doctorController.recordConsultation);

module.exports = router;
