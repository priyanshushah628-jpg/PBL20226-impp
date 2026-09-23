const twilio = require('twilio');

const sendSMS = async ({ to, body }) => {
  try {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromPhone = process.env.TWILIO_PHONE_NUMBER;

    if (!accountSid || !authToken || !fromPhone) {
      console.warn(`⚠️  Twilio credentials not configured. Mocking SMS to ${to}: ${body}`);
      return true;
    }

    const client = twilio(accountSid, authToken);

    // Format number to include country code (+91 for India) if it's 10 digits
    let formattedTo = to.toString().trim();
    if (formattedTo.length === 10) {
      formattedTo = '+91' + formattedTo;
    }

    await client.messages.create({
      body,
      from: fromPhone,
      to: formattedTo,
    });

    console.log(`📱 SMS sent to ${formattedTo}`);
    return true;
  } catch (error) {
    console.error('❌ Error sending SMS:', error);
    return false;
  }
};

module.exports = sendSMS;
