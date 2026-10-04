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

// Real-Time Unified Queue System (Online + Physical QR)
router.get('/queue', clinicController.getQueue);
router.post('/queue/join', clinicController.joinWalkInQueue);
router.post('/queue/qr-join', clinicController.joinQrQueue);
router.post('/queue/checkin', clinicController.checkInOnlinePatient);
router.post('/queue/action', clinicController.executeQueueAction);
router.post('/queue/call-next', clinicController.callNextPatient);
router.post('/queue/status', clinicController.updateQueueStatus);
router.get('/queue/patient/:patientIdOrPhone', clinicController.getPatientQueueStatus);

// Dedicated "Join Today's Queue" QR Generator for Doctors & Clinic
router.get('/qr/queue', clinicController.getQueueQr);
router.get('/qr/doctor-queue/:doctorId', clinicController.getDoctorQueueQr);
router.post('/qr/doctor-queue/toggle', clinicController.toggleQueueQr);

// Clinic & Queue Settings
router.get('/settings', clinicController.getClinicSettings);
router.post('/settings', clinicController.saveClinicSettings);

// Transactions & Payment Ledger
router.get('/transactions', clinicController.getTransactions);
router.post('/transactions', clinicController.createTransaction);

// Patients Directory
router.get('/patients', clinicController.getPatients);

// Email Broadcasting
router.post('/email/broadcast', clinicController.broadcastEmail);

module.exports = router;
