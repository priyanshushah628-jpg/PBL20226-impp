const User = require('./models/User');
const Surgery = require('./models/Surgery');
const Department = require('./models/Department');
const Invoice = require('./models/Invoice');
const sequelize = require('./config/database');

(async () => {
  await sequelize.sync();
  
  await Department.create({ name: 'Cardiology', headDoctor: 'Dr. Smith', capacity: 15, hospitalId: 'HOSP-3' });
  await Department.create({ name: 'Neurology', headDoctor: 'Dr. Jones', capacity: 10, hospitalId: 'HOSP-3' });
  
  console.log('Successfully injected dummy data using Sequelize!');
})();
