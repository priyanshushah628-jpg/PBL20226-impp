const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const masterAdminController = require('../controllers/masterAdminController');

// Strictly protected: authenticated master_admin only
router.use(protect, protect.requireRole('master_admin'));

router.get('/overview', masterAdminController.getOverview);

router.get('/users', masterAdminController.getUsers);
router.post('/users', masterAdminController.createUser);
router.put('/users/:id', masterAdminController.updateUser);
router.delete('/users/:id', masterAdminController.deleteUser);

router.get('/facilities', masterAdminController.getFacilities);
router.post('/facilities', masterAdminController.createFacility);
router.put('/facilities/:id/verify', masterAdminController.verifyFacility);

router.get('/departments', masterAdminController.getDepartments);
router.post('/departments', masterAdminController.createDepartment);
router.put('/departments/:id', masterAdminController.updateDepartment);
router.delete('/departments/:id', masterAdminController.deleteDepartment);

router.get('/doctors', masterAdminController.getDoctors);
router.post('/doctors', masterAdminController.createDoctor);
router.put('/doctors/:id/verify', masterAdminController.verifyDoctor);

router.get('/appointments', masterAdminController.getAppointments);
router.put('/appointments/:id', masterAdminController.updateAppointment);

router.get('/orders', masterAdminController.getOrders);
router.put('/orders/:id/status', masterAdminController.updateOrderStatus);

router.get('/audit-logs', masterAdminController.getAuditLogs);

router.get('/config', masterAdminController.getConfig);
router.put('/config', masterAdminController.updateConfig);

router.get('/health', masterAdminController.getSystemHealth);

module.exports = router;
