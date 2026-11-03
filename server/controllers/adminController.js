const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');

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
      fee, 
      password, 
      baseSalary,
      joiningDate,
      ...otherData 
    } = req.body;
    
    // Validate request body
    if (!name || !email || !phone) {
      return res.status(400).json({ message: 'Name, email, and mobile number are required.' });
    }

    const emailNormalized = email.trim().toLowerCase();

    // Check if email already exists
    const existing = await User.findOne({ where: { email: emailNormalized } });
    if (existing) {
      return res.status(400).json({ message: 'An account with this email already exists.' });
    }

    // Generate unique Doctor ID
    const year = new Date().getFullYear();
    const rand = Math.floor(1000 + Math.random() * 9000);
    const doctorId = `DR-MV-${year}-${rand}`;

    // Hash doctor password provided by hospital admin (or default to Admin@1234)
    const rawPassword = (password && password.trim()) || 'Admin@1234';
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(rawPassword, salt);

    // Get org ID from logged in admin (Hospital/Clinic/Medical)
    let hospitalId = null;
    let hospitalName = null;
    let clinicId = null;
    let medicalCenterId = null;
    
    if (req.user && req.user.role === 'hospital') {
      hospitalId = req.user.id.toString();
      hospitalName = req.user.hospitalName || req.user.name;
    } else if (req.body.hospitalId) {
      hospitalId = req.body.hospitalId.toString();
      hospitalName = req.body.hospitalName || "Surana Hospital";
    } else if (req.user && req.user.role === 'clinic') {
      clinicId = req.user.id.toString();
    } else if (req.user && req.user.role === 'medical') {
      medicalCenterId = req.user.id.toString();
    }

    // Create the doctor user
    const doctor = await User.create({
      name,
      email: emailNormalized,
      phone: phone.trim(),
      password: hashedPassword,
      role: 'doctor',
      doctorId,
      hospitalId: hospitalId || "3", // default to active hospital (Surana Hospital) if not authenticated
      hospitalName: hospitalName || "Surana Hospital",
      clinicId,
      medicalCenterId,
      specialty: specialty || department || 'General Medicine',
      department: department || specialty || 'General Medicine',
      age: age ? String(age) : null,
      gender: gender || 'Not Specified',
      address: address || null,
      accountStatus: 'active',
      requirePasswordChange: false,
      isVerified: true,
      isEmailVerified: true,
      isPhoneVerified: true,
      ...otherData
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
        hospitalName: doctor.hospitalName
      }
    });
  } catch (error) {
    console.error('Error creating doctor:', error);
    res.status(500).json({ message: error.message || 'Server error creating doctor.' });
  }
};

exports.getDoctors = async (req, res) => {
  try {
    let filter = { role: 'doctor' };
    if (req.user && req.user.role === 'hospital') filter.hospitalId = req.user.id.toString();
    else if (req.user && req.user.role === 'clinic') filter.clinicId = req.user.id.toString();
    else if (req.user && req.user.role === 'medical') filter.medicalCenterId = req.user.id.toString();

    const doctors = await User.findAll({ where: filter, attributes: { exclude: ['password'] } });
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
      attributes: { exclude: ['password'] }
    });

    const allDoctors = await User.findAll({
      where: { role: 'doctor' },
      attributes: { exclude: ['password'] }
    });

    const dbFacilities = facilitiesUsers.map((u, idx) => {
      let type = "Private Hospital";
      if (u.role === 'clinic') type = "Clinic";
      else if (u.role === 'medical') type = "Medical Center";
      else if (u.role === 'hospital') {
        type = (u.hospitalName || u.name || '').toLowerCase().includes("govt") ? "Govt. Hospital" : "Private Hospital";
      }

      const orgId = String(u.id);
      const docs = allDoctors
        .filter(d => d.hospitalId === orgId || d.clinicId === orgId || d.medicalCenterId === orgId || (!d.hospitalId && !d.clinicId && !d.medicalCenterId))
        .map(d => ({
          id: d.id,
          name: d.name.startsWith("Dr.") ? d.name : `Dr. ${d.name}`,
          specialty: d.specialty || d.department || "General Medicine",
          experience: d.experience || "8 yrs",
          rating: 4.8,
          reviews: 32,
          fee: d.fee ? `₹${d.fee}` : "₹600",
          phone: d.phone || "+91 98200 12345",
          workingHours: "09:00 AM – 05:00 PM",
          lunchTime: "01:00 PM – 02:00 PM",
          availableSlots: type === "Clinic" 
            ? ["09:00 AM - 10:00 AM", "10:00 AM - 11:00 AM", "11:00 AM - 12:00 PM", "12:00 PM - 01:00 PM", "02:00 PM - 03:00 PM", "03:00 PM - 04:00 PM", "04:00 PM - 05:00 PM"]
            : ["09:00 AM", "10:30 AM", "02:00 PM", "04:30 PM"]
        }));

      if (type !== "Medical Center" && docs.length === 0) {
        docs.push({
          id: `doc-${u.id}-gen`,
          name: u.ownerName ? (u.ownerName.startsWith("Dr.") ? u.ownerName : `Dr. ${u.ownerName}`) : "Dr. Senior Consultant",
          specialty: "General Medicine",
          experience: "10 yrs",
          rating: 4.9,
          reviews: 58,
          fee: "₹500",
          phone: u.phone || "+91 98200 00000",
          workingHours: "09:00 AM – 05:00 PM",
          lunchTime: "01:00 PM – 02:00 PM",
          availableSlots: type === "Clinic"
            ? ["09:00 AM - 10:00 AM", "10:00 AM - 11:00 AM", "11:00 AM - 12:00 PM", "12:00 PM - 01:00 PM", "02:00 PM - 03:00 PM", "03:00 PM - 04:00 PM", "04:00 PM - 05:00 PM"]
            : ["09:30 AM", "11:00 AM", "02:30 PM", "05:00 PM"]
        });
      }

      return {
        id: `db-fac-${u.id}`,
        name: u.hospitalName || u.medicalName || u.name,
        type,
        address: u.address || "Mumbai, Maharashtra",
        phone: u.phone || "+91 22 2640 0000",
        coords: { lat: 19.0760 + (idx * 0.01), lng: 72.8777 + (idx * 0.01) },
        beds: (type === "Private Hospital" || type === "Govt. Hospital") ? { icu: 8, ventilator: 4, general: 25 } : null,
        doctors: docs
      };
    });

    res.status(200).json(dbFacilities);
  } catch (error) {
    console.error('Error fetching facilities:', error);
    res.status(500).json({ message: 'Server error fetching facilities.' });
  }
};


