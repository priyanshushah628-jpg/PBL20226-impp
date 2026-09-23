const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Surgery = sequelize.define('Surgery', {
  patientName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  procedureName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  surgeonName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  otRoom: {
    type: DataTypes.STRING,
    allowNull: false
  },
  scheduledDate: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  startTime: {
    type: DataTypes.TIME,
    allowNull: false
  },
  estimatedDurationMinutes: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  priority: {
    type: DataTypes.STRING,
    allowNull: false
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: 'Scheduled'
  },
  hospitalId: {
    type: DataTypes.STRING,
    allowNull: true
  }
});

module.exports = Surgery;
