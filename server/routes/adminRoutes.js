const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const protect = require('../middleware/authMiddleware');

router.post('/doctors', protect, adminController.addDoctor);
router.get('/doctors', protect.optional, adminController.getDoctors);
router.get('/facilities', adminController.getFacilities);

module.exports = router;
