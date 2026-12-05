// Roeia Arab Dev Kit — Arabic developer utilities for Saudi & Egyptian apps.
// Validators, formatters, Hijri calendar, tafqeet, ZATCA QR and Arabic text
// helpers. Zero runtime dependencies; runs in Node 18+, browsers, Deno and Bun.

export { ARAB_COUNTRIES, CURRENCIES, EGYPT_GOVERNORATES, HIJRI_MONTHS, IBAN_LENGTHS } from './data.js';

export {
  isSaudiPhone,
  isEgyptPhone,
  validateArabPhone,
  validateIBAN,
  isSaudiIBAN,
  isSaudiVAT,
  isSaudiCR,
  parseSaudiID,
  parseEgyptNationalID,
} from './validators.js';

export {
  toArabicDigits,
  toEnglishDigits,
  formatPhone,
  formatIBAN,
  formatNumber,
  formatCurrency,
} from './formatters.js';

export { gregorianToHijri, hijriToGregorian } from './hijri.js';

export { numberToArabicWords, tafqeet } from './tafqeet.js';

export { zatcaQR, parseZatcaQR } from './zatca.js';

export { normalizeArabic, arabicSlug, relativeTimeArabic } from './text.js';
