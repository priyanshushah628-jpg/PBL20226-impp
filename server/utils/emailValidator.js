const dns = require('dns').promises;

/**
 * Normalizes email: trims whitespace and converts to lowercase.
 */
function normalizeEmail(email) {
  if (typeof email !== 'string') return '';
  return email.trim().toLowerCase();
}

/**
 * Checks if the email matches standard email format.
 */
function isValidEmailFormat(email) {
  if (!email || typeof email !== 'string') return false;
  // RFC 5322 compatible regex
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  if (!emailRegex.test(email)) return false;

  const parts = email.split('@');
  if (parts.length !== 2) return false;
  const [localPart, domain] = parts;
  if (localPart.length === 0 || localPart.length > 64) return false;
  if (domain.length === 0 || domain.length > 255) return false;
  if (!domain.includes('.')) return false;
  if (domain.startsWith('.') || domain.endsWith('.')) return false;

  return true;
}

/**
 * Validates domain using DNS/MX resolution to verify it can receive emails.
 */
async function checkEmailDomainMX(domain) {
  if (!domain || typeof domain !== 'string') return false;
  const cleanDomain = domain.trim().toLowerCase();

  try {
    const mxRecords = await dns.resolveMx(cleanDomain);
    if (!mxRecords || mxRecords.length === 0) {
      return false;
    }
    // Check if at least one MX record has a valid exchange (not empty and not the Null MX record '.')
    const validExchange = mxRecords.some(r => {
      if (!r || !r.exchange) return false;
      const ex = r.exchange.trim();
      return ex.length > 0 && ex !== '.';
    });

    return validExchange;
  } catch (err) {
    // ENOTFOUND (domain does not exist), ENODATA (no MX records), SERVFAIL, etc.
    return false;
  }
}

/**
 * Complete email validation: normalization, format check, and DNS/MX validation.
 */
async function validateEmail(email) {
  const normalized = normalizeEmail(email);

  if (!isValidEmailFormat(normalized)) {
    return {
      isValid: false,
      normalized,
      error: 'Please enter a valid email address that you can access.'
    };
  }

  const domain = normalized.split('@')[1];
  const hasMx = await checkEmailDomainMX(domain);
  if (!hasMx) {
    return {
      isValid: false,
      normalized,
      error: 'Please enter a valid email address that you can access.'
    };
  }

  return {
    isValid: true,
    normalized
  };
}

module.exports = {
  normalizeEmail,
  isValidEmailFormat,
  checkEmailDomainMX,
  validateEmail
};
