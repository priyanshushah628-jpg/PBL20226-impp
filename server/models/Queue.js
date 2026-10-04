const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Queue = sequelize.define('Queue', {
  clinicId: { type: DataTypes.STRING, allowNull: false },
  doctorId: { type: DataTypes.STRING, allowNull: false },
  doctorName: { type: DataTypes.STRING, allowNull: true },
  patientId: { type: DataTypes.STRING, allowNull: true },
  patientName: { type: DataTypes.STRING, allowNull: false },
  patientMobile: { type: DataTypes.STRING, allowNull: true },
  patientEmail: { type: DataTypes.STRING, allowNull: true },
  appointmentId: { type: DataTypes.STRING, allowNull: true },
  queueNumber: { type: DataTypes.STRING, allowNull: false },
  sequenceNumber: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
  date: { type: DataTypes.STRING, allowNull: true }, // YYYY-MM-DD
  appointmentSlot: { type: DataTypes.STRING, allowNull: true }, // e.g. "04:00 PM – 05:00 PM"
  source: { type: DataTypes.STRING, defaultValue: 'ONLINE_APPOINTMENT' }, // 'ONLINE_APPOINTMENT' or 'PHYSICAL_QR'
  type: { type: DataTypes.STRING, defaultValue: 'online' }, // backward-compatibility 'online' or 'physical'
  status: { type: DataTypes.STRING, defaultValue: 'WAITING' }, // 'BOOKED', 'CHECKED_IN', 'WAITING', 'CALLED', 'IN_CONSULTATION', 'COMPLETED', 'SKIPPED', 'NO_SHOW', 'CANCELLED'
  checkInStatus: { type: DataTypes.STRING, defaultValue: 'checked-in' }, // 'checked-in', 'remote', 'late', 'missed'
  checkInTime: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  consultationStartTime: { type: DataTypes.DATE, allowNull: true },
  consultationEndTime: { type: DataTypes.DATE, allowNull: true },
  priority: { type: DataTypes.INTEGER, defaultValue: 0 },
  priorityReason: { type: DataTypes.STRING, allowNull: true },
  assignedStaff: { type: DataTypes.STRING, allowNull: true },
  estimatedWaitMinutes: { type: DataTypes.INTEGER, defaultValue: 15 },
  notes: { type: DataTypes.TEXT, allowNull: true }
});

module.exports = Queue;
