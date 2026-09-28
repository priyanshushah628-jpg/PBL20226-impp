const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ClinicSetting = sequelize.define('ClinicSetting', {
  clinicId: { type: DataTypes.STRING, allowNull: false, unique: true },
  clinicName: { type: DataTypes.STRING, defaultValue: 'CarePlus Clinic' },
  queueQrToken: { type: DataTypes.STRING, allowNull: true },
  upiId: { type: DataTypes.STRING, defaultValue: 'careplus@upi' },
  paymentQrUrl: { type: DataTypes.TEXT, allowNull: true },
  gracePeriodMinutes: { type: DataTypes.INTEGER, defaultValue: 15 },
  avgConsultationMinutes: { type: DataTypes.INTEGER, defaultValue: 15 },
  consultationFee: { type: DataTypes.INTEGER, defaultValue: 500 },
  emailJsServiceId: { type: DataTypes.STRING, allowNull: true },
  emailJsTemplateId: { type: DataTypes.STRING, allowNull: true },
  emailJsPublicKey: { type: DataTypes.STRING, allowNull: true }
});

module.exports = ClinicSetting;
