const bcrypt = require('bcryptjs');
const sequelize = require('./config/database');
const User = require('./models/User');

(async () => {
  try {
    await sequelize.sync();
    const hashedPassword = await bcrypt.hash('Demo@123', 10);

    // Update existing users
    await User.update(
      {
        password: hashedPassword,
        isVerified: true,
        isEmailVerified: true,
        isPhoneVerified: true,
        accountStatus: 'active'
      },
      { where: {} }
    );

    const demoAccounts = [
      {
        name: 'Demo Patient',
        email: 'patient@mediverse.com',
        phone: '9800000001',
        password: hashedPassword,
        role: 'patient',
        age: '28',
        bloodGroup: 'O+',
        address: 'Bandra West, Mumbai',
        isVerified: true,
        isEmailVerified: true,
        isPhoneVerified: true,
        accountStatus: 'active'
      },
      {
        name: 'Apollo Pharmacy Bandra',
        email: 'medical@mediverse.com',
        phone: '9800000002',
        password: hashedPassword,
        role: 'medical',
        medicalName: 'Apollo Pharmacy Bandra',
        ownerName: 'Rahil Shah',
        address: 'Hill Road, Bandra West, Mumbai',
        isVerified: true,
        isEmailVerified: true,
        isPhoneVerified: true,
        accountStatus: 'active'
      },
      {
        name: 'Lilavati Hospital',
        email: 'hospital@mediverse.com',
        phone: '9800000003',
        password: hashedPassword,
        role: 'hospital',
        hospitalName: 'Lilavati Hospital & Research Centre',
        hospitalId: 'HOSP-3',
        address: 'Bandra Reclamation, Mumbai',
        isVerified: true,
        isEmailVerified: true,
        isPhoneVerified: true,
        accountStatus: 'active'
      },
      {
        name: 'CarePlus Clinic',
        email: 'clinic@mediverse.com',
        phone: '9800000004',
        password: hashedPassword,
        role: 'clinic',
        clinicId: 'CLINIC-1',
        address: 'Linking Road, Santacruz, Mumbai',
        isVerified: true,
        isEmailVerified: true,
        isPhoneVerified: true,
        accountStatus: 'active'
      },
      {
        name: 'Dr. Rohan Mehta',
        email: 'doctor@mediverse.com',
        doctorId: 'DOC-101',
        phone: '9800000005',
        password: hashedPassword,
        role: 'doctor',
        specialty: 'Cardiology',
        isVerified: true,
        isEmailVerified: true,
        isPhoneVerified: true,
        accountStatus: 'active'
      },
      {
        name: 'Mumbai Emergency Operations',
        email: 'emergency@mediverse.com',
        phone: '9800000006',
        password: hashedPassword,
        role: 'emergency',
        address: 'Central Disaster Management Cell, Mumbai',
        isVerified: true,
        isEmailVerified: true,
        isPhoneVerified: true,
        accountStatus: 'active'
      },
      {
        name: 'Red Cross Blood Bank',
        email: 'bloodbank@mediverse.com',
        phone: '9800000007',
        password: hashedPassword,
        role: 'bloodbank',
        address: 'Lamington Road, Mumbai',
        isVerified: true,
        isEmailVerified: true,
        isPhoneVerified: true,
        accountStatus: 'active'
      }
    ];

    for (const acc of demoAccounts) {
      const existing = await User.findOne({ where: { email: acc.email } });
      if (!existing) {
        await User.create(acc);
        console.log(`Created demo account: ${acc.email} (${acc.role})`);
      } else {
        await existing.update(acc);
        console.log(`Updated demo account: ${acc.email} (${acc.role})`);
      }
    }

    console.log('All demo accounts are ready with password: Demo@123');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding demo accounts:', err);
    process.exit(1);
  }
})();
