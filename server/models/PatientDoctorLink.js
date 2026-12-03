const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PatientDoctorLink = sequelize.define('PatientDoctorLink', {
  patientId: { type: DataTypes.STRING, allowNull: true },
  patientEmail: { type: DataTypes.STRING, allowNull: true },
  patientName: { type: DataTypes.STRING, allowNull: true },
  doctorId: { type: DataTypes.STRING, allowNull: false },
  doctorUserId: { type: DataTypes.INTEGER, allowNull: true },
  doctorName: { type: DataTypes.STRING, allowNull: true },
  hospitalId: { type: DataTypes.STRING, allowNull: true },
  lastAppointmentId: { type: DataTypes.STRING, allowNull: true },
  status: { type: DataTypes.STRING, defaultValue: 'active' }
});

module.exports = PatientDoctorLink;
