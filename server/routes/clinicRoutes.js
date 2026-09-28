const express = require('express');
const router = express.Router();
const clinicController = require('../controllers/clinicController');

// Doctor & Schedule Management
router.get('/doctors', clinicController.getDoctors);
router.post('/doctors', clinicController.addDoctor);
router.get('/schedule/:doctorId', clinicController.getDoctorSchedule || clinicController.getSchedule);
router.post('/schedule', clinicController.saveSchedule);

// Slots & Appointments Constraints Engine
router.get('/slots/:doctorId', clinicController.getSlots);
router.post('/appointments', clinicController.bookAppointment);
router.get('/appointments', clinicController.getAppointments);

// Real-Time Queue & Priority Management
router.get('/queue', clinicController.getQueue);
router.post('/queue/join', clinicController.joinWalkInQueue);
router.post('/queue/checkin', clinicController.checkInOnlinePatient);
router.post('/queue/call-next', clinicController.callNextPatient);
router.post('/queue/status', clinicController.updateQueueStatus);
router.post('/queue/priority-override', clinicController.staffPriorityOverride);

// Single Clinic Queue QR Generator
router.get('/qr/queue', clinicController.getQueueQr);

// Payment QR & UPI Configuration (Used by Clinic Admin & Patient Portal)
router.get('/settings', clinicController.getClinicSettings);
router.post('/settings', clinicController.saveClinicSettings);

// Transactions & Payment Ledger
router.get('/transactions', clinicController.getTransactions);
router.post('/transactions', clinicController.createTransaction);

// Patients Directory
router.get('/patients', clinicController.getPatients);

// Email Broadcasting (EmailJS / Backend dispatch)
router.post('/email/broadcast', clinicController.broadcastEmail);

module.exports = router;
