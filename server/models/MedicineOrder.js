const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const MedicineOrder = sequelize.define('MedicineOrder', {
  orderNumber: { type: DataTypes.STRING, allowNull: false, unique: true },
  patientId: { type: DataTypes.STRING, allowNull: true },
  patientName: { type: DataTypes.STRING, allowNull: false },
  patientEmail: { type: DataTypes.STRING, allowNull: true },
  patientPhone: { type: DataTypes.STRING, allowNull: true },
  medicalCenterId: { type: DataTypes.STRING, allowNull: true },
  medicalName: { type: DataTypes.STRING, allowNull: true },
  deliveryAddress: { type: DataTypes.STRING, allowNull: true },
  items: { type: DataTypes.JSON, defaultValue: [] },
  totalAmount: { type: DataTypes.FLOAT, defaultValue: 0 },
  paymentMethod: { type: DataTypes.STRING, defaultValue: 'UPI' },
  paymentStatus: { type: DataTypes.STRING, defaultValue: 'Paid' },
  status: { type: DataTypes.STRING, defaultValue: 'Pending' },
  prescriptionUrl: { type: DataTypes.TEXT, allowNull: true },
  notes: { type: DataTypes.TEXT, allowNull: true }
});

module.exports = MedicineOrder;
