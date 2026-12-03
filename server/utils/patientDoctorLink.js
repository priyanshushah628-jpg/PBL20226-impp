const { Op, Sequelize } = require('sequelize');
const User = require('../models/User');
const PatientDoctorLink = require('../models/PatientDoctorLink');
const Appointment = require('../models/Appointment');
const DoctorConsultationLog = require('../models/DoctorConsultationLog');

const normalizeEmail = (email) => (email ? String(email).trim().toLowerCase() : null);

/**
 * Resolve a doctor User row from any combination of doctorId, numeric id, email, or name.
 */
async function resolveDoctorUser({ doctorId, doctorName, doctorEmail } = {}) {
  const conditions = [];
  if (doctorId) {
    conditions.push({ doctorId: String(doctorId) });
    if (/^\d+$/.test(String(doctorId))) {
      conditions.push({ id: Number(doctorId) });
    }
  }
  if (doctorEmail) {
    conditions.push(
      Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('email')), normalizeEmail(doctorEmail))
    );
  }
  if (conditions.length > 0) {
    const foundById = await User.findOne({
      where: {
        role: 'doctor',
        [Op.or]: conditions
      },
      attributes: { exclude: ['password', 'emailOtpHash', 'phoneOtpHash'] }
    });
    if (foundById) return foundById;
  }

  if (doctorName) {
    const rawName = String(doctorName).trim();
    const cleanName = rawName.replace(/^dr\.?\s*/i, '').trim();
    const nameMatch = await User.findOne({
      where: {
        role: 'doctor',
        [Op.or]: [
          Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('name')), rawName.toLowerCase()),
          { name: { [Op.like]: `%${cleanName}%` } }
        ]
      },
      attributes: { exclude: ['password', 'emailOtpHash', 'phoneOtpHash'] }
    });
    if (nameMatch) return nameMatch;
  }
  return null;
}

/**
 * Resolve a patient User row from patientId or patientEmail.
 */
async function resolvePatientUser({ patientId, patientEmail } = {}) {
  const normalizedEmail = normalizeEmail(patientEmail);
  let user = null;

  if (patientId && /^\d+$/.test(String(patientId))) {
    user = await User.findByPk(Number(patientId), {
      attributes: { exclude: ['password', 'emailOtpHash', 'phoneOtpHash'] }
    });
  }
  if (!user && patientId && String(patientId).includes('@')) {
    user = await User.findOne({
      where: Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('email')), normalizeEmail(patientId)),
      attributes: { exclude: ['password', 'emailOtpHash', 'phoneOtpHash'] }
    });
  }
  if (!user && normalizedEmail) {
    user = await User.findOne({
      where: Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('email')), normalizedEmail),
      attributes: { exclude: ['password', 'emailOtpHash', 'phoneOtpHash'] }
    });
  }
  return user;
}

/**
 * Upsert an active PatientDoctorLink record in SQLite.
 */
async function upsertPatientDoctorLink({
  patientId,
  patientEmail,
  patientName,
  doctorId,
  doctorUserId,
  doctorName,
  hospitalId,
  lastAppointmentId,
  status = 'active'
} = {}) {
  if (!doctorId && !doctorUserId && !doctorName) return null;

  const docUser = await resolveDoctorUser({ doctorId, doctorName });
  const effectiveDoctorId =
    (docUser && (docUser.doctorId || String(docUser.id))) ||
    (doctorId ? String(doctorId) : String(doctorUserId));
  const effectiveDoctorUserId = doctorUserId || (docUser ? docUser.id : null);
  const effectiveDoctorName = doctorName || (docUser ? docUser.name : null);
  const effectiveHospitalId = hospitalId || (docUser ? docUser.hospitalId || docUser.clinicId : null);

  const patUser = await resolvePatientUser({ patientId, patientEmail });
  const effectivePatientId =
    (patientId && !String(patientId).includes('@') ? String(patientId) : null) ||
    (patUser ? String(patUser.id) : null);
  const effectivePatientEmail =
    normalizeEmail(patientEmail) ||
    (patientId && String(patientId).includes('@') ? normalizeEmail(patientId) : null) ||
    (patUser ? normalizeEmail(patUser.email) : null);
  const effectivePatientName = patientName || (patUser ? patUser.name : null);

  if (!effectivePatientId && !effectivePatientEmail) {
    return null;
  }

  const doctorMatchers = [{ doctorId: effectiveDoctorId }];
  if (effectiveDoctorUserId) {
    doctorMatchers.push({ doctorUserId: Number(effectiveDoctorUserId) });
    doctorMatchers.push({ doctorId: String(effectiveDoctorUserId) });
  }

  const patientMatchers = [];
  if (effectivePatientId) patientMatchers.push({ patientId: effectivePatientId });
  if (effectivePatientEmail) {
    patientMatchers.push(
      Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('patientEmail')), effectivePatientEmail)
    );
  }

  let link = await PatientDoctorLink.findOne({
    where: {
      [Op.and]: [{ [Op.or]: doctorMatchers }, { [Op.or]: patientMatchers }]
    }
  });

  if (link) {
    await link.update({
      patientId: effectivePatientId || link.patientId,
      patientEmail: effectivePatientEmail || link.patientEmail,
      patientName: effectivePatientName || link.patientName,
      doctorId: effectiveDoctorId || link.doctorId,
      doctorUserId: effectiveDoctorUserId || link.doctorUserId,
      doctorName: effectiveDoctorName || link.doctorName,
      hospitalId: effectiveHospitalId || link.hospitalId,
      lastAppointmentId: lastAppointmentId ? String(lastAppointmentId) : link.lastAppointmentId,
      status: status || link.status || 'active'
    });
    return link;
  }

  link = await PatientDoctorLink.create({
    patientId: effectivePatientId,
    patientEmail: effectivePatientEmail,
    patientName: effectivePatientName,
    doctorId: effectiveDoctorId,
    doctorUserId: effectiveDoctorUserId,
    doctorName: effectiveDoctorName,
    hospitalId: effectiveHospitalId,
    lastAppointmentId: lastAppointmentId ? String(lastAppointmentId) : null,
    status: status || 'active'
  });

  return link;
}

/**
 * Build deterministic roomId for a doctor-patient pair.
 */
function buildChatRoomId({ doctorId, patientId, patientEmail } = {}) {
  const docKey = String(doctorId || 'doc').trim();
  const patKey =
    (patientId && !String(patientId).includes('@') ? String(patientId).trim() : null) ||
    normalizeEmail(patientEmail) ||
    'patient';
  return `chat-${docKey}-${patKey}`;
}

/**
 * Verify whether a doctor is strictly linked to a given patient via
 * Appointment, DoctorConsultationLog, or PatientDoctorLink.
 */
async function isDoctorLinkedToPatient(doc, { patientId, patientEmail } = {}) {
  const patUser = await resolvePatientUser({ patientId, patientEmail });
  const candidateIds = new Set();
  const candidateEmails = new Set();

  if (patientId && !String(patientId).includes('@')) candidateIds.add(String(patientId));
  if (patientId && String(patientId).includes('@')) candidateEmails.add(normalizeEmail(patientId));
  if (patientEmail) candidateEmails.add(normalizeEmail(patientEmail));
  if (patUser) {
    candidateIds.add(String(patUser.id));
    if (patUser.email) candidateEmails.add(normalizeEmail(patUser.email));
  }

  if (candidateIds.size === 0 && candidateEmails.size === 0) {
    return { linked: false, patUser: null };
  }

  const docMatchers = [];
  if (doc.doctorId) docMatchers.push({ doctorId: doc.doctorId });
  if (doc.id) docMatchers.push({ doctorId: String(doc.id) });
  if (doc.name) docMatchers.push({ doctorName: doc.name });

  const patientFilter = [];
  for (const pid of candidateIds) patientFilter.push({ patientId: pid });
  for (const pemail of candidateEmails) {
    patientFilter.push(
      Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('patientEmail')), pemail)
    );
  }

  const linkWhere = {
    [Op.and]: [
      {
        [Op.or]: [
          ...docMatchers,
          ...(doc.id && /^\d+$/.test(String(doc.id)) ? [{ doctorUserId: Number(doc.id) }] : [])
        ]
      },
      { [Op.or]: patientFilter }
    ]
  };
  const linkMatch = await PatientDoctorLink.findOne({ where: linkWhere });

  const apptMatch = await Appointment.findOne({
    where: {
      [Op.and]: [{ [Op.or]: docMatchers }, { [Op.or]: patientFilter }]
    }
  });

  let consultMatch = null;
  if (!linkMatch && !apptMatch) {
    const consultDocMatchers = [...docMatchers];
    if (doc.email) consultDocMatchers.push({ doctorEmail: normalizeEmail(doc.email) });
    consultMatch = await DoctorConsultationLog.findOne({
      where: {
        [Op.and]: [{ [Op.or]: consultDocMatchers }, { [Op.or]: patientFilter }]
      }
    });
  }

  return {
    linked: Boolean(linkMatch || apptMatch || consultMatch),
    linkMatch,
    apptMatch,
    consultMatch,
    patUser,
    candidateIds: Array.from(candidateIds),
    candidateEmails: Array.from(candidateEmails)
  };
}

/**
 * Emit Socket.IO appointment creation and notification events to doctor, patient, facility, and admin rooms.
 */
function emitAppointmentNotifications(
  io,
  {
    formattedAppointment,
    doctorId,
    doctorUserId,
    patientId,
    patientEmail,
    hospitalId,
    clinicId
  } = {}
) {
  if (!io || !formattedAppointment) return;

  const docRooms = new Set();
  if (doctorId) docRooms.add(`doctor-${doctorId}`);
  if (doctorUserId) docRooms.add(`doctor-${doctorUserId}`);

  const patientRooms = new Set();
  if (patientId) patientRooms.add(`user-${patientId}`);
  if (patientEmail) patientRooms.add(`user-${normalizeEmail(patientEmail)}`);

  io.emit('appointment:new', formattedAppointment);
  docRooms.forEach((room) => {
    io.to(room).emit('appointment:new', formattedAppointment);
    io.to(room).emit('doctor:notification', {
      type: 'appointment:new',
      title: 'New Appointment Booked',
      message: `${formattedAppointment.patientName || 'A patient'} booked an appointment for ${formattedAppointment.date} at ${formattedAppointment.startTime}.`,
      appointment: formattedAppointment,
      timestamp: new Date().toISOString()
    });
  });

  patientRooms.forEach((room) => {
    io.to(room).emit('appointment:new', formattedAppointment);
    io.to(room).emit('patient:notification', {
      type: 'appointment:new',
      title: 'Appointment Confirmed',
      message: `Your appointment with ${formattedAppointment.doctorName || 'Doctor'} on ${formattedAppointment.date} at ${formattedAppointment.startTime} is scheduled.`,
      appointment: formattedAppointment,
      timestamp: new Date().toISOString()
    });
  });

  if (hospitalId) io.to(`hospital-${hospitalId}`).emit('appointment:new', formattedAppointment);
  if (clinicId) io.to(`clinic-${clinicId}`).emit('appointment:new', formattedAppointment);
  io.to('master-admin').emit('appointment:new', formattedAppointment);
}

module.exports = {
  normalizeEmail,
  resolveDoctorUser,
  resolvePatientUser,
  upsertPatientDoctorLink,
  buildChatRoomId,
  isDoctorLinkedToPatient,
  emitAppointmentNotifications
};
