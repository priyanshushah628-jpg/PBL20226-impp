const nodemailer = require('nodemailer');
const path = require('path');

const sendEmail = async ({ to, subject, text, replyTo }) => {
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

    const isOtpEmail = /\botp\b/i.test(subject || '') || /\botp\b/i.test(text || '');
    const otpCode = isOtpEmail ? (text || '').match(/\b(\d{6})\b/)?.[1] : null;
    const formattedBody = String(text || '').replace(/\n/g, '<br />');

    await transporter.sendMail({
      from: `"MediVerse Ai" <${user}>`,
      to,
      ...(replyTo ? { replyTo } : {}),
      subject,
      text,
      html: otpCode
        ? `
        <div style="font-family:'Plus Jakarta Sans',Arial,sans-serif;max-width:520px;margin:0 auto;padding:32px;background:#FCFBF8;border:1px solid #DFD9CE;border-radius:14px;color:#181C1A;">
          <p style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#9A6B42;margin:0 0 8px;">MediVerse Ai</p>
          <h2 style="margin:0 0 12px;font-size:22px;font-weight:600;color:#181C1A;">${subject}</h2>
          <p style="color:#575B56;font-size:14px;line-height:1.6;margin:0 0 20px;">${formattedBody}</p>
          <div style="background:#F6F3EC;border:1px solid #DFD9CE;border-left:4px solid #2F5D50;padding:16px;margin:20px 0;border-radius:8px;">
            <p style="font-size:28px;font-weight:bold;color:#181C1A;text-align:center;letter-spacing:8px;margin:0;font-family:monospace;">
              ${otpCode}
            </p>
          </div>
          <p style="color:#8A8D86;font-size:12px;text-align:center;margin:0;">This OTP expires in 10 minutes. Do not share it with anyone.</p>
        </div>
      `
        : `
        <div style="font-family:'Plus Jakarta Sans',Arial,sans-serif;max-width:540px;margin:0 auto;padding:32px;background:#FCFBF8;border:1px solid #DFD9CE;border-radius:14px;color:#181C1A;">
          <p style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#9A6B42;margin:0 0 8px;">MediVerse Ai · Support Desk</p>
          <h2 style="margin:0 0 16px;font-size:22px;font-weight:600;color:#181C1A;">${subject}</h2>
          <div style="background:#F6F3EC;border:1px solid #DFD9CE;border-left:4px solid #2F5D50;padding:18px;border-radius:8px;color:#181C1A;font-size:14px;line-height:1.65;">
            ${formattedBody}
          </div>
          <p style="color:#8A8D86;font-size:12px;margin:20px 0 0;">Sent via MediVerse Ai Unified Healthcare Platform.</p>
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

