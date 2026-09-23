const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Queue = sequelize.define('Queue', {
  clinicId: { type: DataTypes.STRING, allowNull: false },
  doctorId: { type: DataTypes.STRING, allowNull: false },
  patientId: { type: DataTypes.STRING, allowNull: true },
  patientName: { type: DataTypes.STRING, allowNull: true },
  patientMobile: { type: DataTypes.STRING, allowNull: true },
  appointmentId: { type: DataTypes.STRING, allowNull: true },
  status: { type: DataTypes.STRING, defaultValue: 'waiting' },
  checkInTime: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  priority: { type: DataTypes.INTEGER, defaultValue: 0 },
});

module.exports = Queue;
