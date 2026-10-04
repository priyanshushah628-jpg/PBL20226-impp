const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ClinicSetting = sequelize.define('ClinicSetting', {
  clinicId: { type: DataTypes.STRING, allowNull: false, unique: true },
  clinicName: { type: DataTypes.STRING, defaultValue: 'CarePlus Clinic' },
  queueQrToken: { type: DataTypes.STRING, allowNull: true },
  upiId: { type: DataTypes.STRING, defaultValue: 'careplus@upi' },
  paymentQrUrl: { type: DataTypes.TEXT, allowNull: true },
  gracePeriodMinutes: { type: DataTypes.INTEGER, defaultValue: 15 },
  avgConsultationMinutes: { type: DataTypes.INTEGER, defaultValue: 10 },
  consultationFee: { type: DataTypes.INTEGER, defaultValue: 500 },
  enableOnlineAppointments: { type: DataTypes.BOOLEAN, defaultValue: true },
  enablePhysicalQrQueue: { type: DataTypes.BOOLEAN, defaultValue: true },
  queueOpeningTime: { type: DataTypes.STRING, defaultValue: '08:30' },
  queueClosingTime: { type: DataTypes.STRING, defaultValue: '18:00' },
  maxQueueCapacity: { type: DataTypes.INTEGER, defaultValue: 60 },
  maxPatientsPerSlot: { type: DataTypes.INTEGER, defaultValue: 10 },
  emailJsServiceId: { type: DataTypes.STRING, allowNull: true },
  emailJsTemplateId: { type: DataTypes.STRING, allowNull: true },
  emailJsPublicKey: { type: DataTypes.STRING, allowNull: true }
});

module.exports = ClinicSetting;
