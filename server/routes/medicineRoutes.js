const express = require('express');
const router = express.Router();
const { Op, Sequelize } = require('sequelize');
const { searchMedicine } = require('../services/medicineService');
const MedicineOrder = require('../models/MedicineOrder');
const protect = require('../middleware/authMiddleware');

/**
 * GET /api/medicines/search?q=Neurobion%20Forte
 */
router.get('/search', async (req, res) => {
  try {
    const query = req.query.q || req.query.query || req.query.name || '';

    if (!query || !query.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a search query parameter (e.g. ?q=Dolo%20650)'
      });
    }

    const result = await searchMedicine(query);

    if (result.success) {
      return res.json(result);
    }
    return res.status(404).json(result);
  } catch (err) {
    console.error('[Medicine Route Error]:', err);
    return res.status(500).json({
      success: false,
      message: 'Medicine not found'
    });
  }
});

/**
 * GET /api/medicines/orders
 * Returns orders scoped to patient (if patient) or medical center / hospital.
 */
router.get('/orders', protect, async (req, res) => {
  try {
    const where = {};
    if (req.user.role === 'patient') {
      where[Op.or] = [
        { patientId: String(req.user.id) },
        ...(req.user.email
          ? [{ patientEmail: Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('patientEmail')), req.user.email.toLowerCase()) }]
          : [])
      ];
    } else if (req.user.role === 'medical') {
      const medIds = [req.user.medicalCenterId, String(req.user.id)].filter(Boolean);
      where[Op.or] = [
        { medicalCenterId: { [Op.in]: medIds } },
        { medicalCenterId: null }
      ];
    }

    const orders = await MedicineOrder.findAll({
      where,
      order: [['createdAt', 'DESC']]
    });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/medicines/orders
 */
router.post('/orders', protect, async (req, res) => {
  try {
    const {
      items,
      totalAmount,
      medicalCenterId,
      medicalName,
      deliveryAddress,
      paymentMethod,
      paymentStatus,
      prescriptionUrl,
      notes,
      patientName,
      patientPhone,
      patientEmail
    } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'At least one medicine item is required.' });
    }

    const orderNumber = `ORD-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
    const order = await MedicineOrder.create({
      orderNumber,
      patientId: String(req.user.id),
      patientName: patientName || req.user.name || 'Patient',
      patientEmail: (patientEmail || req.user.email || '').toLowerCase() || null,
      patientPhone: patientPhone || null,
      medicalCenterId: medicalCenterId || 'MED-1',
      medicalName: medicalName || 'Somaiya Medical Center',
      deliveryAddress: deliveryAddress || null,
      items,
      totalAmount: Number(totalAmount) || 0,
      paymentMethod: paymentMethod || 'UPI',
      paymentStatus: paymentStatus || 'Paid',
      status: 'Pending',
      prescriptionUrl: prescriptionUrl || null,
      notes: notes || null
    });

    const io = req.app && req.app.get('io');
    if (io) {
      io.emit('medicine-order:new', order);
    }

    res.status(201).json({ message: 'Medicine order placed successfully.', order });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * PUT /api/medicines/orders/:id
 */
router.put('/orders/:id', protect, async (req, res) => {
  try {
    const order = await MedicineOrder.findByPk(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found.' });

    const allowed =
      req.user.role === 'medical' ||
      req.user.role === 'hospital' ||
      req.user.role === 'master_admin' ||
      String(order.patientId) === String(req.user.id);
    if (!allowed) {
      return res.status(403).json({ error: 'Forbidden.' });
    }

    if (req.body.status !== undefined) order.status = req.body.status;
    if (req.body.paymentStatus !== undefined) order.paymentStatus = req.body.paymentStatus;
    if (req.body.notes !== undefined) order.notes = req.body.notes;
    await order.save();

    const io = req.app && req.app.get('io');
    if (io) {
      io.emit('medicine-order:updated', order);
    }

    res.json({ message: 'Order updated.', order });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
