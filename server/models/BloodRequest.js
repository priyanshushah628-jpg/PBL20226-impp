const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const BloodRequest = sequelize.define('BloodRequest', {
  bloodGroup: {
    type: DataTypes.STRING,
    allowNull: false
  },
  units: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  urgency: {
    type: DataTypes.STRING,
    allowNull: false
  },
  status: {
    type: DataTypes.STRING,
    allowNull: false
  },
  hospitalId: {
    type: DataTypes.STRING,
    allowNull: true
  }
});

module.exports = BloodRequest;
