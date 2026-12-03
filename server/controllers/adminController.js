const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { Op, Sequelize } = require('sequelize');

const SENSITIVE_USER_FIELDS = ['password', 'emailOtpHash', 'phoneOtpHash'];

exports.addDoctor = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      gender,
      age,
      address,
      specialty,
      department,
      password
    } = req.body;

    if (!name || !email || !phone) {
      return res.status(400).json({ message: 'Name, email, and mobile number are required.' });
    }

    const emailNormalized = email.trim().toLowerCase();
    const phoneTrimmed = phone.trim();

    const existingEmail = await User.findOne({
      where: Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('email')), emailNormalized)
    });
    if (existingEmail) {
      return res.status(400).json({ message: 'An account with this email already exists.' });
    }

    const existingPhone = await User.findOne({ where: { phone: phoneTrimmed } });
    if (existingPhone) {
      return res.status(400).json({ message: 'An account with this phone number already exists.' });
    }

    const year = new Date().getFullYear();
    const rand = Math.floor(1000 + Math.random() * 9000);
    const doctorId = `DR-MV-${year}-${rand}`;

    const rawPassword = (password && password.trim()) || 'Admin@1234';
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(rawPassword, salt);

    let hospitalId = null;
    let hospitalName = null;
    let clinicId = null;
    let medicalCenterId = null;

    if (req.user && req.user.role === 'hospital') {
      hospitalId = req.user.hospitalId || String(req.user.id);
      hospitalName = req.user.hospitalName || req.user.name || null;
    } else if (req.user && req.user.role === 'clinic') {
      clinicId = req.user.clinicId || String(req.user.id);
    } else if (req.user && req.user.role === 'medical') {
      medicalCenterId = req.user.medicalCenterId || String(req.user.id);
    } else if (req.body.hospitalId) {
      hospitalId = String(req.body.hospitalId);
      hospitalName = req.body.hospitalName || null;
    }

    const doctor = await User.create({
      name: name.trim(),
      email: emailNormalized,
      phone: phoneTrimmed,
      password: hashedPassword,
      role: 'doctor',
      doctorId,
      hospitalId,
      hospitalName,
      clinicId,
      medicalCenterId,
      specialty: specialty || department || 'General Medicine',
      age: age ? String(age) : null,
      gender: gender || 'Not Specified',
      address: address || null,
      accountStatus: 'active',
      requirePasswordChange: false,
      isVerified: true,
      isEmailVerified: true,
      isPhoneVerified: true
    });

    res.status(201).json({
      message: 'Doctor account created successfully',
      doctor: {
        id: doctor.id,
        doctorId: doctor.doctorId,
        name: doctor.name,
        email: doctor.email,
        phone: doctor.phone,
        specialty: doctor.specialty,
        age: doctor.age,
        gender: doctor.gender,
        address: doctor.address,
        hospitalId: doctor.hospitalId,
        hospitalName: doctor.hospitalName,
        clinicId: doctor.clinicId,
        medicalCenterId: doctor.medicalCenterId
      }
    });
  } catch (error) {
    console.error('Error creating doctor:', error);
    res.status(500).json({ message: error.message || 'Server error creating doctor.' });
  }
};

exports.getDoctors = async (req, res) => {
  try {
    const filter = { role: 'doctor' };

    if (req.user && req.user.role === 'hospital') {
      const orgIds = [req.user.hospitalId, String(req.user.id)].filter(Boolean);
      filter.hospitalId = { [Op.in]: orgIds };
    } else if (req.user && req.user.role === 'clinic') {
      const orgIds = [req.user.clinicId, String(req.user.id)].filter(Boolean);
      filter.clinicId = { [Op.in]: orgIds };
    } else if (req.user && req.user.role === 'medical') {
      const orgIds = [req.user.medicalCenterId, String(req.user.id)].filter(Boolean);
      filter.medicalCenterId = { [Op.in]: orgIds };
    } else if (req.query.hospitalId) {
      filter.hospitalId = String(req.query.hospitalId);
    } else if (req.query.clinicId) {
      filter.clinicId = String(req.query.clinicId);
    }

    const doctors = await User.findAll({
      where: filter,
      attributes: { exclude: SENSITIVE_USER_FIELDS }
    });
    res.status(200).json(doctors);
  } catch (error) {
    console.error('Error fetching doctors:', error);
    res.status(500).json({ message: 'Server error fetching doctors.' });
  }
};

exports.getFacilities = async (req, res) => {
  try {
    const facilitiesUsers = await User.findAll({
      where: {
        role: { [Op.in]: ['hospital', 'clinic', 'medical'] }
      },
      attributes: { exclude: SENSITIVE_USER_FIELDS }
    });

    const allDoctors = await User.findAll({
      where: { role: 'doctor' },
      attributes: { exclude: SENSITIVE_USER_FIELDS }
    });

    const dbFacilities = facilitiesUsers.map((u, idx) => {
      let type = 'Private Hospital';
      if (u.role === 'clinic') type = 'Clinic';
      else if (u.role === 'medical') type = 'Medical Center';
      else if (u.role === 'hospital') {
        type = (u.hospitalName || u.name || '').toLowerCase().includes('govt') ? 'Govt. Hospital' : 'Private Hospital';
      }

      const orgIds = new Set([String(u.id), u.hospitalId, u.clinicId, u.medicalCenterId].filter(Boolean));
      const matchedDoctors = allDoctors.filter((d) => {
        if (u.role === 'hospital') {
          return (
            (d.hospitalId && orgIds.has(String(d.hospitalId))) ||
            (u.hospitalName && d.hospitalName && d.hospitalName.toLowerCase() === u.hospitalName.toLowerCase())
          );
        }
        if (u.role === 'clinic') {
          return d.clinicId && orgIds.has(String(d.clinicId));
        }
        if (u.role === 'medical') {
          return d.medicalCenterId && orgIds.has(String(d.medicalCenterId));
        }
        return false;
      });

      const docs = matchedDoctors.map((d) => ({
        id: d.id,
        doctorId: d.doctorId || `DOC-${d.id}`,
        name: d.name.startsWith('Dr.') ? d.name : `Dr. ${d.name}`,
        specialty: d.specialty || 'General Medicine',
        experience: '8 yrs',
        rating: 4.8,
        reviews: 32,
        fee: '₹600',
        phone: d.phone || '+91 98200 12345',
        hospitalId: d.hospitalId || u.hospitalId || null,
        clinicId: d.clinicId || u.clinicId || null,
        workingHours: '09:00 AM – 05:00 PM',
        lunchTime: '01:00 PM – 02:00 PM',
        availableSlots:
          type === 'Clinic'
            ? [
                '09:00 AM - 10:00 AM',
                '10:00 AM - 11:00 AM',
                '11:00 AM - 12:00 PM',
                '12:00 PM - 01:00 PM',
                '02:00 PM - 03:00 PM',
                '03:00 PM - 04:00 PM',
                '04:00 PM - 05:00 PM'
              ]
            : ['09:00 AM', '10:30 AM', '02:00 PM', '04:30 PM']
      }));

      if (type !== 'Medical Center' && docs.length === 0) {
        docs.push({
          id: `doc-${u.id}-gen`,
          doctorId: `DOC-${u.id}-GEN`,
          name: u.ownerName ? (u.ownerName.startsWith('Dr.') ? u.ownerName : `Dr. ${u.ownerName}`) : 'Dr. Senior Consultant',
          specialty: 'General Medicine',
          experience: '10 yrs',
          rating: 4.9,
          reviews: 58,
          fee: '₹500',
          phone: u.phone || '+91 98200 00000',
          hospitalId: u.hospitalId || null,
          clinicId: u.clinicId || null,
          workingHours: '09:00 AM – 05:00 PM',
          lunchTime: '01:00 PM – 02:00 PM',
          availableSlots:
            type === 'Clinic'
              ? [
                  '09:00 AM - 10:00 AM',
                  '10:00 AM - 11:00 AM',
                  '11:00 AM - 12:00 PM',
                  '12:00 PM - 01:00 PM',
                  '02:00 PM - 03:00 PM',
                  '03:00 PM - 04:00 PM',
                  '04:00 PM - 05:00 PM'
                ]
              : ['09:30 AM', '11:00 AM', '02:30 PM', '05:00 PM']
        });
      }

      return {
        id: `db-fac-${u.id}`,
        userId: u.id,
        hospitalId: u.hospitalId || null,
        clinicId: u.clinicId || null,
        medicalCenterId: u.medicalCenterId || null,
        name: u.hospitalName || u.medicalName || u.name,
        type,
        address: u.address || 'Mumbai, Maharashtra',
        phone: u.phone || '+91 22 2640 0000',
        coords: { lat: 19.076 + idx * 0.01, lng: 72.8777 + idx * 0.01 },
        beds: type === 'Private Hospital' || type === 'Govt. Hospital' ? { icu: 8, ventilator: 4, general: 25 } : null,
        doctors: docs
      };
    });

    res.status(200).json(dbFacilities);
  } catch (error) {
    console.error('Error fetching facilities:', error);
    res.status(500).json({ message: 'Server error fetching facilities.' });
  }
};
