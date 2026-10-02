const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  phone: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.STRING, allowNull: false },
  
  // Doctor & Hospital Admin fields
  doctorId: { type: DataTypes.STRING, allowNull: true },
  hospitalId: { type: DataTypes.STRING, allowNull: true },
  clinicId: { type: DataTypes.STRING, allowNull: true },
  medicalCenterId: { type: DataTypes.STRING, allowNull: true },
  requirePasswordChange: { type: DataTypes.BOOLEAN, defaultValue: false },
  accountStatus: { type: DataTypes.STRING, defaultValue: 'active' },

  // Custom profile fields
  specialty: { type: DataTypes.STRING, allowNull: true },
  ownerName: { type: DataTypes.STRING, allowNull: true },
  medicalName: { type: DataTypes.STRING, allowNull: true },
  hospitalName: { type: DataTypes.STRING, allowNull: true },
  age: { type: DataTypes.STRING, allowNull: true },
  gender: { type: DataTypes.STRING, allowNull: true },
  dob: { type: DataTypes.STRING, allowNull: true },
  height: { type: DataTypes.STRING, allowNull: true },
  weight: { type: DataTypes.STRING, allowNull: true },
  bloodGroup: { type: DataTypes.STRING, allowNull: true },
  address: { type: DataTypes.STRING, allowNull: true },
  
  // Verification states
  isEmailVerified: { type: DataTypes.BOOLEAN, defaultValue: false },
  isPhoneVerified: { type: DataTypes.BOOLEAN, defaultValue: false },
  isVerified: { type: DataTypes.BOOLEAN, defaultValue: false },

  // OTP Fields
  emailOtpHash: { type: DataTypes.STRING, allowNull: true },
  emailOtpExpires: { type: DataTypes.DATE, allowNull: true },
  phoneOtpHash: { type: DataTypes.STRING, allowNull: true },
  phoneOtpExpires: { type: DataTypes.DATE, allowNull: true },
  
  otpAttempts: { type: DataTypes.INTEGER, defaultValue: 0 }
});

module.exports = User;

