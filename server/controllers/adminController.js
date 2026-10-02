const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');

exports.addDoctor = async (req, res) => {
  try {
    const { name, email, phone, gender, specialty, department, fee, ...otherData } = req.body;
    
    // Validate request body
    if (!name || !email || !phone) {
      return res.status(400).json({ message: 'Name, email, and phone are required.' });
    }

    // Generate unique Doctor ID
    const year = new Date().getFullYear();
    const rand = Math.floor(1000 + Math.random() * 9000);
    const doctorId = `DR-MV-${year}-${rand}`;

    // Hash secure temporary password
    const tempPassword = 'Welcome@123';
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(tempPassword, salt);

    // Get org ID from logged in admin (Hospital/Clinic/Medical)
    let hospitalId = null;
    let clinicId = null;
    let medicalCenterId = null;
    
    if (req.user && req.user.role === 'hospital') hospitalId = req.user.id.toString();
    else if (req.user && req.user.role === 'clinic') clinicId = req.user.id.toString();
    else if (req.user && req.user.role === 'medical') medicalCenterId = req.user.id.toString();

    // Create the doctor user
    const doctor = await User.create({
      name,
      email,
      phone,
      password: hashedPassword,
      role: 'doctor',
      doctorId,
      hospitalId,
      clinicId,
      medicalCenterId,
      specialty,
      department,
      requirePasswordChange: true,
      isVerified: true,
      isEmailVerified: true,
      isPhoneVerified: true,
      ...otherData
    });

    res.status(201).json({
      message: 'Doctor created successfully',
      doctorId: doctor.doctorId,
      tempPassword
    });
  } catch (error) {
    console.error('Error creating doctor:', error);
    res.status(500).json({ message: 'Server error creating doctor.' });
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


