const express = require('express');
const router = express.Router();
const {
  register,
  verifyEmailOtp,
  verifyPhoneOtp,
  resendEmailOtp,
  resendPhoneOtp,
  login,
  googleLogin
} = require('../controllers/authController');

router.post('/register', register);
router.post('/verify-email-otp', verifyEmailOtp);
router.post('/verify-phone-otp', verifyPhoneOtp);
router.post('/resend-email-otp', resendEmailOtp);
router.post('/resend-phone-otp', resendPhoneOtp);
router.post('/login', login);

router.post('/google-login', googleLogin);
module.exports = router;

