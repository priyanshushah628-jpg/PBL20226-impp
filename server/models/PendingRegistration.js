const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PendingRegistration = sequelize.define('PendingRegistration', {
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: true
  },
  otpHash: {
    type: DataTypes.STRING,
    allowNull: false
  },
  otpExpires: {
    type: DataTypes.DATE,
    allowNull: false
  },
  registrationData: {
    type: DataTypes.TEXT,
    allowNull: false
  }
});

module.exports = PendingRegistration;
