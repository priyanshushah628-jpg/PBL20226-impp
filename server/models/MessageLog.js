const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const MessageLog = sequelize.define('MessageLog', {
  clinicId: { type: DataTypes.STRING, allowNull: false },
  patientId: { type: DataTypes.STRING, allowNull: true },
  recipientMobile: { type: DataTypes.STRING, allowNull: false },
  messageType: { type: DataTypes.STRING, allowNull: false }, // 'template' or 'custom'
  content: { type: DataTypes.STRING, allowNull: true },
  status: { type: DataTypes.STRING, defaultValue: 'sent' },
  providerResponse: { type: DataTypes.STRING, allowNull: true },
});

module.exports = MessageLog;
