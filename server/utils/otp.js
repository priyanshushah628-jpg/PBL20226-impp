const bcrypt = require('bcryptjs');

/**
 * Generates a random 6-digit OTP
 */
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Hashes an OTP
 */
const hashOTP = async (otp) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(otp, salt);
};

/**
 * Compares plain OTP with hashed OTP
 */
const compareOTP = async (otp, hash) => {
  return await bcrypt.compare(otp, hash);
};

module.exports = {
  generateOTP,
  hashOTP,
  compareOTP
};
