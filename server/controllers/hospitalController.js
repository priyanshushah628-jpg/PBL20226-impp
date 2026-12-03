const Surgery = require('../models/Surgery');
const Department = require('../models/Department');
const Invoice = require('../models/Invoice');
const BloodRequest = require('../models/BloodRequest');
const { Op } = require('sequelize');

const getHospitalId = (req) => {
  if (!req.user) return null;
  return req.user.hospitalId || (req.user.id ? String(req.user.id) : null);
};

/**
 * Safely parse 24h ("HH:MM", "HH:MM:SS") or 12h ("HH:MM AM/PM") into minutes since midnight.
 * Returns null if missing or malformed.
 */
const timeToMinutes = (timeStr) => {
  if (typeof timeStr !== 'string') return null;
  const trimmed = timeStr.trim();
  if (!trimmed) return null;

  const match12 = trimmed.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)$/i);
  if (match12) {
    let hours = parseInt(match12[1], 10);
    const minutes = parseInt(match12[2], 10);
    const mer = match12[3].toUpperCase();
    if (hours < 1 || hours > 12 || minutes < 0 || minutes > 59) return null;
    if (mer === 'PM' && hours < 12) hours += 12;
    if (mer === 'AM' && hours === 12) hours = 0;
    return hours * 60 + minutes;
  }

  const match24 = trimmed.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (!match24) return null;
  const hours = parseInt(match24[1], 10);
  const minutes = parseInt(match24[2], 10);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return hours * 60 + minutes;
};

const minutesToTime24 = (totalMinutes) => {
  const h = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const m = String(totalMinutes % 60).padStart(2, '0');
  return `${h}:${m}:00`;
};

const parseDurationMinutes = (rawDuration) => {
  if (rawDuration === undefined || rawDuration === null || rawDuration === '') return 60;
  if (typeof rawDuration === 'number') {
    return Number.isFinite(rawDuration) && rawDuration > 0 ? Math.round(rawDuration) : null;
  }
  const str = String(rawDuration).trim().toLowerCase();
  if (/^\d+(\.\d+)?$/.test(str)) {
    const val = Math.round(Number(str));
    return val > 0 ? val : null;
  }
  const hourMatch = str.match(/^(\d+(?:\.\d+)?)\s*(h|hr|hrs|hour|hours)$/);
  if (hourMatch) {
    const mins = Math.round(parseFloat(hourMatch[1]) * 60);
    return mins > 0 ? mins : null;
  }
  const minMatch = str.match(/^(\d+)\s*(m|min|mins|minute|minutes)$/);
  if (minMatch) {
    const mins = parseInt(minMatch[1], 10);
    return mins > 0 ? mins : null;
  }
  return null;
};

const normalizeSurgeryPayload = (body = {}) => {
  const patientName = body.patientName || body.patient;
  const procedureName = body.procedureName || body.surgery || body.procedure;
  const surgeonName = body.surgeonName || body.surgeon;
  const otRoom = body.otRoom || body.room;
  const scheduledDate = body.scheduledDate || body.date;
  const rawStartTime = body.startTime || body.time;
  const durationMinutes = parseDurationMinutes(body.estimatedDurationMinutes ?? body.duration);
  const priority = body.priority || 'Normal';
  const status = body.status || 'Scheduled';

  return {
    patientName: patientName ? String(patientName).trim() : '',
    procedureName: procedureName ? String(procedureName).trim() : '',
    surgeonName: surgeonName ? String(surgeonName).trim() : '',
    otRoom: otRoom ? String(otRoom).trim() : '',
    scheduledDate: scheduledDate ? String(scheduledDate).trim() : '',
    rawStartTime,
    durationMinutes,
    priority,
    status
  };
};

// --- Surgery CRUD ---
exports.createSurgery = async (req, res) => {
  try {
    const hospitalId = getHospitalId(req);
    const normalized = normalizeSurgeryPayload(req.body);

    if (
      !normalized.patientName ||
      !normalized.procedureName ||
      !normalized.surgeonName ||
      !normalized.otRoom ||
      !normalized.scheduledDate ||
      !normalized.rawStartTime
    ) {
      return res.status(400).json({
        error: 'patientName, procedureName/surgery, surgeonName/surgeon, otRoom/room, scheduledDate/date, and startTime/time are required.'
      });
    }

    const newStart = timeToMinutes(normalized.rawStartTime);
    if (newStart === null) {
      return res.status(400).json({ error: 'Invalid startTime format. Expected HH:MM (e.g. 09:30 or 02:30 PM).' });
    }

    if (normalized.durationMinutes === null) {
      return res.status(400).json({ error: 'Invalid estimatedDurationMinutes/duration value.' });
    }

    const newEnd = newStart + normalized.durationMinutes;

    // Conflict detection
    const existingSurgeries = await Surgery.findAll({
      where: {
        hospitalId,
        scheduledDate: normalized.scheduledDate,
        [Op.or]: [{ otRoom: normalized.otRoom }, { surgeonName: normalized.surgeonName }]
      }
    });

    for (const surgery of existingSurgeries) {
      const existingStart = timeToMinutes(String(surgery.startTime || ''));
      if (existingStart === null) continue;
      const existingEnd = existingStart + (Number(surgery.estimatedDurationMinutes) || 60);

      if (newStart < existingEnd && newEnd > existingStart) {
        return res.status(409).json({ error: 'Conflict: otRoom or surgeonName is already booked for this time.' });
      }
    }

    const surgery = await Surgery.create({
      patientName: normalized.patientName,
      procedureName: normalized.procedureName,
      surgeonName: normalized.surgeonName,
      otRoom: normalized.otRoom,
      scheduledDate: normalized.scheduledDate,
      startTime: minutesToTime24(newStart),
      estimatedDurationMinutes: normalized.durationMinutes,
      priority: normalized.priority,
      status: normalized.status,
      hospitalId
    });
    res.status(201).json(surgery);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.getSurgeries = async (req, res) => {
  try {
    const hospitalId = getHospitalId(req);
    const where = hospitalId ? { hospitalId } : {};
    const surgeries = await Surgery.findAll({ where });
    res.json(surgeries);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateSurgery = async (req, res) => {
  try {
    const hospitalId = getHospitalId(req);
    const surgery = await Surgery.findOne({ where: { id: req.params.id, hospitalId } });
    if (!surgery) return res.status(404).json({ error: 'Not found' });

    const updates = {};
    if (req.body.patientName || req.body.patient) updates.patientName = req.body.patientName || req.body.patient;
    if (req.body.procedureName || req.body.surgery || req.body.procedure) {
      updates.procedureName = req.body.procedureName || req.body.surgery || req.body.procedure;
    }
    if (req.body.surgeonName || req.body.surgeon) updates.surgeonName = req.body.surgeonName || req.body.surgeon;
    if (req.body.otRoom || req.body.room) updates.otRoom = req.body.otRoom || req.body.room;
    if (req.body.scheduledDate || req.body.date) updates.scheduledDate = req.body.scheduledDate || req.body.date;
    if (req.body.startTime || req.body.time) {
      const mins = timeToMinutes(req.body.startTime || req.body.time);
      if (mins === null) {
        return res.status(400).json({ error: 'Invalid startTime format. Expected HH:MM.' });
      }
      updates.startTime = minutesToTime24(mins);
    }
    if (req.body.estimatedDurationMinutes !== undefined || req.body.duration !== undefined) {
      const dur = parseDurationMinutes(req.body.estimatedDurationMinutes ?? req.body.duration);
      if (dur === null) {
        return res.status(400).json({ error: 'Invalid duration value.' });
      }
      updates.estimatedDurationMinutes = dur;
    }
    if (req.body.priority !== undefined) updates.priority = req.body.priority;
    if (req.body.status !== undefined) updates.status = req.body.status;

    await surgery.update(updates);
    res.json(surgery);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.deleteSurgery = async (req, res) => {
  try {
    const hospitalId = getHospitalId(req);
    const surgery = await Surgery.findOne({ where: { id: req.params.id, hospitalId } });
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
    const hospitalId = getHospitalId(req);
    const name = (req.body.name || req.body.departmentName || '').trim();
    if (!name) {
      return res.status(400).json({ error: 'Department name is required.' });
    }
    const headDoctor = (req.body.headDoctor || req.body.head || 'TBD').trim();
    const capacityRaw = req.body.capacity ?? req.body.beds ?? 20;
    const capacity = parseInt(capacityRaw, 10);

    const department = await Department.create({
      name,
      headDoctor,
      capacity: Number.isFinite(capacity) && capacity > 0 ? capacity : 20,
      hospitalId
    });
    res.status(201).json(department);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.getDepartments = async (req, res) => {
  try {
    const hospitalId = getHospitalId(req);
    const where = hospitalId ? { hospitalId } : {};
    const departments = await Department.findAll({ where });
    res.json(departments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateDepartment = async (req, res) => {
  try {
    const hospitalId = getHospitalId(req);
    const department = await Department.findOne({ where: { id: req.params.id, hospitalId } });
    if (!department) return res.status(404).json({ error: 'Not found' });
    const updates = {};
    if (req.body.name || req.body.departmentName) updates.name = req.body.name || req.body.departmentName;
    if (req.body.headDoctor || req.body.head) updates.headDoctor = req.body.headDoctor || req.body.head;
    if (req.body.capacity !== undefined || req.body.beds !== undefined) {
      updates.capacity = parseInt(req.body.capacity ?? req.body.beds, 10) || department.capacity;
    }
    await department.update(updates);
    res.json(department);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.deleteDepartment = async (req, res) => {
  try {
    const hospitalId = getHospitalId(req);
    const department = await Department.findOne({ where: { id: req.params.id, hospitalId } });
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
    const hospitalId = getHospitalId(req);
    const patientName = (req.body.patientName || req.body.patient || '').trim();
    const amount = Number(req.body.amount);

    if (!patientName || !Number.isFinite(amount) || amount < 0) {
      return res.status(400).json({ error: 'Valid patientName/patient and amount are required.' });
    }

    const invoiceNumber =
      (req.body.invoiceNumber && String(req.body.invoiceNumber).trim()) ||
      `INV-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
    const status = req.body.status || 'Pending';
    const date = req.body.date ? new Date(req.body.date) : new Date();
    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({ error: 'Invalid invoice date.' });
    }

    const invoice = await Invoice.create({
      patientName,
      invoiceNumber,
      amount,
      status,
      date,
      hospitalId
    });
    res.status(201).json(invoice);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.getInvoices = async (req, res) => {
  try {
    const hospitalId = getHospitalId(req);
    const where = hospitalId ? { hospitalId } : {};
    const invoices = await Invoice.findAll({ where });
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateInvoice = async (req, res) => {
  try {
    const hospitalId = getHospitalId(req);
    const invoice = await Invoice.findOne({ where: { id: req.params.id, hospitalId } });
    if (!invoice) return res.status(404).json({ error: 'Not found' });
    const updates = { ...req.body };
    if (req.body.patient && !req.body.patientName) updates.patientName = req.body.patient;
    delete updates.hospitalId;
    await invoice.update(updates);
    res.json(invoice);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.deleteInvoice = async (req, res) => {
  try {
    const hospitalId = getHospitalId(req);
    const invoice = await Invoice.findOne({ where: { id: req.params.id, hospitalId } });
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
    const hospitalId = getHospitalId(req);
    const bloodGroup = (req.body.bloodGroup || req.body.type || '').trim();
    const units = parseInt(req.body.units ?? 1, 10);

    if (!bloodGroup || !Number.isFinite(units) || units <= 0) {
      return res.status(400).json({ error: 'Valid bloodGroup/type and positive units are required.' });
    }

    const request = await BloodRequest.create({
      bloodGroup,
      units,
      urgency: req.body.urgency || 'Normal',
      status: req.body.status || 'Pending',
      hospitalId
    });
    res.status(201).json(request);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.getBloodRequests = async (req, res) => {
  try {
    const hospitalId = getHospitalId(req);
    const where = hospitalId ? { hospitalId } : {};
    const requests = await BloodRequest.findAll({ where });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateBloodRequest = async (req, res) => {
  try {
    const hospitalId = getHospitalId(req);
    const request = await BloodRequest.findOne({ where: { id: req.params.id, hospitalId } });
    if (!request) return res.status(404).json({ error: 'Not found' });
    const updates = { ...req.body };
    if (req.body.type && !req.body.bloodGroup) updates.bloodGroup = req.body.type;
    delete updates.hospitalId;
    await request.update(updates);
    res.json(request);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.deleteBloodRequest = async (req, res) => {
  try {
    const hospitalId = getHospitalId(req);
    const request = await BloodRequest.findOne({ where: { id: req.params.id, hospitalId } });
    if (!request) return res.status(404).json({ error: 'Not found' });
    await request.destroy();
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
