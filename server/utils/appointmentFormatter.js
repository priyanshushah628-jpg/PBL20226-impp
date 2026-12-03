const User = require('../models/User');
const { Op } = require('sequelize');

const DISPLAY_STATUS_MAP = {
  scheduled: 'Scheduled',
  confirmed: 'Confirmed',
  'checked-in': 'Checked-in',
  checked_in: 'Checked-in',
  booked: 'Scheduled',
  waiting: 'Checked-in',
  serving: 'In Consultation',
  in_consultation: 'In Consultation',
  completed: 'Completed',
  cancelled: 'Cancelled',
  missed: 'Missed',
  late: 'Late'
};

function normalizeDisplayStatus(rawStatus) {
  if (!rawStatus) return 'Scheduled';
  const key = String(rawStatus).trim().toLowerCase();
  return DISPLAY_STATUS_MAP[key] || rawStatus;
}

/**
 * Enrich an array of Appointment instances with normalized display fields
 * (`time`, `reason`, display `status`, `patientAge`, `patientGender`) alongside raw DB fields.
 */
async function formatAppointments(appointments) {
  if (!Array.isArray(appointments) || appointments.length === 0) return [];

  const patientIds = [];
  const patientEmails = [];
  for (const a of appointments) {
    if (a.patientId && /^\d+$/.test(String(a.patientId))) {
      patientIds.push(Number(a.patientId));
    }
    if (a.patientEmail) {
      patientEmails.push(String(a.patientEmail).toLowerCase().trim());
    }
  }

  const userFilters = [];
  if (patientIds.length > 0) userFilters.push({ id: { [Op.in]: patientIds } });
  if (patientEmails.length > 0) userFilters.push({ email: { [Op.in]: patientEmails } });

  const users = userFilters.length > 0
    ? await User.findAll({
        where: { [Op.or]: userFilters },
        attributes: ['id', 'email', 'age', 'gender']
      })
    : [];

  const byId = new Map();
  const byEmail = new Map();
  for (const u of users) {
    byId.set(String(u.id), u);
    if (u.email) byEmail.set(u.email.toLowerCase().trim(), u);
  }

  return appointments.map((a) => {
    const raw = typeof a.toJSON === 'function' ? a.toJSON() : { ...a };
    const matchedUser =
      (raw.patientId && byId.get(String(raw.patientId))) ||
      (raw.patientEmail && byEmail.get(String(raw.patientEmail).toLowerCase().trim())) ||
      null;

    return {
      ...raw,
      time: raw.startTime,
      reason: raw.notes || 'OPD Consultation',
      rawStatus: raw.status,
      status: normalizeDisplayStatus(raw.status),
      patientAge: raw.patientAge || (matchedUser && matchedUser.age) || '32',
      patientGender: raw.patientGender || (matchedUser && matchedUser.gender) || 'Not Specified'
    };
  });
}

async function formatSingleAppointment(appt) {
  const list = await formatAppointments([appt]);
  return list[0];
}

module.exports = {
  normalizeDisplayStatus,
  formatAppointments,
  formatSingleAppointment
};
