const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PlatformSetting = sequelize.define('PlatformSetting', {
  key: { type: DataTypes.STRING, allowNull: false, unique: true },
  value: { type: DataTypes.JSON, allowNull: true },
  category: { type: DataTypes.STRING, defaultValue: 'config' },
  updatedBy: { type: DataTypes.STRING, allowNull: true }
});

module.exports = PlatformSetting;
