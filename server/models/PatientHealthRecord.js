const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PatientHealthRecord = sequelize.define('PatientHealthRecord', {
  userId: { type: DataTypes.INTEGER, allowNull: true },
  patientEmail: { type: DataTypes.STRING, allowNull: true },
  recordType: { type: DataTypes.STRING, allowNull: false }, // 'ehr', 'vaccination', 'allergy', 'medicine', 'insurance', 'vital', 'health_state'
  title: { type: DataTypes.STRING, allowNull: true },
  data: { type: DataTypes.JSON, defaultValue: {} },
  recordedDate: { type: DataTypes.STRING, allowNull: true }
});

module.exports = PatientHealthRecord;
