// Roeia Arab Dev Kit — formatters (digits, phone, IBAN, numbers, currency).
import { ARAB_COUNTRIES, CURRENCIES } from './data.js';
import { normalizeDigits, validateArabPhone } from './validators.js';

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

/** Convert western digits 0-9 to Arabic-Indic digits ٠-٩. */
export function toArabicDigits(value) {
  return String(value ?? '').replace(/[0-9]/g, (ch) => ARABIC_DIGITS[ch.charCodeAt(0) - 48]);
}

/** Convert Arabic-Indic (٠-٩) and Persian (۰-۹) digits to western digits. */
export function toEnglishDigits(value) {
  return normalizeDigits(value);
}

function chunk3WithMerge(digits) {
  const chunks = [];
  for (let i = 0; i < digits.length; i += 3) chunks.push(digits.slice(i, i + 3));
  if (chunks.length > 1 && chunks[chunks.length - 1].length === 1) {
    chunks[chunks.length - 2] += chunks.pop();
  }
  return chunks.join(' ');
}

function groupNsn(nsn) {
  if (nsn.length === 8) return nsn.slice(0, 4) + ' ' + nsn.slice(4);
  return chunk3WithMerge(nsn);
}

function groupLocal(local) {
  if (local.length <= 4) return local;
  return local.slice(0, 4) + ' ' + chunk3WithMerge(local.slice(4));
}

/**
 * Format an Arab phone number.
 * style 'intl' → "+966 512 345 678"; style 'local' → "0512 345 678".
 * Invalid numbers are returned unchanged.
 */
export function formatPhone(value, style = 'intl') {
  const original = String(value ?? '');
  const parsed = validateArabPhone(original);
  if (!parsed.valid) return original;
  if (style === 'local') return groupLocal(parsed.local);
  const country = ARAB_COUNTRIES.find((c) => c.code === parsed.country);
  const nsn = parsed.e164.slice(1 + country.dial.length);
  return '+' + country.dial + ' ' + groupNsn(nsn);
}

/** Format an IBAN in groups of four: "SA03 8000 0000 6080 1016 7519". */
export function formatIBAN(value) {
  const cleaned = normalizeDigits(value).replace(/\s/g, '').toUpperCase();
  const groups = [];
  for (let i = 0; i < cleaned.length; i += 4) groups.push(cleaned.slice(i, i + 4));
  return groups.join(' ');
}

/**
 * Format a number with thousands grouping and fixed decimals.
 * digits: 'western' (1,234.50) or 'arabic' (١٬٢٣٤٫٥٠).
 * Rounds half away from zero.
 */
export function formatNumber(value, options = {}) {
  const { digits = 'western', decimals = 2 } = options ?? {};
  const num = typeof value === 'string' ? Number(value) : value;
  if (typeof num !== 'number' || !Number.isFinite(num)) {
    throw new TypeError('formatNumber: value must be a finite number');
  }
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 100) {
    throw new RangeError('formatNumber: decimals must be an integer between 0 and 100');
  }
  const factor = 10 ** decimals;
  const scaled = Math.round(Math.abs(num) * factor + 1e-9);
  const intPart = Math.floor(scaled / factor);
  const fracPart = scaled % factor;

  let intStr = String(intPart);
  let grouped = '';
  while (intStr.length > 3) {
    grouped = ',' + intStr.slice(-3) + grouped;
    intStr = intStr.slice(0, -3);
  }
  grouped = intStr + grouped;

  let result = (num < 0 ? '-' : '') + grouped;
  if (decimals > 0) result += '.' + String(fracPart).padStart(decimals, '0');

  if (digits === 'arabic') {
    result = toArabicDigits(result).replace(/,/g, '٬').replace(/\./g, '٫');
  }
  return result;
}

/**
 * Format an amount with its currency symbol, e.g. "1,234.50 ر.س".
 * Decimals default to the currency's own decimals (KWD/BHD/OMR/JOD use 3).
 * Throws on an unknown currency code.
 */
export function formatCurrency(amount, currency = 'SAR', options = {}) {
  const code = String(currency ?? 'SAR').toUpperCase();
  const info = CURRENCIES[code];
  if (!info) throw new Error('formatCurrency: unknown currency "' + code + '"');
  const { digits = 'western', decimals = info.decimals } = options ?? {};
  return formatNumber(amount, { digits, decimals }) + ' ' + info.symbol;
}
