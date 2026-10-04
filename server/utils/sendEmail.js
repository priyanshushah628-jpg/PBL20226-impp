const nodemailer = require('nodemailer');
const path = require('path');

const sendEmail = async ({ to, subject, text }) => {
  try {
    if (!process.env.EMAIL_USER) {
      try {
        require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
        require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
      } catch (e) {}
    }

    const user = process.env.EMAIL_USER;
    const pass = process.env.EMAIL_PASS;

    if (!user || !pass) {
      console.warn(`⚠️  Email credentials not configured. Mock email to ${to}: ${text}`);
      return true;
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: `"MediVerse" <${user}>`,
      to,
      subject,
      text,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:500px;margin:0 auto;padding:30px;border:1px solid #e0e0e0;border-radius:10px;">
          <h2 style="color:#2563eb;text-align:center;">🏥 MediVerse</h2>
          <h3 style="color:#1e293b;">${subject}</h3>
          <p style="color:#475569;">${text}</p>
          <div style="background:#f0f9ff;border-left:4px solid #2563eb;padding:15px;margin:20px 0;border-radius:4px;">
            <p style="font-size:28px;font-weight:bold;color:#1e40af;text-align:center;letter-spacing:8px;margin:0;">
              ${text.match(/\d{6}/)?.[0] || ''}
            </p>
          </div>
          <p style="color:#94a3b8;font-size:12px;text-align:center;">This OTP expires in 10 minutes. Do not share it with anyone.</p>
        </div>
      `,
    });

    console.log(`📧 Email sent to ${to} via Gmail SMTP`);
    return true;
  } catch (error) {
    console.error('❌ Error sending email:', error.message);
    return false;
  }
};

module.exports = sendEmail;

