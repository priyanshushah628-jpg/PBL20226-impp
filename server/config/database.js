const { Sequelize } = require('sequelize');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './mediverse.sqlite',
  logging: false // Disable logging SQL queries to keep terminal clean
});

module.exports = sequelize;
