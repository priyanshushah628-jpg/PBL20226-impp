const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ClinicTransaction = sequelize.define('ClinicTransaction', {
  transactionId: { type: DataTypes.STRING, allowNull: false, unique: true },
  clinicId: { type: DataTypes.STRING, allowNull: false },
  patientName: { type: DataTypes.STRING, allowNull: false },
  patientEmail: { type: DataTypes.STRING, allowNull: true },
  patientPhone: { type: DataTypes.STRING, allowNull: true },
  doctorName: { type: DataTypes.STRING, allowNull: true },
  doctorId: { type: DataTypes.STRING, allowNull: true },
  service: { type: DataTypes.STRING, defaultValue: 'General OPD Consultation' },
  amount: { type: DataTypes.FLOAT, allowNull: false },
  paymentMethod: { type: DataTypes.STRING, defaultValue: 'UPI' }, // 'UPI', 'Card', 'Cash'
  upiId: { type: DataTypes.STRING, allowNull: true },
  status: { type: DataTypes.STRING, defaultValue: 'Paid' }, // 'Paid', 'Pending', 'Refunded'
  date: { type: DataTypes.STRING, allowNull: false }, // YYYY-MM-DD
  time: { type: DataTypes.STRING, allowNull: false }, // HH:mm
  notes: { type: DataTypes.STRING, allowNull: true }
});

module.exports = ClinicTransaction;
