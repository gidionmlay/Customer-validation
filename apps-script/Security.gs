/**
 * Security, text normalization, contact classification, and formula-injection protection.
 */

const FORMULA_TRIGGER_CHARS = ['=', '+', '-', '@', '\t', '\r'];
const UUID_V4_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[0-9\s\-()]{7,20}$/;

function isValidUuid(value) {
  return typeof value === 'string' && UUID_V4_REGEX.test(value.trim());
}

function normalizePlainText(value, maxLength) {
  if (typeof value !== 'string') {
    throw new DomainValidationError('Expected plain text value.', 'INVALID_TEXT');
  }
  const cleaned = value.trim();
  if (typeof maxLength === 'number' && cleaned.length > maxLength) {
    throw new DomainValidationError(
      'Text exceeds maximum length of ' + maxLength + ' characters.',
      'TEXT_TOO_LONG',
    );
  }
  return cleaned;
}

/**
 * Neutralize spreadsheet formula injection for participant-entered text and contacts.
 * Prefixes values starting with =, +, -, @, tab, or CR with a leading apostrophe.
 */
function sanitizeForSheets(value) {
  if (typeof value !== 'string' || value.length === 0) {
    return value;
  }
  const trimmedLeading = value.replace(/^ +/, '');
  const firstChar = value.charAt(0);
  const firstNonSpace = trimmedLeading.charAt(0);
  if (
    FORMULA_TRIGGER_CHARS.indexOf(firstChar) !== -1 ||
    (firstNonSpace && FORMULA_TRIGGER_CHARS.indexOf(firstNonSpace) !== -1)
  ) {
    return "'" + value;
  }
  return value;
}

function classifyContact(contact) {
  const trimmed = String(contact || '').trim();
  if (EMAIL_REGEX.test(trimmed)) {
    return 'email';
  }
  const digits = trimmed.replace(/\D/g, '');
  if (PHONE_REGEX.test(trimmed) && digits.length >= 7) {
    return 'phone';
  }
  return 'other';
}

function isValidContact(contact) {
  if (typeof contact !== 'string') return false;
  const trimmed = contact.trim();
  if (!trimmed || trimmed.length > CONFIG.MAX_CONTACT_LENGTH) return false;
  const kind = classifyContact(trimmed);
  return kind === 'email' || kind === 'phone';
}
