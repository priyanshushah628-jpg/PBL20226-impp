const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Appointment = sequelize.define('Appointment', {
  patientId: { type: DataTypes.STRING, allowNull: true },
  patientName: { type: DataTypes.STRING, allowNull: true },
  patientPhone: { type: DataTypes.STRING, allowNull: true },
  patientEmail: { type: DataTypes.STRING, allowNull: true },
  patientAge: { type: DataTypes.STRING, allowNull: true },
  patientGender: { type: DataTypes.STRING, allowNull: true },
  clinicId: { type: DataTypes.STRING, allowNull: true },
  hospitalId: { type: DataTypes.STRING, allowNull: true },
  doctorId: { type: DataTypes.STRING, allowNull: false },
  doctorName: { type: DataTypes.STRING, allowNull: true },
  date: { type: DataTypes.STRING, allowNull: false },
  startTime: { type: DataTypes.STRING, allowNull: false },
  endTime: { type: DataTypes.STRING, allowNull: false },
  type: { type: DataTypes.STRING, defaultValue: 'online' },
  status: { type: DataTypes.STRING, defaultValue: 'scheduled' }, // 'scheduled', 'confirmed', 'checked-in', 'serving', 'completed', 'late', 'missed', 'cancelled'
  paymentStatus: { type: DataTypes.STRING, defaultValue: 'pending' },
  queueNumber: { type: DataTypes.STRING, allowNull: true },
  checkInTime: { type: DataTypes.DATE, allowNull: true },
  notes: { type: DataTypes.TEXT, allowNull: true }
});

module.exports = Appointment;
