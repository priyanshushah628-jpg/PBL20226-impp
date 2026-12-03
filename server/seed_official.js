const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const bcrypt = require('bcryptjs');
const { Op, Sequelize } = require('sequelize');
const sequelize = require('./config/database');
const User = require('./models/User');
const ClinicSetting = require('./models/ClinicSetting');

(async () => {
  try {
    await sequelize.sync();

    const hashedPassword = await bcrypt.hash('Admin@1234', 10);

    const officialUsers = [
      {
        email: 'priyanshu.shah@somaiya.edu',
        name: 'Priyanshu Shah',
        phone: '9820913273',
        password: hashedPassword,
        role: 'patient',
        doctorId: null,
        hospitalId: null,
        hospitalName: null,
        clinicId: null,
        medicalCenterId: null,
        medicalName: null,
        age: '22',
        gender: 'Male',
        bloodGroup: 'O+',
        address: 'Bandra West, Mumbai',
        isEmailVerified: true,
        isPhoneVerified: true,
        isVerified: true,
        accountStatus: 'active',
        requirePasswordChange: false
      },
      {
        email: 'priyanshushah628@gmail.com',
        name: 'Somaiya Medical Center',
        phone: '9874563214',
        password: hashedPassword,
        role: 'medical',
        doctorId: null,
        hospitalId: null,
        hospitalName: null,
        clinicId: null,
        medicalCenterId: 'MED-1',
        medicalName: 'Somaiya Medical Center',
        address: 'Vidyavihar East, Mumbai',
        isEmailVerified: true,
        isPhoneVerified: true,
        isVerified: true,
        accountStatus: 'active',
        requirePasswordChange: false
      },
      {
        email: 'chittorgarhjts@gmail.com',
        name: 'Surana Hospital',
        phone: '9819288155',
        password: hashedPassword,
        role: 'hospital',
        doctorId: null,
        hospitalId: 'HOSP-3',
        hospitalName: 'Surana Hospital',
        clinicId: null,
        medicalCenterId: null,
        medicalName: null,
        address: 'Malad West, Mumbai',
        isEmailVerified: true,
        isPhoneVerified: true,
        isVerified: true,
        accountStatus: 'active',
        requirePasswordChange: false
      },
      {
        email: 'purvishah855@gmail.com',
        name: 'Bhavya Clinic',
        phone: '9820015015',
        password: hashedPassword,
        role: 'clinic',
        doctorId: null,
        hospitalId: null,
        hospitalName: null,
        clinicId: 'CLINIC-15',
        medicalCenterId: null,
        medicalName: null,
        address: 'Chembur, Mumbai',
        isEmailVerified: true,
        isPhoneVerified: true,
        isVerified: true,
        accountStatus: 'active',
        requirePasswordChange: false
      },
      {
        email: 'doctor.rohan@hospital.com',
        name: 'Dr. Rohan Mehta',
        phone: '9820010420',
        password: hashedPassword,
        role: 'doctor',
        doctorId: 'DR-MV-1042',
        specialty: 'Cardiology',
        hospitalId: 'HOSP-3',
        hospitalName: 'Surana Hospital',
        clinicId: null,
        medicalCenterId: null,
        medicalName: null,
        age: '38',
        gender: 'Male',
        address: 'Surana Hospital, Malad West, Mumbai',
        isEmailVerified: true,
        isPhoneVerified: true,
        isVerified: true,
        accountStatus: 'active',
        requirePasswordChange: false
      },
      {
        email: 'kavita.iyer@suranahospital.in',
        name: 'Dr. Kavita Iyer',
        phone: '9820010430',
        password: hashedPassword,
        role: 'doctor',
        doctorId: 'DR-MV-1043',
        specialty: 'Dermatology',
        hospitalId: 'HOSP-3',
        hospitalName: 'Surana Hospital',
        clinicId: null,
        medicalCenterId: null,
        medicalName: null,
        age: '35',
        gender: 'Female',
        address: 'Surana Hospital, Malad West, Mumbai',
        isEmailVerified: true,
        isPhoneVerified: true,
        isVerified: true,
        accountStatus: 'active',
        requirePasswordChange: false
      },
      {
        email: 'master@mediverse.ai',
        name: 'Platform Owner (Master Admin)',
        phone: '9800000001',
        password: hashedPassword,
        role: 'master_admin',
        doctorId: null,
        hospitalId: null,
        hospitalName: null,
        clinicId: null,
        medicalCenterId: null,
        medicalName: null,
        address: 'MediVerse HQ, Mumbai',
        isEmailVerified: true,
        isPhoneVerified: true,
        isVerified: true,
        accountStatus: 'active',
        requirePasswordChange: false
      }
    ];

    const officialEmails = officialUsers.map((u) => u.email.toLowerCase());

    // Remove any stale non-official / leftover test rows so DB starts clean
    await User.destroy({
      where: {
        email: { [Op.notIn]: officialEmails }
      }
    });

    for (const acc of officialUsers) {
      const existing = await User.findOne({
        where: Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('email')), acc.email.toLowerCase())
      });
      if (existing) {
        await existing.update(acc);
      } else {
        await User.create(acc);
      }
    }

    // Ensure Bhavya Clinic has ClinicSetting entry
    const clinic15Setting = await ClinicSetting.findOne({ where: { clinicId: 'CLINIC-15' } });
    if (!clinic15Setting) {
      await ClinicSetting.create({
        clinicId: 'CLINIC-15',
        clinicName: 'Bhavya Clinic',
        upiId: 'bhavyaclinic@upi',
        consultationFee: 500,
        gracePeriodMinutes: 15,
        avgConsultationMinutes: 15,
        enableOnlineAppointments: true,
        enablePhysicalQrQueue: true
      });
    }

    const finalUsers = await User.findAll({
      attributes: [
        'id',
        'name',
        'email',
        'phone',
        'role',
        'doctorId',
        'hospitalId',
        'hospitalName',
        'clinicId',
        'medicalCenterId',
        'medicalName',
        'specialty',
        'age',
        'gender',
        'bloodGroup',
        'address',
        'isVerified'
      ],
      order: [['id', 'ASC']]
    });
    console.log('SEEDED USERS:', JSON.stringify(finalUsers, null, 2));
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
})();
