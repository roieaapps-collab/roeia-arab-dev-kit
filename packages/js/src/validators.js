// Roeia Arab Dev Kit — validators (phones, IBAN, Saudi VAT/CR/ID, Egyptian national ID).
import { ARAB_COUNTRIES, IBAN_LENGTHS, EGYPT_GOVERNORATES } from './data.js';

/**
 * Convert Arabic-Indic (٠-٩) and Persian (۰-۹) digits to western digits.
 * Shared internal helper; also exported as `toEnglishDigits` from formatters.
 */
export function normalizeDigits(value) {
  return String(value ?? '')
    .replace(/[٠-٩]/g, (ch) => String(ch.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (ch) => String(ch.charCodeAt(0) - 0x06f0));
}

/** Strip spaces, dashes and parentheses from a phone input. */
function cleanPhone(value) {
  return normalizeDigits(value).replace(/[\s\-()]/g, '');
}

function digitsOnly(str) {
  return /^[0-9]+$/.test(str);
}

function nsnMatches(country, nsn) {
  return (
    country.lengths.includes(nsn.length) &&
    country.prefixes.some((prefix) => nsn.startsWith(prefix))
  );
}

/**
 * Validate a Saudi mobile number.
 * Accepts 05xxxxxxxx, 5xxxxxxxx, 9665…, +9665… and 009665… (Arabic digits too).
 */
export function isSaudiPhone(value) {
  const cleaned = cleanPhone(value);
  let nsn = null;
  if (cleaned.startsWith('+')) {
    const rest = cleaned.slice(1);
    if (!rest.startsWith('966')) return false;
    nsn = rest.slice(3);
  } else if (cleaned.startsWith('00966')) {
    nsn = cleaned.slice(5);
  } else if (cleaned.startsWith('966') && cleaned.length === 12) {
    nsn = cleaned.slice(3);
  } else if (cleaned.startsWith('0')) {
    nsn = cleaned.slice(1);
  } else {
    nsn = cleaned;
  }
  return digitsOnly(nsn) && nsn.length === 9 && nsn.startsWith('5');
}

/**
 * Validate an Egyptian mobile number.
 * Accepts 010/011/012/015 numbers in local, +20 and 0020 forms.
 */
export function isEgyptPhone(value) {
  const cleaned = cleanPhone(value);
  let nsn = null;
  if (cleaned.startsWith('+')) {
    const rest = cleaned.slice(1);
    if (!rest.startsWith('20')) return false;
    nsn = rest.slice(2);
  } else if (cleaned.startsWith('0020')) {
    nsn = cleaned.slice(4);
  } else if (cleaned.startsWith('20') && cleaned.length === 12) {
    nsn = cleaned.slice(2);
  } else if (cleaned.startsWith('0')) {
    nsn = cleaned.slice(1);
  } else {
    nsn = cleaned;
  }
  return (
    digitsOnly(nsn) &&
    nsn.length === 10 &&
    ['10', '11', '12', '15'].some((prefix) => nsn.startsWith(prefix))
  );
}

const INVALID_PHONE = { valid: false, country: null, e164: null, local: null };

function phoneResult(country, nsn) {
  return {
    valid: true,
    country: country.code,
    e164: '+' + country.dial + nsn,
    local: (country.trunk ? '0' : '') + nsn,
  };
}

/**
 * Validate a mobile number from any supported Arab country.
 * International form (+/00): longest dial-code match, then length + prefix check.
 * Local form: a leading 0 is stripped, then countries are tried in data order.
 * @returns {{valid: boolean, country: string|null, e164: string|null, local: string|null}}
 */
export function validateArabPhone(value) {
  const cleaned = cleanPhone(value);
  if (cleaned === '') return { ...INVALID_PHONE };

  let intlDigits = null;
  if (cleaned.startsWith('+')) intlDigits = cleaned.slice(1);
  else if (cleaned.startsWith('00')) intlDigits = cleaned.slice(2);

  if (intlDigits !== null) {
    if (!digitsOnly(intlDigits)) return { ...INVALID_PHONE };
    const byDialLength = [...ARAB_COUNTRIES].sort((a, b) => b.dial.length - a.dial.length);
    const country = byDialLength.find((c) => intlDigits.startsWith(c.dial));
    if (!country) return { ...INVALID_PHONE };
    const nsn = intlDigits.slice(country.dial.length);
    return nsnMatches(country, nsn) ? phoneResult(country, nsn) : { ...INVALID_PHONE };
  }

  if (!digitsOnly(cleaned)) return { ...INVALID_PHONE };
  const nsn = cleaned.startsWith('0') ? cleaned.slice(1) : cleaned;
  const country = ARAB_COUNTRIES.find((c) => nsnMatches(c, nsn));
  return country ? phoneResult(country, nsn) : { ...INVALID_PHONE };
}

/**
 * Validate an Arab IBAN (mod-97 + registry length).
 * `country` is the two-letter code when it exists in the Arab length table,
 * even if the IBAN itself is invalid; otherwise null.
 * @returns {{valid: boolean, country: string|null}}
 */
export function validateIBAN(value) {
  const cleaned = normalizeDigits(value).replace(/\s/g, '').toUpperCase();
  const code = cleaned.slice(0, 2);
  const country = Object.prototype.hasOwnProperty.call(IBAN_LENGTHS, code) ? code : null;
  if (country === null) return { valid: false, country: null };
  if (cleaned.length !== IBAN_LENGTHS[country]) return { valid: false, country };
  if (!/^[A-Z]{2}[0-9]{2}[A-Z0-9]+$/.test(cleaned)) return { valid: false, country };

  const rearranged = cleaned.slice(4) + cleaned.slice(0, 4);
  let remainder = 0;
  for (const ch of rearranged) {
    const digits = ch >= 'A' && ch <= 'Z' ? String(ch.charCodeAt(0) - 55) : ch;
    for (const d of digits) remainder = (remainder * 10 + (d.charCodeAt(0) - 48)) % 97;
  }
  return { valid: remainder === 1, country };
}

/** Validate a Saudi IBAN specifically. */
export function isSaudiIBAN(value) {
  const result = validateIBAN(value);
  return result.valid && result.country === 'SA';
}

/** Saudi VAT number: 15 digits, starting and ending with 3. */
export function isSaudiVAT(value) {
  const digits = normalizeDigits(value).replace(/[\s-]/g, '');
  return /^[0-9]{15}$/.test(digits) && digits.startsWith('3') && digits.endsWith('3');
}

/** Saudi commercial registration number: exactly 10 digits. */
export function isSaudiCR(value) {
  const digits = normalizeDigits(value).replace(/[\s-]/g, '');
  return /^[0-9]{10}$/.test(digits);
}

function luhnPasses(digits) {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = digits.charCodeAt(digits.length - 1 - i) - 48;
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

/**
 * Parse a Saudi national ID / Iqama number.
 * 10 digits, first digit 1 = citizen, 2 = resident, Luhn check digit.
 * @returns {{valid: boolean, type: 'citizen'|'resident'|null}}
 */
export function parseSaudiID(value) {
  const digits = normalizeDigits(value).replace(/[\s-]/g, '');
  if (!/^[0-9]{10}$/.test(digits)) return { valid: false, type: null };
  const type = digits[0] === '1' ? 'citizen' : digits[0] === '2' ? 'resident' : null;
  if (type === null || !luhnPasses(digits)) return { valid: false, type: null };
  return { valid: true, type };
}

const INVALID_EGYPT_ID = {
  valid: false, birthDate: null, gender: null, governorate: null, governorateCode: null,
};

function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function isRealDate(year, month, day) {
  if (month < 1 || month > 12 || day < 1) return false;
  const daysInMonth = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day <= daysInMonth[month - 1];
}

/**
 * Parse an Egyptian national ID number.
 * Validates structure, century digit, real birth date and governorate code.
 * Note: the official check-digit algorithm is not public, so it is not verified.
 * @returns {{valid: boolean, birthDate: string|null, gender: 'male'|'female'|null,
 *            governorate: string|null, governorateCode: string|null}}
 */
export function parseEgyptNationalID(value) {
  const digits = normalizeDigits(value).replace(/[\s-]/g, '');
  if (!/^[0-9]{14}$/.test(digits)) return { ...INVALID_EGYPT_ID };

  const century = digits[0];
  if (century !== '2' && century !== '3') return { ...INVALID_EGYPT_ID };
  const year = (century === '2' ? 1900 : 2000) + Number(digits.slice(1, 3));
  const month = Number(digits.slice(3, 5));
  const day = Number(digits.slice(5, 7));
  if (!isRealDate(year, month, day)) return { ...INVALID_EGYPT_ID };

  const governorateCode = digits.slice(7, 9);
  const governorate = EGYPT_GOVERNORATES[governorateCode];
  if (governorate === undefined) return { ...INVALID_EGYPT_ID };

  const gender = Number(digits[12]) % 2 === 1 ? 'male' : 'female';
  const birthDate =
    String(year).padStart(4, '0') + '-' +
    String(month).padStart(2, '0') + '-' +
    String(day).padStart(2, '0');
  return { valid: true, birthDate, gender, governorate, governorateCode };
}
