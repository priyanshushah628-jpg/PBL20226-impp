const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const hospitalController = require('../controllers/hospitalController');

// Apply auth middleware to all routes in this router
router.use(authMiddleware);

// Surgery Routes
router.post('/surgeries', hospitalController.createSurgery);
router.get('/surgeries', hospitalController.getSurgeries);
router.put('/surgeries/:id', hospitalController.updateSurgery);
router.delete('/surgeries/:id', hospitalController.deleteSurgery);

// Department Routes
router.post('/departments', hospitalController.createDepartment);
router.get('/departments', hospitalController.getDepartments);
router.put('/departments/:id', hospitalController.updateDepartment);
router.delete('/departments/:id', hospitalController.deleteDepartment);

// Invoice Routes
router.post('/invoices', hospitalController.createInvoice);
router.get('/invoices', hospitalController.getInvoices);
router.put('/invoices/:id', hospitalController.updateInvoice);
router.delete('/invoices/:id', hospitalController.deleteInvoice);

// BloodRequest Routes
router.post('/blood-requests', hospitalController.createBloodRequest);
router.get('/blood-requests', hospitalController.getBloodRequests);
router.put('/blood-requests/:id', hospitalController.updateBloodRequest);
router.delete('/blood-requests/:id', hospitalController.deleteBloodRequest);

module.exports = router;
