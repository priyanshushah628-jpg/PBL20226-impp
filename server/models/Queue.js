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
  type: { type: DataTypes.STRING, defaultValue: 'physical' }, // 'online' or 'physical'
  status: { type: DataTypes.STRING, defaultValue: 'waiting' }, // 'waiting', 'serving', 'completed', 'missed', 'cancelled'
  checkInStatus: { type: DataTypes.STRING, defaultValue: 'checked-in' }, // 'checked-in', 'remote', 'late', 'missed'
  checkInTime: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  consultationStartTime: { type: DataTypes.DATE, allowNull: true },
  consultationEndTime: { type: DataTypes.DATE, allowNull: true },
  priority: { type: DataTypes.INTEGER, defaultValue: 0 }, // 0 = standard, 1 = medical urgent (staff assigned)
  priorityReason: { type: DataTypes.STRING, allowNull: true },
  assignedStaff: { type: DataTypes.STRING, allowNull: true },
  estimatedWaitMinutes: { type: DataTypes.INTEGER, defaultValue: 15 },
  notes: { type: DataTypes.TEXT, allowNull: true }
});

module.exports = Queue;
