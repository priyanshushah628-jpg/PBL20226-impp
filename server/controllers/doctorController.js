const User = require('../models/User');
const Appointment = require('../models/Appointment');
const DoctorConsultationLog = require('../models/DoctorConsultationLog');
const PatientHealthRecord = require('../models/PatientHealthRecord');
const PatientDoctorLink = require('../models/PatientDoctorLink');
const Schedule = require('../models/Schedule');
const AuditLog = require('../models/AuditLog');
const { Op, Sequelize } = require('sequelize');
const { formatAppointments, formatSingleAppointment } = require('../utils/appointmentFormatter');
const {
  normalizeEmail,
  resolvePatientUser,
  upsertPatientDoctorLink,
  buildChatRoomId,
  isDoctorLinkedToPatient,
  emitAppointmentNotifications
} = require('../utils/patientDoctorLink');

/**
 * Resolve complete doctor identifiers from req.user (falling back to DB lookup when needed).
 */
const resolveDoctorIdentifiers = async (reqUser) => {
  let dbUser = null;
  if (reqUser && reqUser.id) {
    dbUser = await User.findByPk(reqUser.id, {
      attributes: { exclude: ['password', 'emailOtpHash', 'phoneOtpHash'] }
    });
  }
  const source = dbUser || reqUser || {};
  return {
    id: source.id ? String(source.id) : null,
    userId: source.id ? Number(source.id) : null,
    doctorId: source.doctorId || `DOC-${source.id}`,
    email: (source.email || '').toLowerCase().trim(),
    name: source.name || 'Doctor',
    specialty: source.specialty || 'General Medicine',
    hospitalId: source.hospitalId || null,
    hospitalName: source.hospitalName || null,
    clinicId: source.clinicId || null
  };
};

const buildDoctorAppointmentFilter = (doc) => {
  const matchers = [];
  if (doc.doctorId) matchers.push({ doctorId: doc.doctorId });
  if (doc.id) matchers.push({ doctorId: doc.id });
  if (doc.name) matchers.push({ doctorName: doc.name });
  return { [Op.or]: matchers };
};

/**
 * Classify PatientHealthRecord rows and health_state snapshots into structured clinical sections.
 */
const classifyHealthRecords = (records, patientUser, pastConsultations) => {
  const uploadedEhrDocs = [];
  const labReports = [];
  const allergies = [];
  const vaccinations = [];
  const currentMedications = [];
  const chronicConditions = [];
  let recentVitals = {
    bloodPressure: null,
    heartRate: null,
    temperature: null,
    spo2: null,
    respiratoryRate: null,
    weight: (patientUser && patientUser.weight) || null,
    height: (patientUser && patientUser.height) || null,
    bmi: null,
    recordedDate: null
  };

  let healthStateData = null;

  for (const rec of records) {
    const raw = typeof rec.toJSON === 'function' ? rec.toJSON() : rec;
    const data = raw.data && typeof raw.data === 'object' ? raw.data : {};
    const type = String(raw.recordType || '').toLowerCase();

    if (type === 'health_state') {
      if (!healthStateData) healthStateData = data;
      continue;
    }

    if (type === 'allergy') {
      allergies.push({
        id: raw.id,
        allergen: data.allergen || data.name || raw.title || 'Allergy',
        severity: data.severity || 'Not Specified',
        type: data.type || data.category || 'Clinical',
        note: data.note || data.notes || data.reaction || '',
        recordedDate: raw.recordedDate
      });
    } else if (type === 'vaccination') {
      vaccinations.push({
        id: raw.id,
        vaccine: data.vaccine || data.name || raw.title || 'Vaccine',
        date: data.date || raw.recordedDate || '',
        dose: data.dose || 'Standard Dose',
        center: data.center || data.clinic || '',
        batch: data.batch || ''
      });
    } else if (type === 'medicine' || type === 'medication') {
      currentMedications.push({
        id: raw.id,
        medicineName: data.medicineName || data.name || raw.title || 'Medication',
        strength: data.strength || data.dosage || '',
        dosage: data.dosage || '',
        frequency: data.frequency || '',
        timing: data.timing || '',
        purpose: data.purpose || data.indication || '',
        duration: data.duration || 'Ongoing',
        recordedDate: raw.recordedDate
      });
    } else if (type === 'condition' || type === 'chronic_condition') {
      const condName = data.condition || data.name || raw.title;
      if (condName) chronicConditions.push(condName);
    } else if (type === 'vital' || type === 'vitals') {
      if (!recentVitals.recordedDate) {
        recentVitals = {
          bloodPressure: data.bloodPressure || data.bp || recentVitals.bloodPressure,
          heartRate: data.heartRate || data.pulse || recentVitals.heartRate,
          temperature: data.temperature || data.temp || recentVitals.temperature,
          spo2: data.spo2 || recentVitals.spo2,
          respiratoryRate: data.respiratoryRate || recentVitals.respiratoryRate,
          weight: data.weight || recentVitals.weight,
          height: data.height || recentVitals.height,
          bmi: data.bmi || recentVitals.bmi,
          recordedDate: raw.recordedDate || raw.createdAt
        };
      }
    } else if (type === 'lab' || type === 'lab_report' || type === 'diagnostic') {
      labReports.push({
        id: raw.id,
        recordType: raw.recordType,
        title: raw.title || data.testName || data.name || 'Lab Report',
        category: data.category || 'Diagnostic',
        resultSummary: data.resultSummary || data.summary || data.result || '',
        fileUrl: data.fileUrl || data.attachmentUrl || data.url || null,
        fileName: data.fileName || data.attachmentName || raw.title || null,
        recordedDate: raw.recordedDate,
        data,
        createdAt: raw.createdAt
      });
    } else if (type === 'prescription') {
      const rxEntry = {
        id: raw.id,
        recordType: raw.recordType,
        title: raw.title || 'Digital Prescription',
        category: 'prescription',
        doctorName: data.doctorName || null,
        diagnosis: data.diagnosis || null,
        prescriptions: Array.isArray(data.prescriptions) ? data.prescriptions : [],
        labTests: Array.isArray(data.labTests) ? data.labTests : [],
        fileUrl: data.fileUrl || data.attachmentUrl || null,
        fileName: data.fileName || raw.title || 'Prescription',
        recordedDate: raw.recordedDate,
        data,
        createdAt: raw.createdAt
      };
      uploadedEhrDocs.push(rxEntry);
      if (Array.isArray(data.prescriptions)) {
        for (const med of data.prescriptions) {
          if (med && (med.medicineName || med.name)) {
            currentMedications.push({
              id: `rx-${raw.id}-${med.medicineName || med.name}`,
              medicineName: med.medicineName || med.name,
              strength: med.strength || '',
              dosage: med.dosage || '',
              frequency: med.frequency || '',
              timing: med.timing || med.instructions || '',
              purpose: data.diagnosis || 'Prescribed',
              duration: med.duration || '',
              recordedDate: raw.recordedDate,
              source: 'prescription'
            });
          }
        }
      }
      if (Array.isArray(data.labTests)) {
        for (const t of data.labTests) {
          const testLabel = typeof t === 'string' ? t : t && (t.name || t.testName || t.title);
          if (testLabel) {
            labReports.push({
              id: `rx-lab-${raw.id}-${testLabel}`,
              recordType: 'lab_order',
              title: testLabel,
              category: 'Ordered Lab Test',
              resultSummary: (typeof t === 'object' && t.status) || 'Ordered during consultation',
              recordedDate: raw.recordedDate,
              doctorName: data.doctorName || null,
              createdAt: raw.createdAt
            });
          }
        }
      }
    } else if (type === 'ehr' || type === 'document' || type === 'report') {
      const textHint = `${raw.title || ''} ${data.category || ''} ${data.type || ''}`.toLowerCase();
      const entry = {
        id: raw.id,
        recordType: raw.recordType,
        title: raw.title || data.title || data.fileName || 'EHR Document',
        category: data.category || data.type || 'ehr',
        notes: data.notes || data.description || data.summary || '',
        fileUrl: data.fileUrl || data.attachmentUrl || data.url || data.dataUrl || null,
        fileName: data.fileName || data.name || raw.title || null,
        recordedDate: raw.recordedDate,
        data,
        createdAt: raw.createdAt
      };
      if (/(lab|diagnostic|blood|x-?ray|mri|ct\b|scan|ecg|pathology)/.test(textHint)) {
        labReports.push(entry);
      } else {
        uploadedEhrDocs.push(entry);
      }
    }
  }

  // Merge structured health_state payload if patient saved unified health state
  if (healthStateData) {
    if (Array.isArray(healthStateData.allergies)) {
      for (const a of healthStateData.allergies) {
        if (typeof a === 'string') allergies.push({ allergen: a, severity: 'Not Specified', type: 'Recorded' });
        else if (a && a.allergen) allergies.push(a);
      }
    }
    if (Array.isArray(healthStateData.vaccinations)) {
      for (const v of healthStateData.vaccinations) {
        if (v) vaccinations.push(v);
      }
    }
    const hsMeds = healthStateData.currentMedications || healthStateData.medicines;
    if (Array.isArray(hsMeds)) {
      for (const m of hsMeds) {
        if (typeof m === 'string') currentMedications.push({ medicineName: m, duration: 'Ongoing' });
        else if (m && (m.medicineName || m.name)) currentMedications.push(m);
      }
    }
    if (Array.isArray(healthStateData.chronicConditions)) {
      for (const c of healthStateData.chronicConditions) {
        if (c && !chronicConditions.includes(c)) chronicConditions.push(c);
      }
    }
    if (Array.isArray(healthStateData.ehrDocs)) {
      for (const d of healthStateData.ehrDocs) {
        if (d) uploadedEhrDocs.push(d);
      }
    }
    if (Array.isArray(healthStateData.labReports)) {
      for (const l of healthStateData.labReports) {
        if (l) labReports.push(l);
      }
    }
    const hsVitals = healthStateData.vitals || healthStateData.recentVitals;
    if (hsVitals && typeof hsVitals === 'object') {
      recentVitals = {
        ...recentVitals,
        bloodPressure: recentVitals.bloodPressure || hsVitals.bloodPressure || hsVitals.bp || null,
        heartRate: recentVitals.heartRate || hsVitals.heartRate || hsVitals.pulse || null,
        temperature: recentVitals.temperature || hsVitals.temperature || hsVitals.temp || null,
        spo2: recentVitals.spo2 || hsVitals.spo2 || null,
        respiratoryRate: recentVitals.respiratoryRate || hsVitals.respiratoryRate || null,
        weight: recentVitals.weight || hsVitals.weight || null,
        height: recentVitals.height || hsVitals.height || null,
        bmi: recentVitals.bmi || hsVitals.bmi || null
      };
    }
  }

  // Fallback to latest DoctorConsultationLog vitals if vitals still empty
  if (Array.isArray(pastConsultations) && pastConsultations.length > 0) {
    const latestWithVitals = pastConsultations.find(
      (c) => c.vitals && typeof c.vitals === 'object' && Object.keys(c.vitals).length > 0
    );
    if (latestWithVitals) {
      const cv = latestWithVitals.vitals;
      recentVitals = {
        ...recentVitals,
        bloodPressure: recentVitals.bloodPressure || cv.bloodPressure || cv.bp || null,
        heartRate: recentVitals.heartRate || cv.heartRate || cv.pulse || null,
        temperature: recentVitals.temperature || cv.temperature || cv.temp || null,
        spo2: recentVitals.spo2 || cv.spo2 || null,
        respiratoryRate: recentVitals.respiratoryRate || cv.respiratoryRate || null,
        weight: recentVitals.weight || cv.weight || null,
        height: recentVitals.height || cv.height || null,
        recordedDate: recentVitals.recordedDate || latestWithVitals.consultationDate
      };
    }
  }

  return {
    uploadedEhrDocs,
    labReports,
    allergies,
    vaccinations,
    currentMedications,
    chronicConditions,
    recentVitals
  };
};

/**
 * 1. GET DOCTOR PROFILE
 */
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password', 'emailOtpHash', 'phoneOtpHash'] }
    });

    if (!user) {
      return res.status(404).json({ message: 'Doctor profile not found.' });
    }

    res.json({
      doctor: {
        id: user.id,
        doctorId: user.doctorId || `DOC-${user.id}`,
        name: user.name,
        email: user.email,
        phone: user.phone,
        specialty: user.specialty || 'General Medicine',
        department: user.specialty || 'General Medicine',
        age: user.age,
        gender: user.gender,
        address: user.address,
        hospitalId: user.hospitalId,
        hospitalName: user.hospitalName,
        clinicId: user.clinicId,
        role: user.role
      }
    });
  } catch (error) {
    console.error('getProfile Error:', error);
    res.status(500).json({ message: 'Server error retrieving doctor profile.' });
  }
};

/**
 * 2. UPDATE DOCTOR PROFILE
 */
exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ message: 'Doctor not found.' });

    const { phone, address, specialty, department, age, gender } = req.body;
    if (phone !== undefined) user.phone = phone;
    if (address !== undefined) user.address = address;
    if (specialty !== undefined) user.specialty = specialty;
    else if (department !== undefined) user.specialty = department;
    if (age !== undefined) user.age = String(age);
    if (gender !== undefined) user.gender = gender;

    await user.save();
    const safeUser = user.toJSON();
    delete safeUser.password;
    delete safeUser.emailOtpHash;
    delete safeUser.phoneOtpHash;

    res.json({ message: 'Doctor profile updated successfully.', user: safeUser });
  } catch (error) {
    console.error('updateProfile Error:', error);
    res.status(500).json({ message: 'Server error updating profile.' });
  }
};

/**
 * 3. GET DOCTOR APPOINTMENTS
 * Strictly isolated: Only returns appointments booked for THIS doctor.
 */
exports.getAppointments = async (req, res) => {
  try {
    const doc = await resolveDoctorIdentifiers(req.user);

    const appointments = await Appointment.findAll({
      where: buildDoctorAppointmentFilter(doc),
      order: [['date', 'ASC'], ['startTime', 'ASC']]
    });

    const formatted = await formatAppointments(appointments);
    res.json(formatted);
  } catch (error) {
    console.error('getAppointments Error:', error);
    res.status(500).json({ message: 'Server error fetching appointments.' });
  }
};

/**
 * 4. GET DOCTOR CALENDAR & SCHEDULE
 */
exports.getCalendar = async (req, res) => {
  try {
    const doc = await resolveDoctorIdentifiers(req.user);
    const { date } = req.query;

    const whereClause = buildDoctorAppointmentFilter(doc);
    if (date) {
      whereClause.date = date;
    }

    const appointments = await Appointment.findAll({
      where: whereClause,
      order: [['date', 'ASC'], ['startTime', 'ASC']]
    });

    const formatted = await formatAppointments(appointments);
    res.json({
      doctorId: doc.doctorId,
      doctorName: doc.name,
      appointments: formatted
    });
  } catch (error) {
    console.error('getCalendar Error:', error);
    res.status(500).json({ message: 'Server error fetching calendar.' });
  }
};

/**
 * 5. UPDATE APPOINTMENT STATUS
 */
exports.updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    const doc = await resolveDoctorIdentifiers(req.user);

    const appt = await Appointment.findOne({
      where: {
        id,
        ...buildDoctorAppointmentFilter(doc)
      }
    });

    if (!appt) {
      return res.status(404).json({ message: 'Appointment not found or not assigned to this doctor.' });
    }

    if (status) appt.status = String(status).toLowerCase();
    if (notes !== undefined) appt.notes = notes;
    await appt.save();

    const formatted = await formatSingleAppointment(appt);

    const io = req.app && req.app.get('io');
    if (io) {
      io.emit('appointment:updated', formatted);
      if (appt.patientId) io.to(`user-${appt.patientId}`).emit('appointment:updated', formatted);
      if (appt.patientEmail) {
        io.to(`user-${normalizeEmail(appt.patientEmail)}`).emit('appointment:updated', formatted);
      }
    }

    res.json({ message: 'Appointment status updated.', appointment: formatted });
  } catch (error) {
    console.error('updateAppointmentStatus Error:', error);
    res.status(500).json({ message: 'Server error updating appointment status.' });
  }
};

/**
 * 6. GET PATIENT DETAILS (STRICT PRIVACY ENFORCEMENT & SCOPED SQLITE EHR)
 * Supports GET /api/doctor/patient-details?patientId=...&patientEmail=...
 * and alias GET /api/doctor/patients/:patientId/records
 */
exports.getPatientDetails = async (req, res) => {
  try {
    const doc = await resolveDoctorIdentifiers(req.user);
    const rawPatientId = req.params.patientId || req.query.patientId || null;
    const rawPatientEmail =
      req.query.patientEmail || (rawPatientId && String(rawPatientId).includes('@') ? rawPatientId : null);
    const effectivePatientId =
      rawPatientId && !String(rawPatientId).includes('@') ? String(rawPatientId) : null;

    if (!effectivePatientId && !rawPatientEmail) {
      return res.status(400).json({ message: 'patientId or patientEmail is required.' });
    }

    const linkCheck = await isDoctorLinkedToPatient(doc, {
      patientId: effectivePatientId,
      patientEmail: rawPatientEmail
    });

    if (!linkCheck.linked) {
      return res.status(403).json({
        message:
          'Access Denied: Patient health record is confidential and restricted strictly to consulting doctors with whom the patient has an active or past booking or link.'
      });
    }

    const patientUser = linkCheck.patUser;
    const candidateIds = linkCheck.candidateIds;
    const candidateEmails = linkCheck.candidateEmails;

    const recordFilters = [];
    for (const cid of candidateIds) {
      if (/^\d+$/.test(cid)) recordFilters.push({ userId: Number(cid) });
    }
    for (const cem of candidateEmails) {
      recordFilters.push(Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('patientEmail')), cem));
    }

    const rawRecords =
      recordFilters.length > 0
        ? await PatientHealthRecord.findAll({
            where: { [Op.or]: recordFilters },
            order: [['createdAt', 'DESC']]
          })
        : [];

    const patientMatchFilters = [];
    for (const cid of candidateIds) patientMatchFilters.push({ patientId: cid });
    for (const cem of candidateEmails) {
      patientMatchFilters.push(Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('patientEmail')), cem));
    }

    const pastConsultations =
      patientMatchFilters.length > 0
        ? await DoctorConsultationLog.findAll({
            where: {
              [Op.and]: [
                {
                  [Op.or]: [
                    { doctorId: doc.doctorId },
                    ...(doc.id ? [{ doctorId: doc.id }] : []),
                    ...(doc.email ? [{ doctorEmail: doc.email }] : [])
                  ]
                },
                { [Op.or]: patientMatchFilters }
              ]
            },
            order: [['consultationDate', 'DESC'], ['createdAt', 'DESC']]
          })
        : [];

    const rawAppointments =
      patientMatchFilters.length > 0
        ? await Appointment.findAll({
            where: {
              [Op.and]: [buildDoctorAppointmentFilter(doc), { [Op.or]: patientMatchFilters }]
            },
            order: [['date', 'DESC'], ['startTime', 'DESC']]
          })
        : [];

    const appointments = await formatAppointments(rawAppointments);
    const classified = classifyHealthRecords(rawRecords, patientUser, pastConsultations);

    const latestAppt = rawAppointments[0] || linkCheck.apptMatch || null;
    const linkMatch = linkCheck.linkMatch || null;

    const pId = (patientUser && patientUser.id) || effectivePatientId || (latestAppt && latestAppt.patientId) || null;
    const pEmail =
      (patientUser && patientUser.email) ||
      (candidateEmails[0] || null) ||
      (latestAppt && latestAppt.patientEmail) ||
      (linkMatch && linkMatch.patientEmail) ||
      null;
    const pName =
      (patientUser && patientUser.name) ||
      (latestAppt && latestAppt.patientName) ||
      (linkMatch && linkMatch.patientName) ||
      'Patient';

    const patientPayload = {
      id: pId,
      patientId: pId ? String(pId) : null,
      name: pName,
      email: pEmail,
      dob: (patientUser && patientUser.dob) || null,
      age: (patientUser && patientUser.age) || (latestAppt && latestAppt.patientAge) || null,
      gender: (patientUser && patientUser.gender) || (latestAppt && latestAppt.patientGender) || null,
      height: (patientUser && patientUser.height) || classified.recentVitals.height || null,
      weight: (patientUser && patientUser.weight) || classified.recentVitals.weight || null,
      bloodGroup: (patientUser && patientUser.bloodGroup) || null,
      phone: (patientUser && patientUser.phone) || (latestAppt && latestAppt.patientPhone) || null,
      address: (patientUser && patientUser.address) || null,
      roomId: buildChatRoomId({
        doctorId: doc.doctorId,
        patientId: pId ? String(pId) : null,
        patientEmail: pEmail
      }),
      ...classified,
      pastConsultations,
      appointments
    };

    res.json({
      patient: patientPayload,
      ...classified,
      pastConsultations,
      appointments
    });
  } catch (error) {
    console.error('getPatientDetails Error:', error);
    res.status(500).json({ message: 'Server error retrieving patient health profile.' });
  }
};

/**
 * 7. GET DOCTOR'S ATTENDED PATIENT LOG BOOK
 */
exports.getLogBook = async (req, res) => {
  try {
    const doc = await resolveDoctorIdentifiers(req.user);
    const { date, search } = req.query || {};

    const whereClause = {
      [Op.or]: [
        { doctorId: doc.doctorId },
        ...(doc.id ? [{ doctorId: doc.id }] : []),
        ...(doc.email ? [{ doctorEmail: doc.email }] : [])
      ]
    };

    if (date) {
      whereClause.consultationDate = date;
    }

    if (search) {
      whereClause[Op.and] = [
        {
          [Op.or]: [
            { patientName: { [Op.like]: `%${search}%` } },
            { diagnosis: { [Op.like]: `%${search}%` } },
            { patientPhone: { [Op.like]: `%${search}%` } }
          ]
        }
      ];
    }

    const logbook = await DoctorConsultationLog.findAll({
      where: whereClause,
      order: [['createdAt', 'DESC']]
    });

    res.json(logbook);
  } catch (error) {
    console.error('getLogBook Error:', error);
    res.status(500).json({ message: 'Server error retrieving doctor log book.' });
  }
};

/**
 * 8. RECORD CONSULTATION (SAVE TO LOG BOOK, DIGITAL RX IN EHR, OPTIONAL FOLLOW-UP & SOCKET EVENTS)
 */
exports.recordConsultation = async (req, res) => {
  try {
    const doc = await resolveDoctorIdentifiers(req.user);
    const {
      patientId,
      patientName,
      patientEmail,
      patientPhone,
      patientAge,
      patientGender,
      appointmentId,
      chiefComplaints,
      diagnosis,
      vitals,
      allergiesNoted,
      prescriptions,
      labTests,
      clinicalNotes,
      advice,
      followUpDate,
      nextVisitDate,
      nextVisitTime
    } = req.body;

    if (!patientName || !diagnosis) {
      return res.status(400).json({ message: 'Patient name and diagnosis are required to record consultation.' });
    }

    const patUser = await resolvePatientUser({ patientId, patientEmail });
    const resolvedPatientId =
      (patientId && !String(patientId).includes('@') ? String(patientId) : null) ||
      (patUser ? String(patUser.id) : null);
    const resolvedPatientEmail =
      normalizeEmail(patientEmail) || (patUser ? normalizeEmail(patUser.email) : null);
    const resolvedFollowUpDate = followUpDate || nextVisitDate || null;

    const now = new Date();
    const consultationDate = now.toISOString().split('T')[0];
    const consultationTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const logEntry = await DoctorConsultationLog.create({
      doctorId: doc.doctorId,
      doctorName: doc.name,
      doctorEmail: doc.email,
      hospitalId: doc.hospitalId,
      hospitalName: doc.hospitalName,
      patientId: resolvedPatientId,
      patientName: patientName || (patUser && patUser.name) || 'Patient',
      patientEmail: resolvedPatientEmail,
      patientPhone: patientPhone || (patUser && patUser.phone) || null,
      patientAge: patientAge ? String(patientAge) : (patUser && patUser.age) || null,
      patientGender: patientGender || (patUser && patUser.gender) || null,
      consultationDate,
      consultationTime,
      appointmentId: appointmentId ? appointmentId.toString() : null,
      chiefComplaints: chiefComplaints || 'Routine Follow-up',
      diagnosis,
      vitals: vitals || {},
      allergiesNoted: allergiesNoted || null,
      prescriptions: prescriptions || [],
      labTests: labTests || [],
      clinicalNotes: clinicalNotes || null,
      advice: advice || null,
      followUpDate: resolvedFollowUpDate,
      status: 'completed'
    });

    if (appointmentId) {
      const appt = await Appointment.findByPk(appointmentId);
      if (appt) {
        appt.status = 'completed';
        appt.notes = `Diagnosis: ${diagnosis}`;
        await appt.save();
      }
    }

    // Ensure patient-doctor link stays active
    await upsertPatientDoctorLink({
      patientId: resolvedPatientId,
      patientEmail: resolvedPatientEmail,
      patientName: patientName || (patUser && patUser.name),
      doctorId: doc.doctorId,
      doctorUserId: doc.userId,
      doctorName: doc.name,
      hospitalId: doc.hospitalId || doc.clinicId,
      lastAppointmentId: appointmentId ? String(appointmentId) : null
    });

    // Save generated digital prescription & lab orders into PatientHealthRecord
    const numericPatientUserId =
      (patUser && patUser.id) ||
      (resolvedPatientId && /^\d+$/.test(resolvedPatientId) ? Number(resolvedPatientId) : null);

    const prescriptionRecord = await PatientHealthRecord.create({
      userId: numericPatientUserId,
      patientEmail: resolvedPatientEmail,
      recordType: 'prescription',
      title: `Rx: ${diagnosis} (${doc.name})`,
      recordedDate: consultationDate,
      data: {
        consultationLogId: logEntry.id,
        appointmentId: appointmentId ? String(appointmentId) : null,
        doctorId: doc.doctorId,
        doctorName: doc.name,
        doctorEmail: doc.email,
        hospitalId: doc.hospitalId,
        hospitalName: doc.hospitalName,
        chiefComplaints: chiefComplaints || 'Routine Follow-up',
        diagnosis,
        vitals: vitals || {},
        allergiesNoted: allergiesNoted || null,
        prescriptions: prescriptions || [],
        labTests: labTests || [],
        clinicalNotes: clinicalNotes || null,
        advice: advice || null,
        followUpDate: resolvedFollowUpDate
      }
    });

    // Optionally create a follow-up Appointment when nextVisitDate (YYYY-MM-DD) is provided
    let followUpAppointment = null;
    if (nextVisitDate && /^\d{4}-\d{2}-\d{2}$/.test(String(nextVisitDate).trim())) {
      const followUpAppt = await Appointment.create({
        patientId: resolvedPatientId,
        patientName: patientName || (patUser && patUser.name) || 'Patient',
        patientPhone: patientPhone || (patUser && patUser.phone) || '',
        patientEmail: resolvedPatientEmail,
        patientAge: patientAge ? String(patientAge) : (patUser && patUser.age) || null,
        patientGender: patientGender || (patUser && patUser.gender) || null,
        hospitalId: doc.hospitalId,
        clinicId: doc.clinicId || doc.hospitalId,
        doctorId: doc.doctorId,
        doctorName: doc.name,
        date: String(nextVisitDate).trim(),
        startTime: nextVisitTime || '10:00 AM',
        endTime: nextVisitTime || '10:15 AM',
        type: doc.hospitalId ? 'hospital-opd' : 'online',
        status: 'scheduled',
        paymentStatus: 'pending',
        notes: `Follow-up for ${diagnosis}`
      });
      followUpAppointment = await formatSingleAppointment(followUpAppt);
      await upsertPatientDoctorLink({
        patientId: resolvedPatientId,
        patientEmail: resolvedPatientEmail,
        patientName: patientName || (patUser && patUser.name),
        doctorId: doc.doctorId,
        doctorUserId: doc.userId,
        doctorName: doc.name,
        hospitalId: doc.hospitalId || doc.clinicId,
        lastAppointmentId: String(followUpAppt.id)
      });
    }

    await AuditLog.create({
      userId: doc.userId,
      hospitalId: doc.hospitalId || doc.clinicId,
      action: 'CONSULTATION_RECORDED',
      entityType: 'DoctorConsultationLog',
      entityId: String(logEntry.id)
    });

    const io = req.app && req.app.get('io');
    if (io) {
      const patientRooms = [];
      if (resolvedPatientId) patientRooms.push(`user-${resolvedPatientId}`);
      if (resolvedPatientEmail) patientRooms.push(`user-${resolvedPatientEmail}`);

      const consultPayload = {
        consultationLog: logEntry,
        prescriptionRecord,
        followUpAppointment,
        doctorId: doc.doctorId,
        doctorName: doc.name
      };

      for (const room of patientRooms) {
        io.to(room).emit('consultation:completed', consultPayload);
        io.to(room).emit('prescription:new', {
          prescription: prescriptionRecord,
          consultationLog: logEntry,
          doctorId: doc.doctorId,
          doctorName: doc.name
        });
        io.to(room).emit('patient:notification', {
          type: 'prescription:new',
          title: 'New Digital Prescription Available',
          message: `${doc.name} completed your consultation (${diagnosis}) and issued your digital prescription.`,
          prescriptionRecord,
          timestamp: new Date().toISOString()
        });
      }

      io.to(`doctor-${doc.doctorId}`).emit('consultation:completed', consultPayload);
      if (followUpAppointment) {
        emitAppointmentNotifications(io, {
          formattedAppointment: followUpAppointment,
          doctorId: doc.doctorId,
          doctorUserId: doc.userId,
          patientId: resolvedPatientId,
          patientEmail: resolvedPatientEmail,
          hospitalId: doc.hospitalId,
          clinicId: doc.clinicId
        });
      }
    }

    res.status(201).json({
      message: 'Consultation logged successfully in Doctor Log Book.',
      logEntry,
      consultationLog: logEntry,
      prescriptionRecord,
      followUpAppointment
    });
  } catch (error) {
    console.error('recordConsultation Error:', error);
    res.status(500).json({ message: 'Server error saving consultation to log book.' });
  }
};

/**
 * 9. CREATE DIRECT DOCTOR APPOINTMENT
 */
exports.createAppointment = async (req, res) => {
  try {
    const doc = await resolveDoctorIdentifiers(req.user);
    const {
      patientId,
      patientName,
      patientPhone,
      patientEmail,
      patientAge,
      patientGender,
      date,
      startTime,
      endTime,
      time,
      type,
      notes,
      reason,
      status
    } = req.body;

    const effectiveStart = startTime || time;
    if (!patientName || !date || !effectiveStart) {
      return res.status(400).json({ message: 'Patient name, date, and start time are required.' });
    }

    const patUser = await resolvePatientUser({ patientId, patientEmail });
    const resolvedPatientId =
      (patientId ? String(patientId) : null) ||
      (patUser ? String(patUser.id) : `P-${Date.now().toString().slice(-4)}`);
    const resolvedPatientEmail =
      normalizeEmail(patientEmail) || (patUser ? normalizeEmail(patUser.email) : null);

    const appt = await Appointment.create({
      patientId: resolvedPatientId,
      patientName,
      patientPhone: patientPhone || (patUser && patUser.phone) || '0000000000',
      patientEmail: resolvedPatientEmail,
      patientAge: patientAge ? String(patientAge) : (patUser && patUser.age) || null,
      patientGender: patientGender || (patUser && patUser.gender) || null,
      hospitalId: doc.hospitalId,
      clinicId: doc.clinicId || doc.hospitalId,
      doctorId: doc.doctorId,
      doctorName: doc.name,
      date,
      startTime: effectiveStart,
      endTime: endTime || effectiveStart,
      type: type || 'In-Person OPD',
      status: status ? String(status).toLowerCase() : 'scheduled',
      paymentStatus: 'paid',
      notes: notes || reason || 'Hospital OPD Booking'
    });

    await upsertPatientDoctorLink({
      patientId: resolvedPatientId,
      patientEmail: resolvedPatientEmail,
      patientName,
      doctorId: doc.doctorId,
      doctorUserId: doc.userId,
      doctorName: doc.name,
      hospitalId: doc.hospitalId || doc.clinicId,
      lastAppointmentId: String(appt.id)
    });

    const formatted = await formatSingleAppointment(appt);

    emitAppointmentNotifications(req.app && req.app.get('io'), {
      formattedAppointment: formatted,
      doctorId: doc.doctorId,
      doctorUserId: doc.userId,
      patientId: resolvedPatientId,
      patientEmail: resolvedPatientEmail,
      hospitalId: doc.hospitalId,
      clinicId: doc.clinicId
    });

    res.status(201).json({
      message: 'Appointment scheduled successfully.',
      appointment: formatted
    });
  } catch (error) {
    console.error('createAppointment Error:', error);
    res.status(500).json({ message: 'Server error scheduling appointment.' });
  }
};

/**
 * 10. GET DOCTOR SCHEDULE (working days, hours, slot duration, breaks & blocked slots)
 */
exports.getSchedule = async (req, res) => {
  try {
    const doc = await resolveDoctorIdentifiers(req.user);
    const schedule = await Schedule.findOne({
      where: {
        [Op.or]: [{ doctorId: doc.doctorId }, ...(doc.id ? [{ doctorId: doc.id }] : [])]
      }
    });

    if (!schedule) {
      return res.json({
        doctorId: doc.doctorId,
        clinicId: doc.clinicId || doc.hospitalId || 'DIRECT-OPD',
        doctorName: doc.name,
        specialty: doc.specialty,
        workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        startTime: '09:00',
        endTime: '18:00',
        slotDuration: 15,
        lunchStart: '13:00',
        lunchEnd: '14:00',
        breaks: [{ label: 'Lunch Break', start: '13:00', end: '14:00' }],
        blockedSlots: [],
        maxAppointmentsPerDay: 30
      });
    }

    const rawBreaks = Array.isArray(schedule.breaks) ? schedule.breaks : [];
    const regularBreaks = rawBreaks.filter((b) => !b.isBlocked && b.type !== 'blocked');
    const blockedSlots = rawBreaks.filter((b) => b.isBlocked || b.type === 'blocked');

    res.json({
      ...schedule.toJSON(),
      breaks: regularBreaks,
      blockedSlots
    });
  } catch (error) {
    console.error('getSchedule Error:', error);
    res.status(500).json({ message: 'Server error retrieving doctor schedule.' });
  }
};

/**
 * 11. UPDATE DOCTOR SCHEDULE (saves workingDays, timings, breaks & custom blockedSlots)
 */
exports.updateSchedule = async (req, res) => {
  try {
    const doc = await resolveDoctorIdentifiers(req.user);
    const {
      workingDays,
      startTime,
      endTime,
      slotDuration,
      lunchStart,
      lunchEnd,
      breaks,
      blockedSlots,
      maxAppointmentsPerDay
    } = req.body;

    let schedule = await Schedule.findOne({
      where: {
        [Op.or]: [{ doctorId: doc.doctorId }, ...(doc.id ? [{ doctorId: doc.id }] : [])]
      }
    });

    const existingBreaks = schedule && Array.isArray(schedule.breaks) ? schedule.breaks : [];
    const existingRegular = existingBreaks.filter((b) => !b.isBlocked && b.type !== 'blocked');
    const existingBlocked = existingBreaks.filter((b) => b.isBlocked || b.type === 'blocked');

    const nextRegular = Array.isArray(breaks)
      ? breaks.filter((b) => b && !b.isBlocked && b.type !== 'blocked')
      : lunchStart || lunchEnd
        ? [{ label: 'Lunch Break', start: lunchStart || '13:00', end: lunchEnd || '14:00' }]
        : existingRegular.length > 0
          ? existingRegular
          : [{ label: 'Lunch Break', start: '13:00', end: '14:00' }];

    const nextBlocked = Array.isArray(blockedSlots)
      ? blockedSlots
          .filter(Boolean)
          .map((b) => ({
            label: b.label || b.reason || 'Blocked Slot',
            date: b.date || null,
            start: b.start || b.startTime,
            end: b.end || b.endTime || b.start || b.startTime,
            isBlocked: true,
            type: 'blocked'
          }))
      : existingBlocked;

    const combinedBreaks = [...nextRegular, ...nextBlocked];

    if (schedule) {
      await schedule.update({
        doctorName: doc.name,
        specialty: doc.specialty,
        workingDays: workingDays !== undefined ? workingDays : schedule.workingDays,
        startTime: startTime || schedule.startTime,
        endTime: endTime || schedule.endTime,
        slotDuration: slotDuration !== undefined ? Number(slotDuration) : schedule.slotDuration,
        lunchStart: lunchStart || schedule.lunchStart,
        lunchEnd: lunchEnd || schedule.lunchEnd,
        breaks: combinedBreaks,
        maxAppointmentsPerDay:
          maxAppointmentsPerDay !== undefined ? Number(maxAppointmentsPerDay) : schedule.maxAppointmentsPerDay
      });
    } else {
      schedule = await Schedule.create({
        doctorId: doc.doctorId,
        clinicId: doc.clinicId || doc.hospitalId || 'DIRECT-OPD',
        doctorName: doc.name,
        specialty: doc.specialty,
        workingDays: workingDays || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        startTime: startTime || '09:00',
        endTime: endTime || '18:00',
        slotDuration: slotDuration !== undefined ? Number(slotDuration) : 15,
        lunchStart: lunchStart || '13:00',
        lunchEnd: lunchEnd || '14:00',
        breaks: combinedBreaks,
        maxAppointmentsPerDay: maxAppointmentsPerDay !== undefined ? Number(maxAppointmentsPerDay) : 30
      });
    }

    res.json({
      message: 'Doctor schedule updated successfully.',
      schedule: {
        ...schedule.toJSON(),
        breaks: nextRegular,
        blockedSlots: nextBlocked
      }
    });
  } catch (error) {
    console.error('updateSchedule Error:', error);
    res.status(500).json({ message: 'Server error updating doctor schedule.' });
  }
};

/**
 * 12. GET DOCTOR'S CONNECTED PATIENTS (DEDUPLICATED)
 */
exports.getPatients = async (req, res) => {
  try {
    const doc = await resolveDoctorIdentifiers(req.user);

    const [links, appointments, consults] = await Promise.all([
      PatientDoctorLink.findAll({
        where: {
          [Op.or]: [
            { doctorId: doc.doctorId },
            ...(doc.id ? [{ doctorId: doc.id }] : []),
            ...(doc.userId ? [{ doctorUserId: doc.userId }] : [])
          ]
        },
        order: [['updatedAt', 'DESC']]
      }),
      Appointment.findAll({
        where: buildDoctorAppointmentFilter(doc),
        order: [['date', 'DESC'], ['createdAt', 'DESC']]
      }),
      DoctorConsultationLog.findAll({
        where: {
          [Op.or]: [
            { doctorId: doc.doctorId },
            ...(doc.id ? [{ doctorId: doc.id }] : []),
            ...(doc.email ? [{ doctorEmail: doc.email }] : [])
          ]
        },
        order: [['consultationDate', 'DESC'], ['createdAt', 'DESC']]
      })
    ]);

    const patientMap = new Map();

    const getKey = (pid, pemail, pname) => {
      if (pemail) return `email:${normalizeEmail(pemail)}`;
      if (pid) return `id:${String(pid)}`;
      return `name:${String(pname || 'unknown').toLowerCase().trim()}`;
    };

    const ensureEntry = (pid, pemail, pname, pphone) => {
      const key = getKey(pid, pemail, pname);
      if (!patientMap.has(key)) {
        patientMap.set(key, {
          key,
          patientId: pid ? String(pid) : null,
          patientEmail: normalizeEmail(pemail),
          patientName: pname || 'Patient',
          patientPhone: pphone || null,
          hospitalId: null,
          lastAppointmentId: null,
          lastAppointmentDate: null,
          lastConsultationDate: null,
          totalAppointments: 0,
          totalConsultations: 0,
          linkStatus: 'active'
        });
      }
      const entry = patientMap.get(key);
      if (!entry.patientId && pid) entry.patientId = String(pid);
      if (!entry.patientEmail && pemail) entry.patientEmail = normalizeEmail(pemail);
      if ((!entry.patientName || entry.patientName === 'Patient') && pname) entry.patientName = pname;
      if (!entry.patientPhone && pphone) entry.patientPhone = pphone;
      return entry;
    };

    for (const l of links) {
      const e = ensureEntry(l.patientId, l.patientEmail, l.patientName, null);
      e.hospitalId = e.hospitalId || l.hospitalId;
      e.lastAppointmentId = e.lastAppointmentId || l.lastAppointmentId;
      e.linkStatus = l.status || 'active';
    }

    for (const a of appointments) {
      const e = ensureEntry(a.patientId, a.patientEmail, a.patientName, a.patientPhone);
      e.totalAppointments += 1;
      if (!e.lastAppointmentDate || (a.date && a.date > e.lastAppointmentDate)) {
        e.lastAppointmentDate = a.date;
        e.lastAppointmentId = String(a.id);
      }
    }

    for (const c of consults) {
      const e = ensureEntry(c.patientId, c.patientEmail, c.patientName, c.patientPhone);
      e.totalConsultations += 1;
      if (!e.lastConsultationDate || (c.consultationDate && c.consultationDate > e.lastConsultationDate)) {
        e.lastConsultationDate = c.consultationDate;
      }
    }

    // Enrich from Users table in one batched query
    const ids = [];
    const emails = [];
    for (const entry of patientMap.values()) {
      if (entry.patientId && /^\d+$/.test(entry.patientId)) ids.push(Number(entry.patientId));
      if (entry.patientEmail) emails.push(entry.patientEmail);
    }

    const userWhere = [];
    if (ids.length > 0) userWhere.push({ id: { [Op.in]: ids } });
    if (emails.length > 0) {
      userWhere.push(Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('email')), { [Op.in]: emails }));
    }

    const matchedUsers =
      userWhere.length > 0
        ? await User.findAll({
            where: { [Op.or]: userWhere },
            attributes: ['id', 'name', 'email', 'phone', 'age', 'gender', 'bloodGroup', 'dob', 'address']
          })
        : [];

    const byId = new Map();
    const byEmail = new Map();
    for (const u of matchedUsers) {
      byId.set(String(u.id), u);
      if (u.email) byEmail.set(normalizeEmail(u.email), u);
    }

    // Also merge entries that shared a User row (e.g. one had id, one had email)
    const dedupedByCanonical = new Map();
    for (const entry of patientMap.values()) {
      const u =
        (entry.patientId && byId.get(String(entry.patientId))) ||
        (entry.patientEmail && byEmail.get(entry.patientEmail)) ||
        null;

      const canonicalId = u ? String(u.id) : entry.patientId;
      const canonicalEmail = u ? normalizeEmail(u.email) : entry.patientEmail;
      const canonicalKey = u ? `user:${u.id}` : entry.key;

      const existing = dedupedByCanonical.get(canonicalKey);
      if (existing) {
        existing.totalAppointments += entry.totalAppointments;
        existing.totalConsultations += entry.totalConsultations;
        if (!existing.lastAppointmentDate && entry.lastAppointmentDate) {
          existing.lastAppointmentDate = entry.lastAppointmentDate;
          existing.lastAppointmentId = entry.lastAppointmentId;
        }
        if (!existing.lastConsultationDate && entry.lastConsultationDate) {
          existing.lastConsultationDate = entry.lastConsultationDate;
        }
      } else {
        dedupedByCanonical.set(canonicalKey, {
          patientId: canonicalId,
          patientEmail: canonicalEmail,
          patientName: (u && u.name) || entry.patientName,
          patientPhone: (u && u.phone) || entry.patientPhone,
          age: (u && u.age) || null,
          gender: (u && u.gender) || null,
          bloodGroup: (u && u.bloodGroup) || null,
          dob: (u && u.dob) || null,
          address: (u && u.address) || null,
          hospitalId: entry.hospitalId,
          lastAppointmentId: entry.lastAppointmentId,
          lastAppointmentDate: entry.lastAppointmentDate,
          lastConsultationDate: entry.lastConsultationDate,
          totalAppointments: entry.totalAppointments,
          totalConsultations: entry.totalConsultations,
          linkStatus: entry.linkStatus,
          roomId: buildChatRoomId({
            doctorId: doc.doctorId,
            patientId: canonicalId,
            patientEmail: canonicalEmail
          })
        });
      }
    }

    res.json(Array.from(dedupedByCanonical.values()));
  } catch (error) {
    console.error('getPatients Error:', error);
    res.status(500).json({ message: 'Server error fetching connected patients.' });
  }
};

/**
 * 13. GET DOCTOR ANALYTICS
 */
exports.getAnalytics = async (req, res) => {
  try {
    const doc = await resolveDoctorIdentifiers(req.user);
    const today = new Date().toISOString().split('T')[0];

    const [appointments, consults, links] = await Promise.all([
      Appointment.findAll({
        where: buildDoctorAppointmentFilter(doc),
        order: [['date', 'ASC']]
      }),
      DoctorConsultationLog.findAll({
        where: {
          [Op.or]: [
            { doctorId: doc.doctorId },
            ...(doc.id ? [{ doctorId: doc.id }] : []),
            ...(doc.email ? [{ doctorEmail: doc.email }] : [])
          ]
        },
        order: [['consultationDate', 'ASC']]
      }),
      PatientDoctorLink.findAll({
        where: {
          [Op.or]: [
            { doctorId: doc.doctorId },
            ...(doc.id ? [{ doctorId: doc.id }] : []),
            ...(doc.userId ? [{ doctorUserId: doc.userId }] : [])
          ]
        }
      })
    ]);

    const statusCounts = {
      total: appointments.length,
      scheduled: 0,
      confirmed: 0,
      checkedIn: 0,
      serving: 0,
      completed: 0,
      cancelled: 0,
      missed: 0,
      todayCount: 0
    };

    const dailyMap = new Map();
    const uniquePatients = new Set();

    const addUniquePatient = (pid, pemail) => {
      if (pemail) uniquePatients.add(`e:${normalizeEmail(pemail)}`);
      else if (pid) uniquePatients.add(`i:${String(pid)}`);
    };

    for (const l of links) addUniquePatient(l.patientId, l.patientEmail);

    for (const a of appointments) {
      addUniquePatient(a.patientId, a.patientEmail);
      const st = String(a.status || 'scheduled').toLowerCase();
      if (st === 'scheduled' || st === 'booked') statusCounts.scheduled += 1;
      else if (st === 'confirmed') statusCounts.confirmed += 1;
      else if (st === 'checked-in' || st === 'checked_in' || st === 'waiting') statusCounts.checkedIn += 1;
      else if (st === 'serving' || st === 'in_consultation') statusCounts.serving += 1;
      else if (st === 'completed') statusCounts.completed += 1;
      else if (st === 'cancelled') statusCounts.cancelled += 1;
      else if (st === 'missed') statusCounts.missed += 1;

      if (a.date === today) statusCounts.todayCount += 1;

      const dKey = a.date || today;
      if (!dailyMap.has(dKey)) {
        dailyMap.set(dKey, { date: dKey, appointments: 0, completed: 0, consultations: 0 });
      }
      const bucket = dailyMap.get(dKey);
      bucket.appointments += 1;
      if (st === 'completed') bucket.completed += 1;
    }

    for (const c of consults) {
      addUniquePatient(c.patientId, c.patientEmail);
      const dKey = c.consultationDate || today;
      if (!dailyMap.has(dKey)) {
        dailyMap.set(dKey, { date: dKey, appointments: 0, completed: 0, consultations: 0 });
      }
      dailyMap.get(dKey).consultations += 1;
    }

    const dailyDistribution = Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date));

    res.json({
      doctorId: doc.doctorId,
      doctorName: doc.name,
      appointments: statusCounts,
      completedConsultations: consults.length,
      linkedPatientsCount: uniquePatients.size,
      dailyDistribution
    });
  } catch (error) {
    console.error('getAnalytics Error:', error);
    res.status(500).json({ message: 'Server error retrieving doctor analytics.' });
  }
};
