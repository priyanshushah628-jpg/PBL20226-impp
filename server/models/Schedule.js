const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Schedule = sequelize.define('Schedule', {
  doctorId: { type: DataTypes.STRING, allowNull: false },
  clinicId: { type: DataTypes.STRING, allowNull: false },
  workingDays: { type: DataTypes.JSON, defaultValue: [] },
  startTime: { type: DataTypes.STRING, allowNull: false },
  endTime: { type: DataTypes.STRING, allowNull: false },
  slotDuration: { type: DataTypes.INTEGER, defaultValue: 15 },
  breaks: { type: DataTypes.JSON, defaultValue: [] }, // e.g. [{start: "13:00", end: "14:00"}]
});

module.exports = Schedule;
