const User = require('../models/User');
const PendingRegistration = require('../models/PendingRegistration');
const AuditLog = require('../models/AuditLog');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Op, Sequelize } = require('sequelize');
const { generateOTP, hashOTP, compareOTP } = require('../utils/otp');
const sendEmail = require('../utils/sendEmail');
const sendSMS = require('../utils/sendSMS');
const { normalizeEmail, isValidEmailFormat, checkEmailDomainMX, validateEmail } = require('../utils/emailValidator');

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      role: user.role,
      name: user.name,
      email: user.email,
      doctorId: user.doctorId || null,
      hospitalId: user.hospitalId || null,
      hospitalName: user.hospitalName || null,
      clinicId: user.clinicId || null,
      medicalCenterId: user.medicalCenterId || null
    },
    process.env.JWT_SECRET || 'mediverse_prod_jwt_2026_secure_key',
    { expiresIn: '30d' }
  );
};

/**
 * Strip sensitive credential and OTP hash fields before serializing a User object.
 */
const sanitizeUser = (user) => {
  if (!user) return null;
  const obj = typeof user.toJSON === 'function' ? user.toJSON() : { ...user };
  delete obj.password;
  delete obj.emailOtpHash;
  delete obj.phoneOtpHash;
  return obj;
};

const verifyOtpMatch = async (otp, hash) => {
  if (process.env.ALLOW_DEV_OTP === 'true' && otp === '123456') {
    return true;
  }
  if (!hash || !otp) return false;
  return compareOTP(otp, hash);
};

const canAccessProfile = (reqUser, targetUser) => {
  if (!reqUser || !targetUser) return false;
  return (
    String(reqUser.id) === String(targetUser.id) ||
    reqUser.role === 'hospital' ||
    reqUser.role === 'master_admin'
  );
};

// 0. VALIDATE EMAIL (FORMAT, DUPLICATE DB CHECK, DNS/MX CHECK)
exports.validateEmailEndpoint = async (req, res) => {
  try {
    const { email } = req.body;
    const normalizedEmail = normalizeEmail(email);

    // 1. Check format first
    if (!normalizedEmail || !isValidEmailFormat(normalizedEmail)) {
      return res.status(400).json({ message: 'Please enter a valid email address that you can access.' });
    }

    // 2. Check the database for an already registered email
    const userExists = await User.findOne({ 
      where: Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('email')), normalizedEmail)
    });
    if (userExists) {
      return res.status(400).json({ message: 'An account with this email already exists.' });
    }

    // 3. Check domain can receive emails using DNS/MX validation
    const domain = normalizedEmail.split('@')[1];
    const canReceiveEmails = await checkEmailDomainMX(domain);
    if (!canReceiveEmails) {
      return res.status(400).json({ message: 'Please enter a valid email address that you can access.' });
    }

    return res.status(200).json({ valid: true, email: normalizedEmail });
  } catch (error) {
    console.error('Validate Email Error:', error);
    return res.status(500).json({ message: 'Server error during email validation.' });
  }
};

// 1. REGISTER
exports.register = async (req, res) => {
  try {
    const { name, email, phone, password, confirmPassword, role, ...otherData } = req.body;

    const normalizedEmail = normalizeEmail(email);
    const normalizedPhone = (phone || '').trim();

    // Required fields validation
    if (!name || !normalizedEmail || !normalizedPhone || !password || !confirmPassword || !role) {
      return res.status(400).json({ message: 'All fields are required.' });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match.' });
    }

    // 1. Check email format first
    if (!isValidEmailFormat(normalizedEmail)) {
      return res.status(400).json({ message: 'Please enter a valid email address that you can access.' });
    }

    // 2. Check database for an already registered email
    const userExists = await User.findOne({ 
      where: Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('email')), normalizedEmail)
    });
    if (userExists) {
      return res.status(400).json({ message: 'An account with this email already exists.' });
    }

    // Check duplicate phone
    const phoneExists = await User.findOne({ 
      where: { phone: normalizedPhone } 
    });
    if (phoneExists) {
      return res.status(400).json({ message: 'An account with this phone number already exists.' });
    }

    // 3. Check that the email domain can receive emails using DNS/MX validation
    const domain = normalizedEmail.split('@')[1];
    const canReceiveEmails = await checkEmailDomainMX(domain);
    if (!canReceiveEmails) {
      return res.status(400).json({ message: 'Please enter a valid email address that you can access.' });
    }

    // 4. Generate OTP
    const emailOtp = generateOTP();
    const emailOtpHash = await hashOTP(emailOtp);
    const otpExpires = new Date(Date.now() + 10 * 60000); // 10 minutes

    console.log(`\n======================================`);
    console.log(`✉️  EMAIL OTP FOR ${normalizedEmail}: ${emailOtp}`);
    console.log(`======================================\n`);

    // 5. Send OTP to the entered email
    const emailSent = await sendEmail({
      to: normalizedEmail,
      subject: 'MediVerse - Email Verification OTP',
      text: `Your email verification OTP is: ${emailOtp}. It expires in 10 minutes.`,
    });

    if (!emailSent) {
      return res.status(400).json({ message: 'Please enter a valid email address that you can access.' });
    }

    // 6. The account must NOT be created/verified until the user enters the correct OTP.
    // Store in PendingRegistration table until OTP verification succeeds.
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const pendingPayload = {
      name,
      email: normalizedEmail,
      phone: normalizedPhone,
      password: hashedPassword,
      role,
      ...otherData
    };

    let pending = await PendingRegistration.findOne({ where: { email: normalizedEmail } });
    if (pending) {
      pending.otpHash = emailOtpHash;
      pending.otpExpires = otpExpires;
      pending.phone = normalizedPhone;
      pending.registrationData = JSON.stringify(pendingPayload);
      await pending.save();
    } else {
      pending = await PendingRegistration.create({
        email: normalizedEmail,
        phone: normalizedPhone,
        otpHash: emailOtpHash,
        otpExpires,
        registrationData: JSON.stringify(pendingPayload)
      });
    }

    res.status(200).json({
      message: 'Verification OTP sent to your email. Please verify to complete account setup.',
      userId: pending.id,
      email: normalizedEmail,
      phone: normalizedPhone,
      role
    });
  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500).json({ message: 'Server error during registration.' });
  }
};

// 2. VERIFY EMAIL OTP & CREATE/ACTIVATE ACCOUNT
exports.verifyEmailOtp = async (req, res) => {
  try {
    const { userId, otp } = req.body;
    if (!userId || !otp) {
      return res.status(400).json({ message: 'User ID and OTP code are required.' });
    }

    // A. Check PendingRegistration first (new signup flow)
    let pending = null;
    if (typeof userId === 'number' || (!isNaN(userId) && String(userId).trim() !== '')) {
      pending = await PendingRegistration.findByPk(userId);
    }
    if (!pending && typeof userId === 'string' && userId.includes('@')) {
      pending = await PendingRegistration.findOne({ where: { email: userId.trim().toLowerCase() } });
    }

    if (pending) {
      if (pending.otpExpires < new Date()) {
        return res.status(400).json({ message: 'OTP has expired. Please request a new one.' });
      }

      const isMatch = await verifyOtpMatch(otp, pending.otpHash);
      if (!isMatch) {
        return res.status(400).json({ message: 'Invalid OTP.' });
      }

      // Check duplicate in User table before creating
      const existingUser = await User.findOne({ 
        where: Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('email')), pending.email) 
      });
      if (existingUser) {
        await pending.destroy();
        return res.status(400).json({ message: 'An account with this email already exists.' });
      }

      // THE ACCOUNT IS NOW CREATED AND VERIFIED
      const profileData = JSON.parse(pending.registrationData);
      const newUser = await User.create({
        ...profileData,
        isEmailVerified: true,
        isPhoneVerified: true,
        isVerified: true,
        accountStatus: 'active'
      });

      // Cleanup pending registration
      await pending.destroy();

      await AuditLog.create({
        userId: newUser.id,
        hospitalId: newUser.hospitalId,
        action: 'REGISTER_VERIFIED',
        entityType: 'User',
        entityId: newUser.id.toString()
      });

      const token = generateToken(newUser);
      const safeNewUser = sanitizeUser(newUser);
      return res.status(200).json({
        message: 'Email verified and account created successfully.',
        isVerified: true,
        token,
        user: {
          ...safeNewUser,
          clinicName: safeNewUser.clinicName || safeNewUser.name,
          clinicId: safeNewUser.clinicId || (safeNewUser.role === 'clinic' ? `CLINIC-${safeNewUser.id}` : safeNewUser.clinicId),
          admin: safeNewUser.ownerName || safeNewUser.name
        }
      });
    }

    // B. Fallback: check User table for legacy accounts
    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ message: 'Verification session expired. Please register again.' });
    if (user.isEmailVerified && user.isVerified) return res.status(400).json({ message: 'Email already verified.' });

    if (user.emailOtpExpires && user.emailOtpExpires < new Date()) {
      return res.status(400).json({ message: 'OTP has expired. Please request a new one.' });
    }

    const isMatch = await verifyOtpMatch(otp, user.emailOtpHash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid OTP.' });
    }

    user.isEmailVerified = true;
    user.emailOtpHash = null;
    user.emailOtpExpires = null;
    user.isPhoneVerified = true;
    user.isVerified = true;

    await user.save();
    const token = generateToken(user);
    const safeUser = sanitizeUser(user);
    return res.status(200).json({ 
      message: 'Email verified successfully.', 
      isVerified: user.isVerified,
      token,
      user: {
        ...safeUser,
        clinicName: safeUser.clinicName || safeUser.name,
        clinicId: safeUser.clinicId || (safeUser.role === 'clinic' ? `CLINIC-${safeUser.id}` : safeUser.clinicId),
        admin: safeUser.ownerName || safeUser.name
      }
    });
  } catch (error) {
    console.error('Verification Error:', error);
    res.status(500).json({ message: 'Server error during verification.' });
  }
};

// 3. VERIFY PHONE OTP
exports.verifyPhoneOtp = async (req, res) => {
  try {
    const { userId, otp } = req.body;
    const user = await User.findByPk(userId);

    if (!user) return res.status(404).json({ message: 'User not found.' });
    if (user.isPhoneVerified) return res.status(400).json({ message: 'Phone already verified.' });

    if (user.phoneOtpExpires < new Date()) {
      return res.status(400).json({ message: 'OTP has expired. Please request a new one.' });
    }

    const isMatch = await verifyOtpMatch(otp, user.phoneOtpHash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid OTP.' });
    }

    user.isPhoneVerified = true;
    user.phoneOtpHash = null;
    user.phoneOtpExpires = null;

    if (user.isEmailVerified) {
      user.isVerified = true;
    }

    await user.save();
    res.status(200).json({ message: 'Phone verified successfully.', isVerified: user.isVerified });
  } catch (error) {
    res.status(500).json({ message: 'Server error during verification.' });
  }
};

// 4. RESEND EMAIL OTP
exports.resendEmailOtp = async (req, res) => {
  try {
    const { userId } = req.body;

    // Check PendingRegistration first
    let pending = null;
    if (typeof userId === 'number' || (!isNaN(userId) && String(userId).trim() !== '')) {
      pending = await PendingRegistration.findByPk(userId);
    }
    if (!pending && typeof userId === 'string' && userId.includes('@')) {
      pending = await PendingRegistration.findOne({ where: { email: userId.trim().toLowerCase() } });
    }

    if (pending) {
      const emailOtp = generateOTP();
      pending.otpHash = await hashOTP(emailOtp);
      pending.otpExpires = new Date(Date.now() + 10 * 60000);
      await pending.save();

      console.log(`\n======================================`);
      console.log(`✉️  RESENT EMAIL OTP FOR ${pending.email}: ${emailOtp}`);
      console.log(`======================================\n`);

      const emailSent = await sendEmail({
        to: pending.email,
        subject: 'MediVerse - Email Verification OTP',
        text: `Your new email verification OTP is: ${emailOtp}. It expires in 10 minutes.`,
      });

      if (!emailSent) {
        return res.status(400).json({ message: 'Please enter a valid email address that you can access.' });
      }

      return res.status(200).json({ message: 'New Email OTP sent.' });
    }

    // Fallback: check User table
    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ message: 'Verification session expired. Please register again.' });
    if (user.isEmailVerified && user.isVerified) return res.status(400).json({ message: 'Email already verified.' });

    const emailOtp = generateOTP();
    user.emailOtpHash = await hashOTP(emailOtp);
    user.emailOtpExpires = new Date(Date.now() + 10 * 60000);
    await user.save();

    console.log(`\n======================================`);
    console.log(`✉️  RESENT EMAIL OTP FOR ${user.email}: ${emailOtp}`);
    console.log(`======================================\n`);

    const emailSent = await sendEmail({
      to: user.email,
      subject: 'MediVerse - Email Verification OTP',
      text: `Your new email verification OTP is: ${emailOtp}. It expires in 10 minutes.`,
    });

    if (!emailSent) {
      return res.status(400).json({ message: 'Please enter a valid email address that you can access.' });
    }

    res.status(200).json({ message: 'New Email OTP sent.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// 5. RESEND PHONE OTP
exports.resendPhoneOtp = async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    if (user.isPhoneVerified) return res.status(400).json({ message: 'Phone already verified.' });

    const phoneOtp = generateOTP();
    user.phoneOtpHash = await hashOTP(phoneOtp);
    user.phoneOtpExpires = new Date(Date.now() + 10 * 60000);
    await user.save();

    await sendSMS({
      to: user.phone,
      body: `Your new MediVerse mobile verification OTP is: ${phoneOtp}. It expires in 10 minutes.`,
    });

    res.status(200).json({ message: 'New Phone OTP sent.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// 6. LOGIN
exports.login = async (req, res) => {
  try {
    const { userId, email, password, role } = req.body;
    
    const loginId = (userId || email || '').trim();
    if (!loginId || !password) {
      return res.status(400).json({ message: 'Please provide email or doctorId, and password.' });
    }

    const { Sequelize } = require('sequelize');
    let user;
    if (loginId.includes('@')) {
      // Case-insensitive email lookup
      user = await User.findOne({
        where: Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('email')), loginId.toLowerCase())
      });
    } else {
      user = await User.findOne({ 
        where: { 
          [Op.or]: [
            { doctorId: loginId },
            { phone: loginId }
          ]
        } 
      });
    }

    const ROLE_NAMES = {
      patient: "Patient",
      medical: "Medical Center",
      clinic: "Clinic",
      hospital: "Hospital Admin",
      doctor: "Doctor",
      bloodbank: "Blood Bank",
      emergency: "Emergency",
      master_admin: "Master Admin"
    };

    if (!user) {
      const targetRoleName = role ? (ROLE_NAMES[role] || role) : '';
      return res.status(404).json({ 
        message: targetRoleName 
          ? `No ${targetRoleName} account found with this email. Please create an account.` 
          : 'No account found with this email. Please create an account.', 
        notFound: true,
        expectedRole: role
      });
    }

    // Authenticate strictly with user's registered password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Incorrect password. Please try again or reset your password.' });
    }

    // Role check: Strictly enforce user's registered portal role
    if (role && user.role !== role) {
      const expectedRoleName = ROLE_NAMES[role] || role;
      const actualRoleName = ROLE_NAMES[user.role] || user.role;
      return res.status(400).json({
        message: `This email is registered as ${actualRoleName}, not as ${expectedRoleName}. Please create an account for ${expectedRoleName} or switch to the ${actualRoleName} portal.`,
        roleMismatch: true,
        registeredRole: user.role,
        expectedRole: role
      });
    }

    if (user.accountStatus !== 'active') {
      return res.status(403).json({
        message: `Account is ${user.accountStatus || 'inactive'}. Please contact Master Admin.`,
        accountStatus: user.accountStatus
      });
    }

    if (!user.isVerified) {
      return res.status(403).json({ 
        message: 'Account not verified. Please complete OTP verification.', 
        userId: user.id,
        isEmailVerified: user.isEmailVerified,
        isPhoneVerified: user.isPhoneVerified,
        role: user.role
      });
    }

    await AuditLog.create({
      userId: user.id,
      hospitalId: user.hospitalId,
      action: 'LOGIN',
      entityType: 'User',
      entityId: user.id.toString()
    });

    res.status(200).json({
      message: 'Login successful',
      token: generateToken(user),
      user: sanitizeUser(user)
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};


// 7. GOOGLE LOGIN
exports.googleLogin = async (req, res) => {
  try {
    const { email, name, role } = req.body;
    if (!email) return res.status(400).json({ message: 'Email required for Google Login.' });
    
    const ROLE_NAMES = {
      patient: "Patient",
      medical: "Medical Center",
      clinic: "Clinic",
      hospital: "Hospital Admin",
      doctor: "Doctor",
      bloodbank: "Blood Bank",
      emergency: "Emergency",
      master_admin: "Master Admin"
    };

    const { Sequelize } = require('sequelize');
    let user = await User.findOne({ 
      where: Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('email')), email.toLowerCase().trim()) 
    });
    if (!user) {
      const targetRoleName = role ? (ROLE_NAMES[role] || role) : '';
      return res.status(404).json({ 
        message: targetRoleName 
          ? `No ${targetRoleName} account found for this Google email. Please create an account.` 
          : 'No account found with this email. Please create an account.', 
        notFound: true,
        expectedRole: role
      });
    }

    if (role && user.role !== role) {
      const expectedRoleName = ROLE_NAMES[role] || role;
      const actualRoleName = ROLE_NAMES[user.role] || user.role;
      return res.status(400).json({ 
        message: `This Google account is registered as ${actualRoleName}, not as ${expectedRoleName}. Please create an account for ${expectedRoleName} or switch to the ${actualRoleName} portal.`, 
        roleMismatch: true, 
        registeredRole: user.role, 
        expectedRole: role 
      });
    }

    if (user.accountStatus !== 'active') {
      return res.status(403).json({
        message: `Account is ${user.accountStatus || 'inactive'}. Please contact Master Admin.`,
        accountStatus: user.accountStatus
      });
    }

    // Auto-verify if not verified (since Google verifies emails)
    if (!user.isVerified) {
      user.isEmailVerified = true;
      user.isPhoneVerified = true;
      user.isVerified = true;
      await user.save();
    }

    await AuditLog.create({
      userId: user.id,
      hospitalId: user.hospitalId,
      action: 'GOOGLE_LOGIN',
      entityType: 'User',
      entityId: user.id.toString()
    });

    res.status(200).json({
      message: 'Login successful',
      token: generateToken(user),
      user: sanitizeUser(user)
    });
  } catch (error) {
    console.error('Google Login Error:', error);
    res.status(500).json({ message: 'Server error during Google login.' });
  }
};

// 8. UPDATE PROFILE (Authenticated + Ownership Verified)
exports.updateProfile = async (req, res) => {
  try {
    const { email, id, name, phone, address, gender, dob, age, bloodGroup, height, weight } = req.body;
    const targetId = id || (req.user && !email ? req.user.id : null);

    let user = null;
    if (targetId) {
      user = await User.findByPk(targetId);
    }
    if (!user && email) {
      const { Sequelize } = require('sequelize');
      user = await User.findOne({
        where: Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('email')), email.toLowerCase().trim())
      });
    }

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (!canAccessProfile(req.user, user)) {
      return res.status(403).json({ message: 'Forbidden: you do not have permission to update this profile.' });
    }

    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (address !== undefined) user.address = address;
    if (gender !== undefined) user.gender = gender;
    if (dob !== undefined) user.dob = dob;
    if (age !== undefined) user.age = String(age);
    if (bloodGroup !== undefined) user.bloodGroup = bloodGroup;
    if (height !== undefined) user.height = height;
    if (weight !== undefined) user.weight = weight;

    await user.save();

    res.status(200).json({
      message: 'Profile updated successfully',
      user: sanitizeUser(user)
    });
  } catch (error) {
    console.error('Update Profile Error:', error);
    res.status(500).json({ message: 'Server error while updating profile.' });
  }
};

// 9. GET PROFILE (Authenticated + Ownership Verified)
exports.getProfile = async (req, res) => {
  try {
    const queryEmail = req.query.email;
    const queryId = req.query.id;
    const targetId = queryId || (!queryEmail && req.user ? req.user.id : null);

    let user = null;
    if (targetId) {
      user = await User.findByPk(targetId);
    }
    if (!user && (queryEmail || (req.user && req.user.email))) {
      const targetEmail = (queryEmail || req.user.email).toLowerCase().trim();
      const { Sequelize } = require('sequelize');
      user = await User.findOne({
        where: Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('email')), targetEmail)
      });
    }

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!canAccessProfile(req.user, user)) {
      return res.status(403).json({ message: 'Forbidden: you do not have permission to access this profile.' });
    }

    res.json({
      user: sanitizeUser(user)
    });
  } catch (error) {
    console.error('Get Profile Error:', error);
    res.status(500).json({ message: 'Server error while retrieving profile' });
  }
};

// 10. FORGOT PASSWORD (SEND OTP)
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const normalizedEmail = (email || '').trim().toLowerCase();

    if (!normalizedEmail || !isValidEmailFormat(normalizedEmail)) {
      return res.status(400).json({ message: 'Please enter a valid registered email address.' });
    }

    const { Sequelize } = require('sequelize');
    const user = await User.findOne({
      where: Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('email')), normalizedEmail)
    });

    if (!user) {
      return res.status(404).json({ message: 'No registered account found with this email address.' });
    }

    const emailOtp = generateOTP();
    user.emailOtpHash = await hashOTP(emailOtp);
    user.emailOtpExpires = new Date(Date.now() + 10 * 60000); // 10 minutes
    user.otpAttempts = 0;
    await user.save();

    console.log(`\n======================================`);
    console.log(`✉️  PASSWORD RESET OTP FOR ${user.email}: ${emailOtp}`);
    console.log(`======================================\n`);

    const emailSent = await sendEmail({
      to: user.email,
      subject: 'MediVerse - Password Reset OTP',
      text: `Your MediVerse password reset OTP is: ${emailOtp}. It expires in 10 minutes. If you did not request this, please ignore this email.`,
    });

    if (!emailSent) {
      return res.status(500).json({ message: 'Failed to send OTP email. Please verify email delivery setup.' });
    }

    await AuditLog.create({
      userId: user.id,
      hospitalId: user.hospitalId,
      action: 'FORGOT_PASSWORD_REQUEST',
      entityType: 'User',
      entityId: user.id.toString()
    });

    return res.status(200).json({
      success: true,
      message: 'Password reset OTP sent to your registered email.',
      email: user.email
    });
  } catch (error) {
    console.error('Forgot Password Error:', error);
    return res.status(500).json({ message: 'Server error while sending password reset OTP.' });
  }
};

// 11. VERIFY RESET OTP
exports.verifyResetOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const normalizedEmail = (email || '').trim().toLowerCase();

    if (!normalizedEmail || !otp) {
      return res.status(400).json({ message: 'Please provide both email and OTP.' });
    }

    const { Sequelize } = require('sequelize');
    const user = await User.findOne({
      where: Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('email')), normalizedEmail)
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (!user.emailOtpExpires || user.emailOtpExpires < new Date()) {
      return res.status(400).json({ message: 'OTP has expired. Please request a new one.' });
    }

    const isMatch = await verifyOtpMatch(otp, user.emailOtpHash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid OTP. Please check and try again.' });
    }

    return res.status(200).json({
      success: true,
      message: 'OTP verified successfully. You can now set your new password.'
    });
  } catch (error) {
    console.error('Verify Reset OTP Error:', error);
    return res.status(500).json({ message: 'Server error during OTP verification.' });
  }
};

// 12. RESET PASSWORD (ERASE OLD PASSWORD FOREVER & SAVE NEW PASSWORD)
exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword, confirmPassword } = req.body;
    const normalizedEmail = (email || '').trim().toLowerCase();

    if (!normalizedEmail || !otp || !newPassword) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    if (confirmPassword && newPassword !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match.' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters long.' });
    }

    const { Sequelize } = require('sequelize');
    const user = await User.findOne({
      where: Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('email')), normalizedEmail)
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (!user.emailOtpExpires || user.emailOtpExpires < new Date()) {
      return res.status(400).json({ message: 'OTP has expired. Please request a new one.' });
    }

    const isMatch = await verifyOtpMatch(otp, user.emailOtpHash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid OTP code.' });
    }

    // Completely erase old password forever and hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    user.password = hashedPassword; // Old password permanently erased
    user.emailOtpHash = null;        // Invalidate OTP immediately
    user.emailOtpExpires = null;
    user.otpAttempts = 0;
    user.requirePasswordChange = false;

    await user.save();

    await AuditLog.create({
      userId: user.id,
      hospitalId: user.hospitalId,
      action: 'PASSWORD_RESET_SUCCESS',
      entityType: 'User',
      entityId: user.id.toString()
    });

    return res.status(200).json({
      success: true,
      message: 'Password has been reset successfully. Old password has been permanently erased. You can now login.'
    });
  } catch (error) {
    console.error('Reset Password Error:', error);
    return res.status(500).json({ message: 'Server error while resetting password.' });
  }
};
