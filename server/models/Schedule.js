const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Schedule = sequelize.define('Schedule', {
  doctorId: { type: DataTypes.STRING, allowNull: false },
  clinicId: { type: DataTypes.STRING, allowNull: false },
  doctorName: { type: DataTypes.STRING, allowNull: true },
  specialty: { type: DataTypes.STRING, allowNull: true },
  workingDays: { 
    type: DataTypes.JSON, 
    defaultValue: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] 
  },
  startTime: { type: DataTypes.STRING, defaultValue: '09:00' },
  endTime: { type: DataTypes.STRING, defaultValue: '18:00' },
  slotDuration: { type: DataTypes.INTEGER, defaultValue: 15 },
  lunchStart: { type: DataTypes.STRING, defaultValue: '13:00' },
  lunchEnd: { type: DataTypes.STRING, defaultValue: '14:00' },
  breaks: { 
    type: DataTypes.JSON, 
    defaultValue: [{ label: 'Lunch Break', start: '13:00', end: '14:00' }] 
  },
  maxAppointmentsPerDay: { type: DataTypes.INTEGER, defaultValue: 30 }
});

module.exports = Schedule;
