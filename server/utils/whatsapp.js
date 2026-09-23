exports.sendWhatsAppMessage = async (to, messageTemplate, variables = []) => {
  const apikey = process.env.CALLMEBOT_API_KEY;
  
  let formattedNumber = to.replace(/[^0-9]/g, '');

  if (!apikey) {
    console.warn("⚠️ CallMeBot API key missing in .env! Mocking message send.");
    return { success: true, mocked: true };
  }

  try {
    let text = `*${messageTemplate}*\n`;
    if (variables.length > 0) {
      text += variables.join('\n');
    }
    
    const encodedText = encodeURIComponent(text);
    const url = `https://api.callmebot.com/whatsapp.php?phone=${formattedNumber}&text=${encodedText}&apikey=${apikey}`;

    const response = await fetch(url);
    const resultText = await response.text();

    if (!response.ok || resultText.toLowerCase().includes('error')) {
      console.error("[CallMeBot Error]", resultText);
      throw new Error(resultText.replace(/(<([^>]+)>)/gi, "").trim() || "CallMeBot API Error");
    }
    
    return { success: true, data: resultText };
  } catch (err) {
    console.error("WhatsApp API Error:", err.message);
    throw err;
  }
};

exports.sendCustomWhatsAppMessage = async (to, text) => {
  const apikey = process.env.CALLMEBOT_API_KEY;

  let formattedNumber = to.replace(/[^0-9]/g, '');

  if (!apikey) {
    console.warn("⚠️ CallMeBot API key missing in .env! Mocking message send.");
    return { success: true, mocked: true };
  }

  try {
    const encodedText = encodeURIComponent(text);
    const url = `https://api.callmebot.com/whatsapp.php?phone=${formattedNumber}&text=${encodedText}&apikey=${apikey}`;

    const response = await fetch(url);
    const resultText = await response.text();

    if (!response.ok || resultText.toLowerCase().includes('error')) {
      console.error("[CallMeBot Error]", resultText);
      throw new Error(resultText.replace(/(<([^>]+)>)/gi, "").trim() || "CallMeBot API Error");
    }
    
    return { success: true, data: resultText };
  } catch (err) {
    console.error("WhatsApp API Error:", err.message);
    throw err;
  }
};
