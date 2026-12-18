const path = require('path');
const { Sequelize } = require('sequelize');

module.exports = new Sequelize({
  dialect: 'sqlite',
  storage: process.env.DB_FILE || path.join(__dirname, '../../database.sqlite'),
  logging: false,
});
