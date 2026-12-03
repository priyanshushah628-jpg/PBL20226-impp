const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const {
  validateEmailEndpoint,
  register,
  verifyEmailOtp,
  verifyPhoneOtp,
  resendEmailOtp,
  resendPhoneOtp,
  login,
  googleLogin,
  updateProfile,
  getProfile,
  forgotPassword,
  verifyResetOtp,
  resetPassword
} = require('../controllers/authController');

router.post('/validate-email', validateEmailEndpoint);
router.post('/register', register);
router.post('/verify-email-otp', verifyEmailOtp);
router.post('/verify-phone-otp', verifyPhoneOtp);
router.post('/resend-email-otp', resendEmailOtp);
router.post('/resend-phone-otp', resendPhoneOtp);
router.post('/login', login);
router.post('/google-login', googleLogin);
router.post('/forgot-password', forgotPassword);
router.post('/verify-reset-otp', verifyResetOtp);
router.post('/reset-password', resetPassword);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.post('/profile', protect, updateProfile);
module.exports = router;


