const express = require('express');
const router = express.Router();
const clinicController = require('../controllers/clinicController');
const protect = require('../middleware/authMiddleware');

router.post('/schedule', protect, clinicController.saveSchedule);
router.get('/slots/:doctorId', clinicController.getSlots);
router.post('/appointments', protect, clinicController.bookAppointment);
router.post('/queue/checkin', protect, clinicController.checkIn);
router.get('/queue', protect, clinicController.getQueue);

router.post('/whatsapp', protect, clinicController.sendWhatsApp);
module.exports = router;


