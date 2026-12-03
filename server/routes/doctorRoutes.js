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

// Schedule & Slot Management
router.get('/schedule', doctorController.getSchedule);
router.put('/schedule', doctorController.updateSchedule);

// Connected Patients & Analytics
router.get('/patients', doctorController.getPatients);
router.get('/analytics', doctorController.getAnalytics);

// Patient Details & Scoped EHR with Strict Privacy Isolation
router.get('/patient-details', doctorController.getPatientDetails);
router.get('/patients/:patientId/records', doctorController.getPatientDetails);

// Consultation Log Book & Digital Rx (support both singular and plural endpoints)
router.get('/logbook', doctorController.getLogBook);
router.post('/consultation', doctorController.recordConsultation);
router.post('/consultations', doctorController.recordConsultation);

module.exports = router;
