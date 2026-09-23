const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Appointment = sequelize.define('Appointment', {
  patientId: { type: DataTypes.STRING, allowNull: true },
  clinicId: { type: DataTypes.STRING, allowNull: false },
  doctorId: { type: DataTypes.STRING, allowNull: false },
  date: { type: DataTypes.STRING, allowNull: false },
  startTime: { type: DataTypes.STRING, allowNull: false },
  endTime: { type: DataTypes.STRING, allowNull: false },
  type: { type: DataTypes.STRING, defaultValue: 'online' },
  status: { type: DataTypes.STRING, defaultValue: 'scheduled' },
  paymentStatus: { type: DataTypes.STRING, defaultValue: 'pending' },
});

module.exports = Appointment;
