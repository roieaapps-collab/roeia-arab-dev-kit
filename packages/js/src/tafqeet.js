// Roeia Arab Dev Kit — Arabic number words (tafqeet) for invoices and cheques.
import { CURRENCIES } from './data.js';

const ONES = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'];
const TENS = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
const HUNDREDS = [
  '', 'مئة', 'مئتان', 'ثلاثمئة', 'أربعمئة', 'خمسمئة', 'ستمئة', 'سبعمئة', 'ثمانمئة', 'تسعمئة',
];

// [singular, dual, plural, accusative]
const SCALES = [
  null, // units
  ['ألف', 'ألفان', 'آلاف', 'ألفاً'],
  ['مليون', 'مليونان', 'ملايين', 'مليوناً'],
  ['مليار', 'ملياران', 'مليارات', 'ملياراً'],
];

function wordsUnder100(n) {
  if (n < 10) return ONES[n];
  if (n === 10) return 'عشرة';
  if (n === 11) return 'أحد عشر';
  if (n === 12) return 'اثنا عشر';
  if (n < 20) return ONES[n - 10] + ' عشر';
  const ten = Math.floor(n / 10);
  const unit = n % 10;
  if (unit === 0) return TENS[ten];
  return ONES[unit] + ' و' + TENS[ten];
}

function wordsUnder1000(n) {
  const hundred = Math.floor(n / 100);
  const rest = n % 100;
  const parts = [];
  if (hundred > 0) parts.push(HUNDREDS[hundred]);
  if (rest > 0) parts.push(wordsUnder100(rest));
  return parts.join(' و');
}

function scaledGroup(group, scaleIndex) {
  const [singular, dual, plural, accusative] = SCALES[scaleIndex];
  if (group === 1) return singular;
  if (group === 2) return dual;
  if (group >= 3 && group <= 10) return wordsUnder1000(group) + ' ' + plural;
  if (group >= 11 && group <= 99) return wordsUnder1000(group) + ' ' + accusative;
  const words = group === 200 ? 'مئتا' : wordsUnder1000(group);
  const rest = group % 100;
  const form = rest >= 11 && rest <= 99 ? accusative : singular;
  return words + ' ' + form;
}

/**
 * Spell an integer in Arabic words: 1234567 →
 * "مليون ومئتان وأربعة وثلاثون ألفاً وخمسمئة وسبعة وستون".
 * Supports 0..999,999,999,999; throws outside that range or for non-integers.
 */
export function numberToArabicWords(value) {
  const n = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (typeof n !== 'number' || !Number.isInteger(n)) {
    throw new TypeError('numberToArabicWords: value must be an integer');
  }
  if (n < 0 || n > 999999999999) {
    throw new RangeError('numberToArabicWords: value must be between 0 and 999999999999');
  }
  if (n === 0) return 'صفر';

  const groups = [];
  let remaining = n;
  for (let scale = 0; scale < 4 && remaining > 0; scale++) {
    const group = remaining % 1000;
    if (group > 0) {
      groups.unshift(scale === 0 ? wordsUnder1000(group) : scaledGroup(group, scale));
    }
    remaining = Math.floor(remaining / 1000);
  }
  return groups.join(' و');
}

function currencyNameForInt(intPart, nameForms) {
  const [singularNom, dual, plural, accusative] = nameForms;
  if (intPart === 1) return singularNom + ' واحد';
  if (intPart === 2) return dual;
  const rest = intPart % 100;
  if (rest >= 3 && rest <= 10) return numberToArabicWords(intPart) + ' ' + plural;
  if (rest >= 11 && rest <= 99) return numberToArabicWords(intPart) + ' ' + accusative;
  return numberToArabicWords(intPart) + ' ' + singularNom;
}

function subunitText(sub, subunitForms) {
  if (sub === 1) return subunitForms.one;
  if (sub === 2) return subunitForms.two;
  if (sub >= 3 && sub <= 10) return numberToArabicWords(sub) + ' ' + subunitForms.plural;
  if (sub >= 11 && sub <= 99) return numberToArabicWords(sub) + ' ' + subunitForms.accusative;
  return numberToArabicWords(sub) + ' ' + subunitForms.singular;
}

/**
 * Spell a money amount in Arabic, cheque style:
 * tafqeet(1234.5, 'SAR') →
 * "فقط ألف ومئتان وأربعة وثلاثون ريالاً سعودياً وخمسون هللة لا غير".
 * The amount is rounded to the currency's subunit precision.
 * Throws for negative amounts and unknown currencies.
 */
export function tafqeet(amount, currency = 'SAR') {
  const code = String(currency ?? 'SAR').toUpperCase();
  const info = CURRENCIES[code];
  if (!info) throw new Error('tafqeet: unknown currency "' + code + '"');

  const value = typeof amount === 'string' && amount.trim() !== '' ? Number(amount) : amount;
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new TypeError('tafqeet: amount must be a finite number');
  }
  if (value < 0) throw new RangeError('tafqeet: amount must not be negative');

  const factor = info.subunitFactor;
  // Normalize binary floating-point noise (e.g. 1.005 * 100 = 100.49999…)
  // so decimal half-up rounding behaves as written.
  const totalMinor = Math.round(Number((value * factor).toFixed(6)));
  const intPart = Math.floor(totalMinor / factor);
  const sub = totalMinor % factor;

  if (intPart === 0 && sub === 0) {
    return 'فقط صفر ' + info.nameForms[0] + ' لا غير';
  }

  const parts = [];
  if (intPart > 0) parts.push(currencyNameForInt(intPart, info.nameForms));
  if (sub > 0) parts.push(subunitText(sub, info.subunitForms));
  return 'فقط ' + parts.join(' و') + ' لا غير';
}
