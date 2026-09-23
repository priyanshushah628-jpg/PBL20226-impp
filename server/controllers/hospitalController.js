const Surgery = require('../models/Surgery');
const Department = require('../models/Department');
const Invoice = require('../models/Invoice');
const BloodRequest = require('../models/BloodRequest');
const { Op } = require('sequelize');

const timeToMinutes = (timeStr) => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + (minutes || 0);
};

// --- Surgery CRUD ---
exports.createSurgery = async (req, res) => {
  try {
    const { scheduledDate, otRoom, surgeonName, startTime, estimatedDurationMinutes } = req.body;

    // Conflict detection
    const existingSurgeries = await Surgery.findAll({
      where: {
        hospitalId: req.user.hospitalId,
        scheduledDate,
        [Op.or]: [{ otRoom }, { surgeonName }]
      }
    });

    const newStart = timeToMinutes(startTime);
    const newEnd = newStart + parseInt(estimatedDurationMinutes);

    for (const surgery of existingSurgeries) {
      const existingStart = timeToMinutes(surgery.startTime);
      const existingEnd = existingStart + surgery.estimatedDurationMinutes;

      // Overlap condition
      if (newStart < existingEnd && newEnd > existingStart) {
        return res.status(409).json({ error: 'Conflict: otRoom or surgeonName is already booked for this time.' });
      }
    }

    const surgery = await Surgery.create({ ...req.body, hospitalId: req.user.hospitalId });
    res.status(201).json(surgery);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.getSurgeries = async (req, res) => {
  try {
    const where = (req.user && req.user.hospitalId) ? { hospitalId: req.user.hospitalId } : {};
    const surgeries = await Surgery.findAll({ where });
    res.json(surgeries);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateSurgery = async (req, res) => {
  try {
    const surgery = await Surgery.findOne({ where: { id: req.params.id, hospitalId: req.user.hospitalId } });
    if (!surgery) return res.status(404).json({ error: 'Not found' });
    await surgery.update(req.body);
    res.json(surgery);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.deleteSurgery = async (req, res) => {
  try {
    const surgery = await Surgery.findOne({ where: { id: req.params.id, hospitalId: req.user.hospitalId } });
    if (!surgery) return res.status(404).json({ error: 'Not found' });
    await surgery.destroy();
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// --- Department CRUD ---
exports.createDepartment = async (req, res) => {
  try {
    const department = await Department.create({ ...req.body, hospitalId: req.user.hospitalId });
    res.status(201).json(department);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.getDepartments = async (req, res) => {
  try {
    const where = (req.user && req.user.hospitalId) ? { hospitalId: req.user.hospitalId } : {};
    const departments = await Department.findAll({ where });
    res.json(departments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateDepartment = async (req, res) => {
  try {
    const department = await Department.findOne({ where: { id: req.params.id, hospitalId: req.user.hospitalId } });
    if (!department) return res.status(404).json({ error: 'Not found' });
    await department.update(req.body);
    res.json(department);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.deleteDepartment = async (req, res) => {
  try {
    const department = await Department.findOne({ where: { id: req.params.id, hospitalId: req.user.hospitalId } });
    if (!department) return res.status(404).json({ error: 'Not found' });
    await department.destroy();
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// --- Invoice CRUD ---
exports.createInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.create({ ...req.body, hospitalId: req.user.hospitalId });
    res.status(201).json(invoice);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.getInvoices = async (req, res) => {
  try {
    const where = (req.user && req.user.hospitalId) ? { hospitalId: req.user.hospitalId } : {};
    const invoices = await Invoice.findAll({ where });
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findOne({ where: { id: req.params.id, hospitalId: req.user.hospitalId } });
    if (!invoice) return res.status(404).json({ error: 'Not found' });
    await invoice.update(req.body);
    res.json(invoice);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.deleteInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findOne({ where: { id: req.params.id, hospitalId: req.user.hospitalId } });
    if (!invoice) return res.status(404).json({ error: 'Not found' });
    await invoice.destroy();
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// --- BloodRequest CRUD ---
exports.createBloodRequest = async (req, res) => {
  try {
    const request = await BloodRequest.create({ ...req.body, hospitalId: req.user.hospitalId });
    res.status(201).json(request);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.getBloodRequests = async (req, res) => {
  try {
    const where = (req.user && req.user.hospitalId) ? { hospitalId: req.user.hospitalId } : {};
    const requests = await BloodRequest.findAll({ where });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateBloodRequest = async (req, res) => {
  try {
    const request = await BloodRequest.findOne({ where: { id: req.params.id, hospitalId: req.user.hospitalId } });
    if (!request) return res.status(404).json({ error: 'Not found' });
    await request.update(req.body);
    res.json(request);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.deleteBloodRequest = async (req, res) => {
  try {
    const request = await BloodRequest.findOne({ where: { id: req.params.id, hospitalId: req.user.hospitalId } });
    if (!request) return res.status(404).json({ error: 'Not found' });
    await request.destroy();
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
