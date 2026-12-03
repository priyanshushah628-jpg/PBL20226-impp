const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ChatMessage = sequelize.define('ChatMessage', {
  roomId: { type: DataTypes.STRING, allowNull: false },
  appointmentId: { type: DataTypes.STRING, allowNull: true },
  patientId: { type: DataTypes.STRING, allowNull: true },
  patientEmail: { type: DataTypes.STRING, allowNull: true },
  patientName: { type: DataTypes.STRING, allowNull: true },
  doctorId: { type: DataTypes.STRING, allowNull: true },
  doctorEmail: { type: DataTypes.STRING, allowNull: true },
  doctorName: { type: DataTypes.STRING, allowNull: true },
  senderRole: { type: DataTypes.STRING, allowNull: false }, // 'patient' | 'doctor'
  senderId: { type: DataTypes.STRING, allowNull: true },
  senderName: { type: DataTypes.STRING, allowNull: true },
  messageType: { type: DataTypes.STRING, defaultValue: 'text' }, // 'text' | 'image' | 'report' | 'prescription'
  content: { type: DataTypes.TEXT, defaultValue: '' },
  attachmentUrl: { type: DataTypes.TEXT, allowNull: true },
  attachmentName: { type: DataTypes.STRING, allowNull: true },
  attachmentMeta: { type: DataTypes.JSON, allowNull: true },
  readAt: { type: DataTypes.DATE, allowNull: true }
});

module.exports = ChatMessage;
