const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DoctorConsultationLog = sequelize.define('DoctorConsultationLog', {
  doctorId: { type: DataTypes.STRING, allowNull: false },
  doctorName: { type: DataTypes.STRING, allowNull: false },
  doctorEmail: { type: DataTypes.STRING, allowNull: false },
  hospitalId: { type: DataTypes.STRING, allowNull: true },
  hospitalName: { type: DataTypes.STRING, allowNull: true },
  
  patientId: { type: DataTypes.STRING, allowNull: true },
  patientName: { type: DataTypes.STRING, allowNull: false },
  patientEmail: { type: DataTypes.STRING, allowNull: true },
  patientPhone: { type: DataTypes.STRING, allowNull: true },
  patientAge: { type: DataTypes.STRING, allowNull: true },
  patientGender: { type: DataTypes.STRING, allowNull: true },
  
  consultationDate: { type: DataTypes.STRING, allowNull: false }, // e.g. "2026-11-03"
  consultationTime: { type: DataTypes.STRING, allowNull: false }, // e.g. "10:30 AM"
  appointmentId: { type: DataTypes.STRING, allowNull: true },
  
  chiefComplaints: { type: DataTypes.TEXT, allowNull: true },
  diagnosis: { type: DataTypes.TEXT, allowNull: false },
  
  vitals: { 
    type: DataTypes.JSON, 
    defaultValue: {} 
  }, // { bp: "120/80", pulse: "72", temp: "98.6", spo2: "99%", weight: "68kg" }
  
  allergiesNoted: { 
    type: DataTypes.TEXT, 
    allowNull: true 
  },
  
  prescriptions: { 
    type: DataTypes.JSON, 
    defaultValue: [] 
  }, // [ { medicineName, dosage, frequency, duration, instructions } ]
  
  labTests: { 
    type: DataTypes.JSON, 
    defaultValue: [] 
  }, // [ "CBC", "Lipid Profile", "ECG" ]
  
  clinicalNotes: { type: DataTypes.TEXT, allowNull: true },
  advice: { type: DataTypes.TEXT, allowNull: true },
  followUpDate: { type: DataTypes.STRING, allowNull: true },
  status: { type: DataTypes.STRING, defaultValue: 'completed' }
});

module.exports = DoctorConsultationLog;
