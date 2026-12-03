const express = require('express');
const router = express.Router();
const { Op, Sequelize } = require('sequelize');
const protect = require('../middleware/authMiddleware');
const PatientHealthRecord = require('../models/PatientHealthRecord');

router.use(protect);

const buildOwnershipFilter = (req) => {
  const email = (req.query.patientEmail || req.user.email || '').toLowerCase().trim();
  const userId = req.query.userId || req.user.id;
  if (req.user.role === 'hospital' || req.user.role === 'doctor' || req.user.role === 'master_admin') {
    if (req.query.userId) return { userId: Number(req.query.userId) };
    if (req.query.patientEmail) {
      return {
        patientEmail: Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('patientEmail')), email)
      };
    }
  }
  return {
    [Op.or]: [
      { userId: Number(userId) },
      ...(email ? [{ patientEmail: Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('patientEmail')), email) }] : [])
    ]
  };
};

const canModifyRecord = (reqUser, record) => {
  if (!reqUser || !record) return false;
  if (reqUser.role === 'hospital' || reqUser.role === 'master_admin') return true;
  if (record.userId && String(record.userId) === String(reqUser.id)) return true;
  if (record.patientEmail && reqUser.email && record.patientEmail.toLowerCase() === reqUser.email.toLowerCase()) {
    return true;
  }
  return false;
};

// Generic CRUD for patient health records
router.get('/records', async (req, res) => {
  try {
    const where = buildOwnershipFilter(req);
    if (req.query.type) where.recordType = String(req.query.type);
    const records = await PatientHealthRecord.findAll({
      where,
      order: [['createdAt', 'DESC']]
    });
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/records', async (req, res) => {
  try {
    const { recordType, title, data, recordedDate } = req.body;
    if (!recordType) {
      return res.status(400).json({ error: 'recordType is required.' });
    }
    const record = await PatientHealthRecord.create({
      userId: req.user.id,
      patientEmail: req.user.email ? req.user.email.toLowerCase() : null,
      recordType: String(recordType),
      title: title || recordType,
      data: data || req.body,
      recordedDate: recordedDate || new Date().toISOString().split('T')[0]
    });
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/records/:id', async (req, res) => {
  try {
    const record = await PatientHealthRecord.findByPk(req.params.id);
    if (!record) return res.status(404).json({ error: 'Record not found.' });
    if (!canModifyRecord(req.user, record)) {
      return res.status(403).json({ error: 'Forbidden.' });
    }
    await record.update({
      title: req.body.title !== undefined ? req.body.title : record.title,
      data: req.body.data !== undefined ? req.body.data : record.data,
      recordedDate: req.body.recordedDate !== undefined ? req.body.recordedDate : record.recordedDate
    });
    res.json(record);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/records/:id', async (req, res) => {
  try {
    const record = await PatientHealthRecord.findByPk(req.params.id);
    if (!record) return res.status(404).json({ error: 'Record not found.' });
    if (!canModifyRecord(req.user, record)) {
      return res.status(403).json({ error: 'Forbidden.' });
    }
    await record.destroy();
    res.json({ message: 'Record deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Unified Health State snapshot (GET / PUT)
router.get('/health-state', async (req, res) => {
  try {
    const record = await PatientHealthRecord.findOne({
      where: { ...buildOwnershipFilter(req), recordType: 'health_state' },
      order: [['updatedAt', 'DESC']]
    });
    res.json(record ? record.data : {});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/health-state', async (req, res) => {
  try {
    let record = await PatientHealthRecord.findOne({
      where: { userId: req.user.id, recordType: 'health_state' }
    });
    if (record) {
      await record.update({ data: req.body });
    } else {
      record = await PatientHealthRecord.create({
        userId: req.user.id,
        patientEmail: req.user.email ? req.user.email.toLowerCase() : null,
        recordType: 'health_state',
        title: 'Patient Health State',
        data: req.body,
        recordedDate: new Date().toISOString().split('T')[0]
      });
    }
    res.json({ message: 'Health state saved.', data: record.data });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Resource-specific shortcuts (vaccinations, allergies, medicines, insurance, ehr)
const RESOURCE_TYPE_MAP = {
  vaccinations: 'vaccination',
  allergies: 'allergy',
  medicines: 'medicine',
  insurance: 'insurance',
  ehr: 'ehr'
};

Object.entries(RESOURCE_TYPE_MAP).forEach(([routeSegment, recordType]) => {
  router.get(`/${routeSegment}`, async (req, res) => {
    try {
      const records = await PatientHealthRecord.findAll({
        where: { ...buildOwnershipFilter(req), recordType },
        order: [['createdAt', 'DESC']]
      });
      res.json(records);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  router.post(`/${routeSegment}`, async (req, res) => {
    try {
      const title = req.body.title || req.body.name || req.body.vaccine || req.body.allergen || req.body.medicineName || req.body.provider || recordType;
      const record = await PatientHealthRecord.create({
        userId: req.user.id,
        patientEmail: req.user.email ? req.user.email.toLowerCase() : null,
        recordType,
        title,
        data: req.body.data || req.body,
        recordedDate: req.body.date || req.body.recordedDate || new Date().toISOString().split('T')[0]
      });
      res.status(201).json(record);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  router.delete(`/${routeSegment}/:id`, async (req, res) => {
    try {
      const record = await PatientHealthRecord.findOne({ where: { id: req.params.id, recordType } });
      if (!record) return res.status(404).json({ error: 'Record not found.' });
      if (!canModifyRecord(req.user, record)) {
        return res.status(403).json({ error: 'Forbidden.' });
      }
      await record.destroy();
      res.json({ message: 'Deleted.' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
});

module.exports = router;
