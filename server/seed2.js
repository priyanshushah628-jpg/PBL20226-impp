const { Sequelize } = require('sequelize');
const sequelize = new Sequelize({ dialect: 'sqlite', storage: './mediverse.sqlite', logging: false });
const User = require('./models/User')(sequelize);
const Surgery = require('./models/Surgery')(sequelize);
const Department = require('./models/Department')(sequelize);
const Invoice = require('./models/Invoice')(sequelize);

(async () => {
  await sequelize.sync();
  
  await User.update({ hospitalId: 'HOSP-3' }, { where: { email: 'chittorgarhjts@gmail.com' } });
  
  await Surgery.create({ patientName: 'Patient A', surgeonName: 'Dr. Smith', scheduledDate: '2026-08-23', startTime: '09:00', endTime: '11:00', department: 'Cardiology', otRoom: 'OT-1', hospitalId: 'HOSP-3', status: 'SCHEDULED' });
  await Surgery.create({ patientName: 'Patient B', surgeonName: 'Dr. Jones', scheduledDate: '2026-08-24', startTime: '14:00', endTime: '15:00', department: 'Neurology', otRoom: 'OT-2', hospitalId: 'HOSP-3', status: 'SCHEDULED' });
  
  await Department.create({ name: 'Cardiology', headDoctor: 'Dr. Smith', totalBeds: 15, hospitalId: 'HOSP-3' });
  await Department.create({ name: 'Neurology', headDoctor: 'Dr. Jones', totalBeds: 10, hospitalId: 'HOSP-3' });
  
  await Invoice.create({ patientName: 'Patient A', amount: 15000, status: 'PAID', hospitalId: 'HOSP-3', date: '2026-08-21' });
  await Invoice.create({ patientName: 'Patient C', amount: 5000, status: 'PENDING', hospitalId: 'HOSP-3', date: '2026-08-22' });
  
  console.log('Successfully injected dummy data using Sequelize!');
})();
