const bcrypt = require('bcryptjs');
const { Op, Sequelize } = require('sequelize');
const sequelize = require('../config/database');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const DoctorConsultationLog = require('../models/DoctorConsultationLog');
const PatientHealthRecord = require('../models/PatientHealthRecord');
const PatientDoctorLink = require('../models/PatientDoctorLink');
const MedicineOrder = require('../models/MedicineOrder');
const Department = require('../models/Department');
const Invoice = require('../models/Invoice');
const ClinicSetting = require('../models/ClinicSetting');
const ClinicTransaction = require('../models/ClinicTransaction');
const AuditLog = require('../models/AuditLog');
const PlatformSetting = require('../models/PlatformSetting');
const Queue = require('../models/Queue');
const Schedule = require('../models/Schedule');
const ChatMessage = require('../models/ChatMessage');
const { formatAppointments, formatSingleAppointment } = require('../utils/appointmentFormatter');

const SENSITIVE_FIELDS = ['password', 'emailOtpHash', 'phoneOtpHash'];

const sanitizeUser = (u) => {
  if (!u) return null;
  const obj = typeof u.toJSON === 'function' ? u.toJSON() : { ...u };
  for (const f of SENSITIVE_FIELDS) delete obj[f];
  return obj;
};

const logAdminAction = async (req, action, entityType, entityId, hospitalId = null) => {
  try {
    await AuditLog.create({
      userId: req.user ? req.user.id : null,
      hospitalId: hospitalId ? String(hospitalId) : null,
      action,
      entityType,
      entityId: entityId !== undefined && entityId !== null ? String(entityId) : null
    });
  } catch (err) {
    console.error('AuditLog write error:', err.message);
  }
};

const buildLastSixMonths = () => {
  const months = [];
  const now = new Date();
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const key = `${yyyy}-${mm}`;
    const label = d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    months.push({ month: key, label, appointments: 0, orders: 0, consultations: 0, newUsers: 0, revenue: 0 });
  }
  return months;
};

const toMonthKey = (val) => {
  if (!val) return null;
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) {
    if (typeof val === 'string' && /^\d{4}-\d{2}/.test(val)) return val.slice(0, 7);
    return null;
  }
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

/**
 * GET /api/master-admin/overview
 */
exports.getOverview = async (req, res) => {
  try {
    const [
      users,
      appointments,
      orders,
      consultations,
      invoices,
      clinicTxns,
      clinicSettings,
      linksCount
    ] = await Promise.all([
      User.findAll({ attributes: { exclude: SENSITIVE_FIELDS } }),
      Appointment.findAll(),
      MedicineOrder.findAll(),
      DoctorConsultationLog.findAll(),
      Invoice.findAll(),
      ClinicTransaction.findAll(),
      ClinicSetting.findAll(),
      PatientDoctorLink.count()
    ]);

    const todayStr = new Date().toISOString().split('T')[0];
    const currentMonthKey = todayStr.slice(0, 7);

    const byRole = {
      patient: 0,
      doctor: 0,
      hospital: 0,
      clinic: 0,
      medical: 0,
      bloodbank: 0,
      emergency: 0,
      master_admin: 0
    };

    let verifiedUsers = 0;
    let suspendedUsers = 0;
    let pendingUsers = 0;

    const months = buildLastSixMonths();
    const monthMap = new Map(months.map((m) => [m.month, m]));

    for (const u of users) {
      const r = u.role || 'patient';
      byRole[r] = (byRole[r] || 0) + 1;
      if (u.isVerified) verifiedUsers += 1;
      else pendingUsers += 1;
      if (u.accountStatus === 'suspended' || u.accountStatus === 'inactive') suspendedUsers += 1;

      const mk = toMonthKey(u.createdAt);
      if (mk && monthMap.has(mk)) monthMap.get(mk).newUsers += 1;
    }

    let apptScheduled = 0;
    let apptCompleted = 0;
    let apptCancelled = 0;
    let apptToday = 0;
    for (const a of appointments) {
      const st = String(a.status || 'scheduled').toLowerCase();
      if (st === 'completed') apptCompleted += 1;
      else if (st === 'cancelled' || st === 'missed') apptCancelled += 1;
      else apptScheduled += 1;
      if (a.date === todayStr) apptToday += 1;

      const mk = toMonthKey(a.date || a.createdAt);
      if (mk && monthMap.has(mk)) monthMap.get(mk).appointments += 1;
    }

    let orderPending = 0;
    let orderCompleted = 0;
    let orderRevenue = 0;
    let orderMtdRevenue = 0;
    for (const o of orders) {
      const st = String(o.status || 'Pending').toLowerCase();
      if (st === 'delivered' || st === 'completed') orderCompleted += 1;
      else if (st !== 'cancelled') orderPending += 1;

      const amt = Number(o.totalAmount) || 0;
      if (st !== 'cancelled') {
        orderRevenue += amt;
        const mk = toMonthKey(o.createdAt);
        if (mk === currentMonthKey) orderMtdRevenue += amt;
        if (mk && monthMap.has(mk)) {
          monthMap.get(mk).orders += 1;
          monthMap.get(mk).revenue += amt;
        }
      } else {
        const mk = toMonthKey(o.createdAt);
        if (mk && monthMap.has(mk)) monthMap.get(mk).orders += 1;
      }
    }

    for (const c of consultations) {
      const mk = toMonthKey(c.consultationDate || c.createdAt);
      if (mk && monthMap.has(mk)) monthMap.get(mk).consultations += 1;
    }

    let invoiceRevenue = 0;
    let invoiceMtdRevenue = 0;
    for (const inv of invoices) {
      if (String(inv.status || '').toLowerCase() === 'cancelled') continue;
      const amt = Number(inv.amount) || 0;
      invoiceRevenue += amt;
      const mk = toMonthKey(inv.date || inv.createdAt);
      if (mk === currentMonthKey) invoiceMtdRevenue += amt;
      if (mk && monthMap.has(mk)) monthMap.get(mk).revenue += amt;
    }

    let clinicTxnRevenue = 0;
    let clinicTxnMtdRevenue = 0;
    for (const tx of clinicTxns) {
      if (String(tx.status || '').toLowerCase() === 'refunded') continue;
      const amt = Number(tx.amount) || 0;
      clinicTxnRevenue += amt;
      const mk = toMonthKey(tx.date || tx.createdAt);
      if (mk === currentMonthKey) clinicTxnMtdRevenue += amt;
      if (mk && monthMap.has(mk)) monthMap.get(mk).revenue += amt;
    }

    const totalRevenue = Number((orderRevenue + invoiceRevenue + clinicTxnRevenue).toFixed(2));
    const mtdRevenue = Number((orderMtdRevenue + invoiceMtdRevenue + clinicTxnMtdRevenue).toFixed(2));

    const doctorUsers = users.filter((u) => u.role === 'doctor');

    res.json({
      kpis: {
        totalUsers: users.length,
        verifiedUsers,
        pendingUsers,
        suspendedUsers,
        byRole,
        hospitals: byRole.hospital,
        clinics: Math.max(byRole.clinic, clinicSettings.length),
        medicalStores: byRole.medical,
        doctors: doctorUsers.length,
        verifiedDoctors: doctorUsers.filter((d) => d.isVerified).length,
        patients: byRole.patient,
        patientDoctorLinks: linksCount,
        appointments: {
          total: appointments.length,
          scheduled: apptScheduled,
          completed: apptCompleted,
          cancelled: apptCancelled,
          today: apptToday
        },
        medicineOrders: {
          total: orders.length,
          pending: orderPending,
          completed: orderCompleted,
          revenue: Number(orderRevenue.toFixed(2))
        },
        consultations: consultations.length,
        revenue: {
          totalRevenue,
          mtdRevenue,
          invoiceRevenue: Number(invoiceRevenue.toFixed(2)),
          clinicTransactionRevenue: Number(clinicTxnRevenue.toFixed(2)),
          medicineOrderRevenue: Number(orderRevenue.toFixed(2))
        }
      },
      trends: months
    });
  } catch (err) {
    console.error('masterAdmin getOverview error:', err);
    res.status(500).json({ error: err.message });
  }
};

/**
 * GET /api/master-admin/users
 */
exports.getUsers = async (req, res) => {
  try {
    const { role, status, verified, search } = req.query;
    const where = {};
    if (role && role !== 'all') where.role = String(role);
    if (status && status !== 'all') where.accountStatus = String(status);
    if (verified === 'true') where.isVerified = true;
    else if (verified === 'false') where.isVerified = false;

    if (search && String(search).trim()) {
      const q = `%${String(search).trim()}%`;
      where[Op.or] = [
        { name: { [Op.like]: q } },
        { email: { [Op.like]: q } },
        { phone: { [Op.like]: q } },
        { doctorId: { [Op.like]: q } },
        { hospitalName: { [Op.like]: q } }
      ];
    }

    const users = await User.findAll({
      where,
      attributes: { exclude: SENSITIVE_FIELDS },
      order: [['createdAt', 'DESC']]
    });

    res.json({ users: users.map(sanitizeUser), total: users.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * POST /api/master-admin/users
 */
exports.createUser = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      role,
      specialty,
      hospitalId,
      hospitalName,
      clinicId,
      medicalCenterId,
      medicalName,
      address,
      age,
      gender,
      bloodGroup,
      isVerified,
      accountStatus
    } = req.body;

    if (!name || !email || !phone || !role) {
      return res.status(400).json({ error: 'name, email, phone, and role are required.' });
    }

    const normEmail = String(email).trim().toLowerCase();
    const trimmedPhone = String(phone).trim();

    const dupEmail = await User.findOne({
      where: Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('email')), normEmail)
    });
    if (dupEmail) return res.status(400).json({ error: 'Email already exists.' });

    const dupPhone = await User.findOne({ where: { phone: trimmedPhone } });
    if (dupPhone) return res.status(400).json({ error: 'Phone number already exists.' });

    const hashedPassword = await bcrypt.hash(password || 'Admin@1234', 10);
    const rand = Math.floor(1000 + Math.random() * 9000);

    const newUser = await User.create({
      name: String(name).trim(),
      email: normEmail,
      phone: trimmedPhone,
      password: hashedPassword,
      role,
      doctorId: role === 'doctor' ? req.body.doctorId || `DR-MV-${rand}` : null,
      hospitalId:
        role === 'hospital'
          ? hospitalId || `HOSP-${rand}`
          : hospitalId || null,
      hospitalName: hospitalName || (role === 'hospital' ? String(name).trim() : null),
      clinicId: role === 'clinic' ? clinicId || `CLINIC-${rand}` : clinicId || null,
      medicalCenterId:
        role === 'medical' ? medicalCenterId || `MED-${rand}` : medicalCenterId || null,
      medicalName: medicalName || (role === 'medical' ? String(name).trim() : null),
      specialty: specialty || null,
      address: address || null,
      age: age ? String(age) : null,
      gender: gender || null,
      bloodGroup: bloodGroup || null,
      isVerified: isVerified !== undefined ? Boolean(isVerified) : true,
      isEmailVerified: true,
      isPhoneVerified: true,
      accountStatus: accountStatus || 'active',
      requirePasswordChange: false
    });

    await logAdminAction(req, 'MASTER_ADMIN_USER_CREATED', 'User', newUser.id, newUser.hospitalId);
    res.status(201).json({ message: 'User created successfully.', user: sanitizeUser(newUser) });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

/**
 * PUT /api/master-admin/users/:id
 * Supports role, verification, and account status (`approve`, `verify`, `suspend`, `activate`).
 */
exports.updateUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const {
      name,
      phone,
      role,
      specialty,
      hospitalId,
      hospitalName,
      clinicId,
      medicalCenterId,
      medicalName,
      address,
      isVerified,
      accountStatus,
      action
    } = req.body;

    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (role !== undefined) user.role = role;
    if (specialty !== undefined) user.specialty = specialty;
    if (hospitalId !== undefined) user.hospitalId = hospitalId;
    if (hospitalName !== undefined) user.hospitalName = hospitalName;
    if (clinicId !== undefined) user.clinicId = clinicId;
    if (medicalCenterId !== undefined) user.medicalCenterId = medicalCenterId;
    if (medicalName !== undefined) user.medicalName = medicalName;
    if (address !== undefined) user.address = address;
    if (isVerified !== undefined) user.isVerified = Boolean(isVerified);
    if (accountStatus !== undefined) user.accountStatus = String(accountStatus).toLowerCase();

    if (action === 'approve' || action === 'verify') {
      user.isVerified = true;
      user.isEmailVerified = true;
      user.accountStatus = 'active';
    } else if (action === 'suspend') {
      if (String(user.id) === String(req.user.id)) {
        return res.status(400).json({ error: 'Cannot suspend your own master_admin account.' });
      }
      user.accountStatus = 'suspended';
    } else if (action === 'activate') {
      user.accountStatus = 'active';
    }

    await user.save();
    await logAdminAction(
      req,
      `MASTER_ADMIN_USER_${(action || 'UPDATED').toUpperCase()}`,
      'User',
      user.id,
      user.hospitalId
    );

    res.json({ message: 'User updated successfully.', user: sanitizeUser(user) });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

/**
 * DELETE /api/master-admin/users/:id
 */
exports.deleteUser = async (req, res) => {
  try {
    if (String(req.params.id) === String(req.user.id)) {
      return res.status(400).json({ error: 'Cannot delete your own master_admin account.' });
    }
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const deletedId = user.id;
    const hId = user.hospitalId;
    await user.destroy();
    await logAdminAction(req, 'MASTER_ADMIN_USER_DELETED', 'User', deletedId, hId);

    res.json({ message: 'User deleted successfully.', id: deletedId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * GET /api/master-admin/facilities
 */
exports.getFacilities = async (req, res) => {
  try {
    const [facilities, doctors, departments, appointments, clinicSettings] = await Promise.all([
      User.findAll({
        where: { role: { [Op.in]: ['hospital', 'clinic', 'medical'] } },
        attributes: { exclude: SENSITIVE_FIELDS },
        order: [['createdAt', 'DESC']]
      }),
      User.findAll({ where: { role: 'doctor' }, attributes: ['id', 'hospitalId', 'clinicId', 'medicalCenterId'] }),
      Department.findAll(),
      Appointment.findAll({ attributes: ['id', 'hospitalId', 'clinicId'] }),
      ClinicSetting.findAll()
    ]);

    const settingMap = new Map(clinicSettings.map((s) => [s.clinicId, s]));

    const enriched = facilities.map((f) => {
      const obj = sanitizeUser(f);
      const orgIds = new Set([String(f.id), f.hospitalId, f.clinicId, f.medicalCenterId].filter(Boolean));
      const doctorCount = doctors.filter(
        (d) =>
          (d.hospitalId && orgIds.has(String(d.hospitalId))) ||
          (d.clinicId && orgIds.has(String(d.clinicId))) ||
          (d.medicalCenterId && orgIds.has(String(d.medicalCenterId)))
      ).length;
      const departmentCount = departments.filter(
        (dept) => dept.hospitalId && orgIds.has(String(dept.hospitalId))
      ).length;
      const appointmentCount = appointments.filter(
        (a) =>
          (a.hospitalId && orgIds.has(String(a.hospitalId))) ||
          (a.clinicId && orgIds.has(String(a.clinicId)))
      ).length;
      const clinicSetting = f.clinicId ? settingMap.get(f.clinicId) || null : null;

      return {
        ...obj,
        facilityType: f.role,
        facilityName: f.hospitalName || f.medicalName || f.name,
        doctorCount,
        departmentCount,
        appointmentCount,
        clinicSetting
      };
    });

    res.json({ facilities: enriched, total: enriched.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * POST /api/master-admin/facilities
 */
exports.createFacility = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      role,
      type,
      address,
      ownerName,
      hospitalId,
      clinicId,
      medicalCenterId,
      consultationFee,
      upiId
    } = req.body;

    const facilityRole = role || (type === 'clinic' ? 'clinic' : type === 'medical' ? 'medical' : 'hospital');
    if (!['hospital', 'clinic', 'medical'].includes(facilityRole)) {
      return res.status(400).json({ error: 'Facility role must be hospital, clinic, or medical.' });
    }
    if (!name || !email || !phone) {
      return res.status(400).json({ error: 'name, email, and phone are required.' });
    }

    const normEmail = String(email).trim().toLowerCase();
    const trimmedPhone = String(phone).trim();
    const existing = await User.findOne({
      where: {
        [Op.or]: [
          Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('email')), normEmail),
          { phone: trimmedPhone }
        ]
      }
    });
    if (existing) {
      return res.status(400).json({ error: 'A user with this email or phone already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password || 'Admin@1234', 10);
    const rand = Math.floor(100 + Math.random() * 900);
    const hId = facilityRole === 'hospital' ? hospitalId || `HOSP-${rand}` : null;
    const cId = facilityRole === 'clinic' ? clinicId || `CLINIC-${rand}` : null;
    const mId = facilityRole === 'medical' ? medicalCenterId || `MED-${rand}` : null;

    const facility = await User.create({
      name: String(name).trim(),
      email: normEmail,
      phone: trimmedPhone,
      password: hashedPassword,
      role: facilityRole,
      ownerName: ownerName || null,
      hospitalId: hId,
      hospitalName: facilityRole === 'hospital' ? String(name).trim() : null,
      clinicId: cId,
      medicalCenterId: mId,
      medicalName: facilityRole === 'medical' ? String(name).trim() : null,
      address: address || null,
      isEmailVerified: true,
      isPhoneVerified: true,
      isVerified: req.body.isVerified !== undefined ? Boolean(req.body.isVerified) : true,
      accountStatus: req.body.accountStatus || 'active'
    });

    if (facilityRole === 'clinic' && cId) {
      await ClinicSetting.findOrCreate({
        where: { clinicId: cId },
        defaults: {
          clinicId: cId,
          clinicName: String(name).trim(),
          consultationFee: Number(consultationFee) || 500,
          upiId: upiId || `${cId.toLowerCase()}@upi`
        }
      });
    }

    await logAdminAction(
      req,
      'MASTER_ADMIN_FACILITY_ONBOARDED',
      'Facility',
      facility.id,
      hId || cId || mId
    );

    res.status(201).json({ message: 'Facility onboarded successfully.', facility: sanitizeUser(facility) });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

/**
 * PUT /api/master-admin/facilities/:id/verify
 */
exports.verifyFacility = async (req, res) => {
  try {
    const facility = await User.findByPk(req.params.id);
    if (!facility || !['hospital', 'clinic', 'medical'].includes(facility.role)) {
      return res.status(404).json({ error: 'Facility not found.' });
    }

    const { isVerified, accountStatus } = req.body;
    facility.isVerified = isVerified !== undefined ? Boolean(isVerified) : true;
    facility.isEmailVerified = true;
    facility.accountStatus = accountStatus || (facility.isVerified ? 'active' : 'suspended');
    await facility.save();

    await logAdminAction(
      req,
      facility.isVerified ? 'MASTER_ADMIN_FACILITY_VERIFIED' : 'MASTER_ADMIN_FACILITY_REVOKED',
      'Facility',
      facility.id,
      facility.hospitalId || facility.clinicId || facility.medicalCenterId
    );

    res.json({ message: 'Facility verification updated.', facility: sanitizeUser(facility) });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

/**
 * GET / POST / PUT / DELETE /api/master-admin/departments
 */
exports.getDepartments = async (req, res) => {
  try {
    const where = {};
    if (req.query.hospitalId) where.hospitalId = String(req.query.hospitalId);
    const departments = await Department.findAll({ where, order: [['createdAt', 'DESC']] });
    res.json({ departments, total: departments.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createDepartment = async (req, res) => {
  try {
    const name = (req.body.name || req.body.departmentName || '').trim();
    if (!name) return res.status(400).json({ error: 'Department name is required.' });
    const headDoctor = (req.body.headDoctor || req.body.head || 'TBD').trim();
    const capacity = parseInt(req.body.capacity ?? 20, 10) || 20;
    const hospitalId = req.body.hospitalId ? String(req.body.hospitalId) : null;

    const dept = await Department.create({ name, headDoctor, capacity, hospitalId });
    await logAdminAction(req, 'MASTER_ADMIN_DEPARTMENT_CREATED', 'Department', dept.id, hospitalId);
    res.status(201).json({ message: 'Department created.', department: dept });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.updateDepartment = async (req, res) => {
  try {
    const dept = await Department.findByPk(req.params.id);
    if (!dept) return res.status(404).json({ error: 'Department not found.' });

    await dept.update({
      name: req.body.name !== undefined ? String(req.body.name).trim() : dept.name,
      headDoctor: req.body.headDoctor !== undefined ? String(req.body.headDoctor).trim() : dept.headDoctor,
      capacity: req.body.capacity !== undefined ? Number(req.body.capacity) : dept.capacity,
      hospitalId: req.body.hospitalId !== undefined ? req.body.hospitalId : dept.hospitalId
    });

    await logAdminAction(req, 'MASTER_ADMIN_DEPARTMENT_UPDATED', 'Department', dept.id, dept.hospitalId);
    res.json({ message: 'Department updated.', department: dept });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deleteDepartment = async (req, res) => {
  try {
    const dept = await Department.findByPk(req.params.id);
    if (!dept) return res.status(404).json({ error: 'Department not found.' });
    const id = dept.id;
    const hId = dept.hospitalId;
    await dept.destroy();
    await logAdminAction(req, 'MASTER_ADMIN_DEPARTMENT_DELETED', 'Department', id, hId);
    res.json({ message: 'Department deleted.', id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * GET / POST / PUT /api/master-admin/doctors
 */
exports.getDoctors = async (req, res) => {
  try {
    const [doctors, schedules, appointments, links] = await Promise.all([
      User.findAll({
        where: { role: 'doctor' },
        attributes: { exclude: SENSITIVE_FIELDS },
        order: [['createdAt', 'DESC']]
      }),
      Schedule.findAll(),
      Appointment.findAll({ attributes: ['id', 'doctorId', 'status'] }),
      PatientDoctorLink.findAll({ attributes: ['id', 'doctorId', 'doctorUserId'] })
    ]);

    const schedMap = new Map(schedules.map((s) => [s.doctorId, s]));

    const enriched = doctors.map((d) => {
      const code = d.doctorId || String(d.id);
      const apptCount = appointments.filter(
        (a) => a.doctorId === code || a.doctorId === String(d.id)
      ).length;
      const patientCount = links.filter(
        (l) => l.doctorId === code || l.doctorUserId === d.id
      ).length;

      return {
        ...sanitizeUser(d),
        schedule: schedMap.get(code) || null,
        appointmentCount: apptCount,
        linkedPatientCount: patientCount
      };
    });

    res.json({ doctors: enriched, total: enriched.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createDoctor = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      specialty,
      department,
      hospitalId,
      hospitalName,
      clinicId,
      age,
      gender,
      address
    } = req.body;

    if (!name || !email || !phone) {
      return res.status(400).json({ error: 'name, email, and phone are required.' });
    }

    const normEmail = String(email).trim().toLowerCase();
    const trimmedPhone = String(phone).trim();
    const dup = await User.findOne({
      where: {
        [Op.or]: [
          Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('email')), normEmail),
          { phone: trimmedPhone }
        ]
      }
    });
    if (dup) {
      return res.status(400).json({ error: 'Doctor with this email or phone already exists.' });
    }

    const rand = Math.floor(1000 + Math.random() * 9000);
    const doctorId = req.body.doctorId || `DR-MV-${rand}`;
    const hashedPassword = await bcrypt.hash(password || 'Admin@1234', 10);

    const doctor = await User.create({
      name: String(name).trim(),
      email: normEmail,
      phone: trimmedPhone,
      password: hashedPassword,
      role: 'doctor',
      doctorId,
      specialty: specialty || department || 'General Medicine',
      hospitalId: hospitalId || null,
      hospitalName: hospitalName || null,
      clinicId: clinicId || null,
      age: age ? String(age) : null,
      gender: gender || null,
      address: address || null,
      isVerified: req.body.isVerified !== undefined ? Boolean(req.body.isVerified) : true,
      isEmailVerified: true,
      isPhoneVerified: true,
      accountStatus: req.body.accountStatus || 'active'
    });

    await logAdminAction(req, 'MASTER_ADMIN_DOCTOR_ONBOARDED', 'Doctor', doctor.id, doctor.hospitalId);
    res.status(201).json({ message: 'Doctor onboarded successfully.', doctor: sanitizeUser(doctor) });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.verifyDoctor = async (req, res) => {
  try {
    const doctor = await User.findOne({
      where: {
        role: 'doctor',
        [Op.or]: [
          ...(/^\d+$/.test(String(req.params.id)) ? [{ id: Number(req.params.id) }] : []),
          { doctorId: String(req.params.id) }
        ]
      }
    });

    if (!doctor) return res.status(404).json({ error: 'Doctor not found.' });

    const { isVerified, accountStatus, hospitalId, hospitalName, clinicId, specialty } = req.body;
    if (isVerified !== undefined) doctor.isVerified = Boolean(isVerified);
    else doctor.isVerified = true;
    doctor.isEmailVerified = true;
    if (accountStatus !== undefined) doctor.accountStatus = String(accountStatus).toLowerCase();
    else if (doctor.isVerified) doctor.accountStatus = 'active';
    if (hospitalId !== undefined) doctor.hospitalId = hospitalId;
    if (hospitalName !== undefined) doctor.hospitalName = hospitalName;
    if (clinicId !== undefined) doctor.clinicId = clinicId;
    if (specialty !== undefined) doctor.specialty = specialty;

    await doctor.save();
    await logAdminAction(
      req,
      doctor.isVerified ? 'MASTER_ADMIN_DOCTOR_VERIFIED' : 'MASTER_ADMIN_DOCTOR_UPDATED',
      'Doctor',
      doctor.id,
      doctor.hospitalId
    );

    res.json({ message: 'Doctor verification and assignment updated.', doctor: sanitizeUser(doctor) });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

/**
 * GET / PUT /api/master-admin/appointments
 */
exports.getAppointments = async (req, res) => {
  try {
    const { status, doctorId, hospitalId, clinicId, date, search } = req.query;
    const where = {};
    if (status && status !== 'all') where.status = String(status).toLowerCase();
    if (doctorId) where.doctorId = String(doctorId);
    if (hospitalId) where.hospitalId = String(hospitalId);
    if (clinicId) where.clinicId = String(clinicId);
    if (date) where.date = String(date);

    if (search && String(search).trim()) {
      const q = `%${String(search).trim()}%`;
      where[Op.or] = [
        { patientName: { [Op.like]: q } },
        { patientEmail: { [Op.like]: q } },
        { doctorName: { [Op.like]: q } },
        { doctorId: { [Op.like]: q } }
      ];
    }

    const raw = await Appointment.findAll({
      where,
      order: [['date', 'DESC'], ['startTime', 'ASC']]
    });
    const appointments = await formatAppointments(raw);
    res.json({ appointments, total: appointments.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateAppointment = async (req, res) => {
  try {
    const appt = await Appointment.findByPk(req.params.id);
    if (!appt) return res.status(404).json({ error: 'Appointment not found.' });

    const { status, notes, date, startTime, endTime } = req.body;
    if (status !== undefined) appt.status = String(status).toLowerCase();
    if (notes !== undefined) appt.notes = notes;
    if (date !== undefined) appt.date = date;
    if (startTime !== undefined) appt.startTime = startTime;
    if (endTime !== undefined) appt.endTime = endTime;
    await appt.save();

    const formatted = await formatSingleAppointment(appt);
    const io = req.app && req.app.get('io');
    if (io) {
      io.emit('appointment:updated', formatted);
      if (appt.doctorId) io.to(`doctor-${appt.doctorId}`).emit('appointment:updated', formatted);
      if (appt.patientId) io.to(`user-${appt.patientId}`).emit('appointment:updated', formatted);
    }

    await logAdminAction(req, 'MASTER_ADMIN_APPOINTMENT_UPDATED', 'Appointment', appt.id, appt.hospitalId || appt.clinicId);
    res.json({ message: 'Appointment updated.', appointment: formatted });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

/**
 * GET / PUT /api/master-admin/orders
 */
exports.getOrders = async (req, res) => {
  try {
    const { status, medicalCenterId, search } = req.query;
    const where = {};
    if (status && status !== 'all') where.status = String(status);
    if (medicalCenterId) where.medicalCenterId = String(medicalCenterId);
    if (search && String(search).trim()) {
      const q = `%${String(search).trim()}%`;
      where[Op.or] = [
        { orderNumber: { [Op.like]: q } },
        { patientName: { [Op.like]: q } },
        { patientEmail: { [Op.like]: q } },
        { medicalName: { [Op.like]: q } }
      ];
    }

    const orders = await MedicineOrder.findAll({
      where,
      order: [['createdAt', 'DESC']]
    });
    res.json({ orders, total: orders.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const order = await MedicineOrder.findByPk(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found.' });

    const { status, paymentStatus, notes } = req.body;
    if (status !== undefined) order.status = status;
    if (paymentStatus !== undefined) order.paymentStatus = paymentStatus;
    if (notes !== undefined) order.notes = notes;
    await order.save();

    const io = req.app && req.app.get('io');
    if (io) {
      io.emit('medicine-order:updated', order);
      if (order.patientId) io.to(`user-${order.patientId}`).emit('medicine-order:updated', order);
    }

    await logAdminAction(req, 'MASTER_ADMIN_ORDER_STATUS_UPDATED', 'MedicineOrder', order.id, order.medicalCenterId);
    res.json({ message: 'Medicine order updated.', order });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

/**
 * GET /api/master-admin/audit-logs
 */
exports.getAuditLogs = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 50));
    const offset = (page - 1) * limit;

    const where = {};
    if (req.query.action) where.action = { [Op.like]: `%${String(req.query.action).trim()}%` };
    if (req.query.entityType) where.entityType = String(req.query.entityType).trim();
    if (req.query.userId) where.userId = Number(req.query.userId);
    if (req.query.hospitalId) where.hospitalId = String(req.query.hospitalId);

    const { count, rows } = await AuditLog.findAndCountAll({
      where,
      order: [['createdAt', 'DESC'], ['id', 'DESC']],
      limit,
      offset
    });

    res.json({
      logs: rows,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit) || 1
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * GET / PUT /api/master-admin/config
 */
exports.getConfig = async (req, res) => {
  try {
    const settings = await PlatformSetting.findAll({ order: [['category', 'ASC'], ['key', 'ASC']] });
    const configMap = {};
    for (const s of settings) {
      configMap[s.key] = s.value;
    }
    res.json({ settings, config: configMap });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateConfig = async (req, res) => {
  try {
    const updatedBy = (req.user && (req.user.email || String(req.user.id))) || 'master_admin';
    const entries = [];

    if (Array.isArray(req.body.settings)) {
      for (const item of req.body.settings) {
        if (item && item.key) {
          entries.push({
            key: String(item.key).trim(),
            value: item.value !== undefined ? item.value : null,
            category: item.category || 'config'
          });
        }
      }
    } else if (req.body.key !== undefined) {
      entries.push({
        key: String(req.body.key).trim(),
        value: req.body.value !== undefined ? req.body.value : null,
        category: req.body.category || 'config'
      });
    } else if (req.body && typeof req.body === 'object') {
      const source = req.body.config && typeof req.body.config === 'object' ? req.body.config : req.body;
      const defaultCategory = req.body.category || 'config';
      for (const [k, v] of Object.entries(source)) {
        if (k === 'category') continue;
        entries.push({ key: k, value: v, category: defaultCategory });
      }
    }

    if (entries.length === 0) {
      return res.status(400).json({ error: 'No configuration entries provided.' });
    }

    const saved = [];
    for (const entry of entries) {
      const existing = await PlatformSetting.findOne({ where: { key: entry.key } });
      if (existing) {
        await existing.update({
          value: entry.value,
          category: entry.category || existing.category,
          updatedBy
        });
        saved.push(existing);
      } else {
        const created = await PlatformSetting.create({
          key: entry.key,
          value: entry.value,
          category: entry.category || 'config',
          updatedBy
        });
        saved.push(created);
      }
    }

    await logAdminAction(req, 'MASTER_ADMIN_CONFIG_UPDATED', 'PlatformSetting', saved.map((s) => s.key).join(','));

    const allSettings = await PlatformSetting.findAll({ order: [['category', 'ASC'], ['key', 'ASC']] });
    const configMap = {};
    for (const s of allSettings) configMap[s.key] = s.value;

    const io = req.app && req.app.get('io');
    if (io) {
      io.emit('platform:config-updated', configMap);
    }

    res.json({ message: 'Platform configuration updated.', settings: allSettings, config: configMap });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

/**
 * GET /api/master-admin/health
 */
exports.getSystemHealth = async (req, res) => {
  try {
    let dbConnected = false;
    try {
      await sequelize.authenticate();
      dbConnected = true;
    } catch (e) {
      dbConnected = false;
    }

    const [
      users,
      appointments,
      patientDoctorLinks,
      chatMessages,
      consultations,
      healthRecords,
      medicineOrders,
      departments,
      invoices,
      clinicSettings,
      auditLogs,
      platformSettings,
      queues,
      schedules
    ] = await Promise.all([
      User.count(),
      Appointment.count(),
      PatientDoctorLink.count(),
      ChatMessage.count(),
      DoctorConsultationLog.count(),
      PatientHealthRecord.count(),
      MedicineOrder.count(),
      Department.count(),
      Invoice.count(),
      ClinicSetting.count(),
      AuditLog.count(),
      PlatformSetting.count(),
      Queue.count(),
      Schedule.count()
    ]);

    const getSocketMetrics = req.app && req.app.get('getSocketMetrics');
    const sockets = typeof getSocketMetrics === 'function' ? getSocketMetrics() : {
      activeConnections: 0,
      totalRooms: 0,
      rooms: []
    };

    const mem = process.memoryUsage();
    const uptimeSeconds = Math.floor(process.uptime());

    res.json({
      status: dbConnected ? 'OK' : 'DEGRADED',
      timestamp: new Date().toISOString(),
      nodeVersion: process.version,
      uptimeSeconds,
      memory: {
        rssMb: Number((mem.rss / 1024 / 1024).toFixed(2)),
        heapUsedMb: Number((mem.heapUsed / 1024 / 1024).toFixed(2)),
        heapTotalMb: Number((mem.heapTotal / 1024 / 1024).toFixed(2))
      },
      database: {
        connected: dbConnected,
        dialect: 'sqlite',
        tables: {
          users,
          appointments,
          patientDoctorLinks,
          chatMessages,
          consultations,
          healthRecords,
          medicineOrders,
          departments,
          invoices,
          clinicSettings,
          auditLogs,
          platformSettings,
          queues,
          schedules
        }
      },
      sockets
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
