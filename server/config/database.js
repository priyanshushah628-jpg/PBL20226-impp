const { Sequelize } = require('sequelize');
const path = require('path');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '..', 'mediverse.sqlite'),
  logging: false // Disable logging SQL queries to keep terminal clean
});

module.exports = sequelize;
