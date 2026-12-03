const express = require('express');
const router = express.Router();
const { Op, Sequelize } = require('sequelize');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const protect = require('../middleware/authMiddleware');
const { formatAppointments, formatSingleAppointment } = require('../utils/appointmentFormatter');
const {
  upsertPatientDoctorLink,
  emitAppointmentNotifications
} = require('../utils/patientDoctorLink');

/**
 * POST /api/appointments
 * Unified booking endpoint supporting both Hospital Doctors and Clinic Doctors.
 * Returns 201 and emits Socket.IO `appointment:new`.
 */
router.post('/', protect.optional, async (req, res) => {
  try {
    const {
      doctorId,
      doctorName,
      hospitalId,
      clinicId,
      facilityId,
      patientId,
      patientName,
      patientPhone,
      patientMobile,
      patientEmail,
      patientAge,
      patientGender,
      date,
      startTime,
      endTime,
      time,
      slot,
      type,
      notes,
      reason,
      paymentStatus
    } = req.body;

    // Resolve doctor record if present in Users
    let doctorUser = null;
    if (doctorId) {
      doctorUser = await User.findOne({
        where: {
          role: 'doctor',
          [Op.or]: [
            { doctorId: String(doctorId) },
            ...(/^\d+$/.test(String(doctorId)) ? [{ id: Number(doctorId) }] : [])
          ]
        }
      });
    } else if (doctorName) {
      doctorUser = await User.findOne({
        where: { role: 'doctor', name: doctorName }
      });
    }

    const effectiveDoctorId =
      (doctorUser && (doctorUser.doctorId || String(doctorUser.id))) ||
      (doctorId ? String(doctorId) : null);
    const effectiveDoctorName = (doctorUser && doctorUser.name) || doctorName || 'Dr. Specialist';

    if (!effectiveDoctorId) {
      return res.status(400).json({ error: 'doctorId is required.' });
    }

    let resolvedStartTime = startTime || time;
    let resolvedEndTime = endTime;
    if (slot && !resolvedStartTime) {
      const parts = String(slot).split(/[-–]/).map((s) => s.trim());
      resolvedStartTime = parts[0];
      resolvedEndTime = resolvedEndTime || parts[1];
    }

    const effectiveDate = date || new Date().toISOString().split('T')[0];
    const effectiveStart = resolvedStartTime || '10:00 AM';
    const effectiveEnd = resolvedEndTime || effectiveStart;

    const effectiveHospitalId =
      hospitalId ||
      (doctorUser && doctorUser.hospitalId) ||
      (facilityId && String(facilityId).startsWith('HOSP') ? String(facilityId) : null);
    const effectiveClinicId =
      clinicId ||
      (doctorUser && doctorUser.clinicId) ||
      (!effectiveHospitalId && facilityId ? String(facilityId) : null);

    // Resolve patient details from req.user when omitted
    let patientUser = null;
    if (req.user && req.user.id) {
      patientUser = await User.findByPk(req.user.id, {
        attributes: ['id', 'name', 'email', 'phone', 'age', 'gender']
      });
    }

    const effectivePatientId =
      patientId || (patientUser ? String(patientUser.id) : req.user ? String(req.user.id) : null);
    const effectivePatientName =
      patientName || (patientUser && patientUser.name) || (req.user && req.user.name) || 'Patient';
    const effectivePatientPhone =
      patientPhone || patientMobile || (patientUser && patientUser.phone) || '';
    const effectivePatientEmail =
      patientEmail || (patientUser && patientUser.email) || (req.user && req.user.email) || null;

    const appointment = await Appointment.create({
      patientId: effectivePatientId ? String(effectivePatientId) : null,
      patientName: effectivePatientName,
      patientPhone: effectivePatientPhone,
      patientEmail: effectivePatientEmail,
      patientAge: patientAge ? String(patientAge) : (patientUser && patientUser.age) || null,
      patientGender: patientGender || (patientUser && patientUser.gender) || null,
      hospitalId: effectiveHospitalId,
      clinicId: effectiveClinicId || effectiveHospitalId || null,
      doctorId: effectiveDoctorId,
      doctorName: effectiveDoctorName,
      date: effectiveDate,
      startTime: effectiveStart,
      endTime: effectiveEnd,
      type: type || (effectiveHospitalId ? 'hospital-opd' : 'online'),
      status: 'scheduled',
      paymentStatus: paymentStatus || 'pending',
      notes: notes || reason || (effectiveHospitalId ? 'Hospital OPD Appointment' : 'Clinic Appointment')
    });

    const formatted = await formatSingleAppointment(appointment);

    await upsertPatientDoctorLink({
      patientId: effectivePatientId,
      patientEmail: effectivePatientEmail,
      patientName: effectivePatientName,
      doctorId: effectiveDoctorId,
      doctorUserId: doctorUser ? doctorUser.id : null,
      doctorName: effectiveDoctorName,
      hospitalId: effectiveHospitalId || effectiveClinicId || null,
      lastAppointmentId: String(appointment.id)
    });

    await AuditLog.create({
      userId:
        (req.user && req.user.id) ||
        (effectivePatientId && /^\d+$/.test(String(effectivePatientId)) ? Number(effectivePatientId) : null),
      hospitalId: effectiveHospitalId || effectiveClinicId || null,
      action: 'APPOINTMENT_CREATED',
      entityType: 'Appointment',
      entityId: String(appointment.id)
    });

    const io = req.app && req.app.get('io');
    emitAppointmentNotifications(io, {
      formattedAppointment: formatted,
      doctorId: effectiveDoctorId,
      doctorUserId: doctorUser ? doctorUser.id : null,
      patientId: effectivePatientId,
      patientEmail: effectivePatientEmail,
      hospitalId: effectiveHospitalId,
      clinicId: effectiveClinicId
    });

    res.status(201).json({
      message: 'Appointment booked successfully.',
      appointment: formatted
    });
  } catch (err) {
    console.error('POST /api/appointments error:', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/appointments
 * Unified listing with optional filters (`doctorId`, `hospitalId`, `clinicId`, `patientId`, `patientEmail`, `date`).
 */
router.get('/', protect.optional, async (req, res) => {
  try {
    const { doctorId, hospitalId, clinicId, patientId, patientEmail, date, status } = req.query;
    const where = {};

    if (doctorId) where.doctorId = String(doctorId);
    if (hospitalId) where.hospitalId = String(hospitalId);
    if (clinicId) where.clinicId = String(clinicId);
    if (patientId) where.patientId = String(patientId);
    if (date) where.date = String(date);
    if (status) where.status = String(status).toLowerCase();

    if (patientEmail) {
      where.patientEmail = Sequelize.where(
        Sequelize.fn('LOWER', Sequelize.col('patientEmail')),
        String(patientEmail).toLowerCase().trim()
      );
    } else if (req.user && req.user.role === 'patient' && !doctorId && !patientId) {
      where[Op.or] = [
        { patientId: String(req.user.id) },
        ...(req.user.email
          ? [Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('patientEmail')), req.user.email.toLowerCase())]
          : [])
      ];
    } else if (req.user && req.user.role === 'doctor' && !doctorId) {
      const docUser = await User.findByPk(req.user.id);
      const docCode = (docUser && docUser.doctorId) || req.user.doctorId;
      where[Op.or] = [
        { doctorId: String(req.user.id) },
        ...(docCode ? [{ doctorId: docCode }] : [])
      ];
    }

    const appointments = await Appointment.findAll({
      where,
      order: [['date', 'ASC'], ['startTime', 'ASC']]
    });

    const formatted = await formatAppointments(appointments);
    res.json(formatted);
  } catch (err) {
    console.error('GET /api/appointments error:', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * PUT /api/appointments/:id/status
 */
router.put('/:id/status', protect, async (req, res) => {
  try {
    const appt = await Appointment.findByPk(req.params.id);
    if (!appt) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }

    if (req.body.status) appt.status = String(req.body.status).toLowerCase();
    if (req.body.notes !== undefined) appt.notes = req.body.notes;
    await appt.save();

    const formatted = await formatSingleAppointment(appt);
    const io = req.app && req.app.get('io');
    if (io) {
      io.emit('appointment:updated', formatted);
    }

    res.json({ message: 'Appointment updated.', appointment: formatted });
  } catch (err) {
    console.error('PUT /api/appointments/:id/status error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
