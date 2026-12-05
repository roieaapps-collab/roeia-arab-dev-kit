"use strict";
// Roeia Arab Dev Kit — CommonJS build (bundled from src/).
const __modules = {};
const __cache = {};
function __require(id) {
  if (__cache[id]) return __cache[id].exports;
  const module = { exports: {} };
  __cache[id] = module;
  __modules[id](module, module.exports, __require);
  return module.exports;
}
__modules['vue'] = function (module, exports, __require) {
// Roeia Arab Dev Kit — Vue 3 composables.
//
// Each composable accepts a ref or a plain value and returns computed refs:
//
//   const phone = ref('')
//   const { valid, error, formatted } = useSaudiPhone(phone)
//
// In templates the returned refs unwrap automatically; in script use
// valid.value / error.value. Empty values report valid:false with
// error:null and isEmpty:true, so pristine forms stay quiet.
const { computed, unref } = require('vue');
const { validateArabPhone, isSaudiPhone, validateIBAN, parseEgyptNationalID, formatPhone, formatIBAN, gregorianToHijri, tafqeet } = __require('index');

function isEmptyValue(value) {
  return value === null || value === undefined || String(value).trim() === '';
}

function textOf(value) {
  const raw = unref(value);
  return raw === null || raw === undefined ? '' : String(raw);
}

/**
 * Validate a Saudi mobile number reactively.
 * @returns {{value: object, valid: object, error: object, isEmpty: object,
 *            e164: object, local: object, country: object, formatted: object}}
 *          (all fields are ComputedRefs)
 */
function useSaudiPhone(value) {
  const result = computed(() => {
    const text = textOf(value);
    const empty = isEmptyValue(text);
    const valid = !empty && isSaudiPhone(text);
    const parsed = valid ? validateArabPhone(text) : null;
    return {
      value: text,
      valid,
      error: empty || valid ? null : 'رقم الجوال السعودي غير صحيح',
      isEmpty: empty,
      e164: parsed ? parsed.e164 : null,
      local: parsed ? parsed.local : null,
      country: parsed ? parsed.country : null,
      formatted: valid ? formatPhone(text, 'intl') : text,
    };
  });
  return {
    value: computed(() => result.value.value),
    valid: computed(() => result.value.valid),
    error: computed(() => result.value.error),
    isEmpty: computed(() => result.value.isEmpty),
    e164: computed(() => result.value.e164),
    local: computed(() => result.value.local),
    country: computed(() => result.value.country),
    formatted: computed(() => result.value.formatted),
    result,
  };
}

/**
 * Parse and validate an Egyptian national ID number reactively.
 * All returned fields are ComputedRefs.
 */
function useEgyptNationalId(value) {
  const result = computed(() => {
    const text = textOf(value);
    const empty = isEmptyValue(text);
    const parsed = parseEgyptNationalID(text);
    return {
      value: text,
      valid: parsed.valid,
      error: empty || parsed.valid ? null : 'الرقم القومي غير صحيح',
      isEmpty: empty,
      birthDate: parsed.birthDate,
      gender: parsed.gender,
      governorate: parsed.governorate,
      governorateCode: parsed.governorateCode,
      parsed,
    };
  });
  return {
    value: computed(() => result.value.value),
    valid: computed(() => result.value.valid),
    error: computed(() => result.value.error),
    isEmpty: computed(() => result.value.isEmpty),
    birthDate: computed(() => result.value.birthDate),
    gender: computed(() => result.value.gender),
    governorate: computed(() => result.value.governorate),
    governorateCode: computed(() => result.value.governorateCode),
    parsed: computed(() => result.value.parsed),
    result,
  };
}

/**
 * Validate an Arab IBAN reactively and expose its grouped display form.
 * All returned fields are ComputedRefs.
 */
function useIban(value) {
  const result = computed(() => {
    const text = textOf(value);
    const empty = isEmptyValue(text);
    const iban = validateIBAN(text);
    return {
      value: text,
      valid: iban.valid,
      error: empty || iban.valid ? null : 'رقم الآيبان غير صحيح',
      isEmpty: empty,
      country: iban.country,
      formatted: empty ? '' : formatIBAN(text),
      isSaudi: iban.valid && iban.country === 'SA',
    };
  });
  return {
    value: computed(() => result.value.value),
    valid: computed(() => result.value.valid),
    error: computed(() => result.value.error),
    isEmpty: computed(() => result.value.isEmpty),
    country: computed(() => result.value.country),
    formatted: computed(() => result.value.formatted),
    isSaudi: computed(() => result.value.isSaudi),
    result,
  };
}

/**
 * Convert a Gregorian date ("YYYY-MM-DD" or Date, ref or plain) to Hijri.
 * All returned fields are ComputedRefs.
 */
function useHijriDate(date) {
  const result = computed(() => {
    const raw = unref(date);
    if (raw === null || raw === undefined || raw === '') {
      return { value: raw ?? null, valid: false, error: null, hijri: null, formatted: '' };
    }
    try {
      const hijri = gregorianToHijri(raw);
      return { value: raw, valid: true, error: null, hijri, formatted: hijri.formatted };
    } catch {
      return { value: raw, valid: false, error: 'التاريخ غير صحيح', hijri: null, formatted: '' };
    }
  });
  return {
    value: computed(() => result.value.value),
    valid: computed(() => result.value.valid),
    error: computed(() => result.value.error),
    hijri: computed(() => result.value.hijri),
    formatted: computed(() => result.value.formatted),
    result,
  };
}

/**
 * Spell a money amount in Arabic words reactively.
 * `amount` and `currency` may be refs or plain values.
 * All returned fields are ComputedRefs.
 */
function useTafqeet(amount, currency = 'SAR') {
  const result = computed(() => {
    const rawAmount = unref(amount);
    const rawCurrency = unref(currency) ?? 'SAR';
    if (rawAmount === null || rawAmount === undefined || rawAmount === '') {
      return { value: rawAmount ?? '', valid: false, error: null, text: '' };
    }
    try {
      const text = tafqeet(rawAmount, rawCurrency);
      return { value: rawAmount, valid: true, error: null, text };
    } catch {
      return { value: rawAmount, valid: false, error: 'المبلغ غير صحيح', text: '' };
    }
  });
  return {
    value: computed(() => result.value.value),
    valid: computed(() => result.value.valid),
    error: computed(() => result.value.error),
    text: computed(() => result.value.text),
    result,
  };
}

exports.useSaudiPhone = useSaudiPhone;
exports.useEgyptNationalId = useEgyptNationalId;
exports.useIban = useIban;
exports.useHijriDate = useHijriDate;
exports.useTafqeet = useTafqeet;

};
__modules['index'] = function (module, exports, __require) {
// Roeia Arab Dev Kit — Arabic developer utilities for Saudi & Egyptian apps.
// Validators, formatters, Hijri calendar, tafqeet, ZATCA QR and Arabic text
// helpers. Zero runtime dependencies; runs in Node 18+, browsers, Deno and Bun.

const __mod_data = __require('data');
exports.ARAB_COUNTRIES = __mod_data.ARAB_COUNTRIES;
exports.CURRENCIES = __mod_data.CURRENCIES;
exports.EGYPT_GOVERNORATES = __mod_data.EGYPT_GOVERNORATES;
exports.HIJRI_MONTHS = __mod_data.HIJRI_MONTHS;
exports.IBAN_LENGTHS = __mod_data.IBAN_LENGTHS;

const __mod_validators = __require('validators');
exports.isSaudiPhone = __mod_validators.isSaudiPhone;
exports.isEgyptPhone = __mod_validators.isEgyptPhone;
exports.validateArabPhone = __mod_validators.validateArabPhone;
exports.validateIBAN = __mod_validators.validateIBAN;
exports.isSaudiIBAN = __mod_validators.isSaudiIBAN;
exports.isSaudiVAT = __mod_validators.isSaudiVAT;
exports.isSaudiCR = __mod_validators.isSaudiCR;
exports.parseSaudiID = __mod_validators.parseSaudiID;
exports.parseEgyptNationalID = __mod_validators.parseEgyptNationalID;

const __mod_formatters = __require('formatters');
exports.toArabicDigits = __mod_formatters.toArabicDigits;
exports.toEnglishDigits = __mod_formatters.toEnglishDigits;
exports.formatPhone = __mod_formatters.formatPhone;
exports.formatIBAN = __mod_formatters.formatIBAN;
exports.formatNumber = __mod_formatters.formatNumber;
exports.formatCurrency = __mod_formatters.formatCurrency;

const __mod_hijri = __require('hijri');
exports.gregorianToHijri = __mod_hijri.gregorianToHijri;
exports.hijriToGregorian = __mod_hijri.hijriToGregorian;

const __mod_tafqeet = __require('tafqeet');
exports.numberToArabicWords = __mod_tafqeet.numberToArabicWords;
exports.tafqeet = __mod_tafqeet.tafqeet;

const __mod_zatca = __require('zatca');
exports.zatcaQR = __mod_zatca.zatcaQR;
exports.parseZatcaQR = __mod_zatca.parseZatcaQR;

const __mod_text = __require('text');
exports.normalizeArabic = __mod_text.normalizeArabic;
exports.arabicSlug = __mod_text.arabicSlug;
exports.relativeTimeArabic = __mod_text.relativeTimeArabic;



};
__modules['data'] = function (module, exports, __require) {
// Roeia Arab Dev Kit — shared data tables.
// Identical semantics across every port (JS, PHP, Python, Dart).

/**
 * Arab countries supported by the phone validators.
 * - `dial`: international dialling code (without "+").
 * - `lengths`: allowed national-significant-number (NSN) lengths.
 * - `prefixes`: allowed NSN prefixes (mobile ranges).
 * - `trunk`: whether the local form carries a leading "0".
 */
const ARAB_COUNTRIES = [
  { code: 'SA', nameAr: 'السعودية', nameEn: 'Saudi Arabia', dial: '966', lengths: [9], prefixes: ['5'], trunk: true },
  { code: 'EG', nameAr: 'مصر', nameEn: 'Egypt', dial: '20', lengths: [10], prefixes: ['10', '11', '12', '15'], trunk: true },
  { code: 'AE', nameAr: 'الإمارات', nameEn: 'United Arab Emirates', dial: '971', lengths: [9], prefixes: ['5'], trunk: true },
  { code: 'KW', nameAr: 'الكويت', nameEn: 'Kuwait', dial: '965', lengths: [8], prefixes: ['5', '6', '9'], trunk: false },
  { code: 'QA', nameAr: 'قطر', nameEn: 'Qatar', dial: '974', lengths: [8], prefixes: ['3', '5', '6', '7'], trunk: false },
  { code: 'BH', nameAr: 'البحرين', nameEn: 'Bahrain', dial: '973', lengths: [8], prefixes: ['3', '6'], trunk: false },
  { code: 'OM', nameAr: 'عمان', nameEn: 'Oman', dial: '968', lengths: [8], prefixes: ['7', '9'], trunk: false },
  { code: 'JO', nameAr: 'الأردن', nameEn: 'Jordan', dial: '962', lengths: [9], prefixes: ['7'], trunk: true },
  { code: 'MA', nameAr: 'المغرب', nameEn: 'Morocco', dial: '212', lengths: [9], prefixes: ['6', '7'], trunk: true },
  { code: 'DZ', nameAr: 'الجزائر', nameEn: 'Algeria', dial: '213', lengths: [9], prefixes: ['5', '6', '7'], trunk: true },
  { code: 'TN', nameAr: 'تونس', nameEn: 'Tunisia', dial: '216', lengths: [8], prefixes: ['2', '5', '9'], trunk: false },
  { code: 'IQ', nameAr: 'العراق', nameEn: 'Iraq', dial: '964', lengths: [10], prefixes: ['7'], trunk: true },
  { code: 'LB', nameAr: 'لبنان', nameEn: 'Lebanon', dial: '961', lengths: [7, 8], prefixes: ['3', '7', '8'], trunk: false },
  { code: 'PS', nameAr: 'فلسطين', nameEn: 'Palestine', dial: '970', lengths: [9], prefixes: ['5'], trunk: true },
  { code: 'SY', nameAr: 'سوريا', nameEn: 'Syria', dial: '963', lengths: [9], prefixes: ['9'], trunk: true },
  { code: 'YE', nameAr: 'اليمن', nameEn: 'Yemen', dial: '967', lengths: [9], prefixes: ['7'], trunk: true },
  { code: 'SD', nameAr: 'السودان', nameEn: 'Sudan', dial: '249', lengths: [9], prefixes: ['9'], trunk: false },
  { code: 'LY', nameAr: 'ليبيا', nameEn: 'Libya', dial: '218', lengths: [9], prefixes: ['9'], trunk: true },
];

/** IBAN total lengths for Arab countries (ISO 13616 registry). */
const IBAN_LENGTHS = {
  SA: 24, AE: 23, KW: 30, QA: 29, BH: 22, EG: 29, JO: 30, MA: 28,
  DZ: 24, TN: 24, IQ: 23, LB: 28, PS: 29, MR: 27, SD: 18, LY: 25,
};

/** Egyptian governorate codes used in the national ID (digits 8–9). */
const EGYPT_GOVERNORATES = {
  '01': 'القاهرة',
  '02': 'الإسكندرية',
  '03': 'بورسعيد',
  '04': 'السويس',
  '11': 'دمياط',
  '12': 'الدقهلية',
  '13': 'الشرقية',
  '14': 'القليوبية',
  '15': 'كفر الشيخ',
  '16': 'الغربية',
  '17': 'المنوفية',
  '18': 'البحيرة',
  '19': 'الإسماعيلية',
  '21': 'الجيزة',
  '22': 'بني سويف',
  '23': 'الفيوم',
  '24': 'المنيا',
  '25': 'أسيوط',
  '26': 'سوهاج',
  '27': 'قنا',
  '28': 'أسوان',
  '29': 'الأقصر',
  '31': 'البحر الأحمر',
  '32': 'الوادي الجديد',
  '33': 'مطروح',
  '34': 'شمال سيناء',
  '35': 'جنوب سيناء',
  '88': 'خارج الجمهورية',
};

/** Hijri month names, index 0 = Muharram. */
const HIJRI_MONTHS = [
  'محرم', 'صفر', 'ربيع الأول', 'ربيع الثاني', 'جمادى الأولى', 'جمادى الثانية',
  'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة',
];

/**
 * Supported currencies.
 * - `decimals`: fraction digits used by formatCurrency by default.
 * - `subunitFactor`: minor units per major unit, used by tafqeet.
 * - `nameForms`: [singular nominative, dual, plural, accusative] for tafqeet.
 * - `subunitForms`: subunit wording for 1, 2, 3–10, 11–99 and 100+.
 */
const CURRENCIES = {
  SAR: {
    code: 'SAR', symbol: 'ر.س', decimals: 2, subunit: 'هللة', subunitFactor: 100,
    nameForms: ['ريال سعودي', 'ريالان سعوديان', 'ريالات سعودية', 'ريالاً سعودياً'],
    subunitForms: { one: 'هللة واحدة', two: 'هللتان', plural: 'هللات', accusative: 'هللة', singular: 'هللة' },
  },
  EGP: {
    code: 'EGP', symbol: 'ج.م', decimals: 2, subunit: 'قرش', subunitFactor: 100,
    nameForms: ['جنيه مصري', 'جنيهان مصريان', 'جنيهات مصرية', 'جنيهاً مصرياً'],
    subunitForms: { one: 'قرش واحد', two: 'قرشان', plural: 'قروش', accusative: 'قرشاً', singular: 'قرش' },
  },
  AED: {
    code: 'AED', symbol: 'د.إ', decimals: 2, subunit: 'فلس', subunitFactor: 100,
    nameForms: ['درهم إماراتي', 'درهمان إماراتيان', 'دراهم إماراتية', 'درهماً إماراتياً'],
    subunitForms: { one: 'فلس واحد', two: 'فلسان', plural: 'فلوس', accusative: 'فلساً', singular: 'فلس' },
  },
  KWD: {
    code: 'KWD', symbol: 'د.ك', decimals: 3, subunit: 'فلس', subunitFactor: 1000,
    nameForms: ['دينار كويتي', 'ديناران كويتيان', 'دنانير كويتية', 'ديناراً كويتياً'],
    subunitForms: { one: 'فلس واحد', two: 'فلسان', plural: 'فلوس', accusative: 'فلساً', singular: 'فلس' },
  },
  QAR: {
    code: 'QAR', symbol: 'ر.ق', decimals: 2, subunit: 'درهم', subunitFactor: 100,
    nameForms: ['ريال قطري', 'ريالان قطريان', 'ريالات قطرية', 'ريالاً قطرياً'],
    subunitForms: { one: 'درهم واحد', two: 'درهمان', plural: 'دراهم', accusative: 'درهماً', singular: 'درهم' },
  },
  BHD: {
    code: 'BHD', symbol: 'د.ب', decimals: 3, subunit: 'فلس', subunitFactor: 1000,
    nameForms: ['دينار بحريني', 'ديناران بحرينيان', 'دنانير بحرينية', 'ديناراً بحرينياً'],
    subunitForms: { one: 'فلس واحد', two: 'فلسان', plural: 'فلوس', accusative: 'فلساً', singular: 'فلس' },
  },
  OMR: {
    code: 'OMR', symbol: 'ر.ع', decimals: 3, subunit: 'بيسة', subunitFactor: 1000,
    nameForms: ['ريال عماني', 'ريالان عمانيان', 'ريالات عمانية', 'ريالاً عمانياً'],
    subunitForms: { one: 'بيسة واحدة', two: 'بيستان', plural: 'بيسات', accusative: 'بيسة', singular: 'بيسة' },
  },
  JOD: {
    code: 'JOD', symbol: 'د.أ', decimals: 3, subunit: 'قرش', subunitFactor: 100,
    nameForms: ['دينار أردني', 'ديناران أردنيان', 'دنانير أردنية', 'ديناراً أردنياً'],
    subunitForms: { one: 'قرش واحد', two: 'قرشان', plural: 'قروش', accusative: 'قرشاً', singular: 'قرش' },
  },
  USD: {
    code: 'USD', symbol: '$', decimals: 2, subunit: 'سنت', subunitFactor: 100,
    nameForms: ['دولار أمريكي', 'دولاران أمريكيان', 'دولارات أمريكية', 'دولاراً أمريكياً'],
    subunitForms: { one: 'سنت واحد', two: 'سنتان', plural: 'سنتات', accusative: 'سنتاً', singular: 'سنت' },
  },
};

exports.ARAB_COUNTRIES = ARAB_COUNTRIES;
exports.IBAN_LENGTHS = IBAN_LENGTHS;
exports.EGYPT_GOVERNORATES = EGYPT_GOVERNORATES;
exports.HIJRI_MONTHS = HIJRI_MONTHS;
exports.CURRENCIES = CURRENCIES;

};
__modules['validators'] = function (module, exports, __require) {
// Roeia Arab Dev Kit — validators (phones, IBAN, Saudi VAT/CR/ID, Egyptian national ID).
const { ARAB_COUNTRIES, IBAN_LENGTHS, EGYPT_GOVERNORATES } = __require('data');

/**
 * Convert Arabic-Indic (٠-٩) and Persian (۰-۹) digits to western digits.
 * Shared internal helper; also exported as `toEnglishDigits` from formatters.
 */
function normalizeDigits(value) {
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
function isSaudiPhone(value) {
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
function isEgyptPhone(value) {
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
function validateArabPhone(value) {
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
function validateIBAN(value) {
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
function isSaudiIBAN(value) {
  const result = validateIBAN(value);
  return result.valid && result.country === 'SA';
}

/** Saudi VAT number: 15 digits, starting and ending with 3. */
function isSaudiVAT(value) {
  const digits = normalizeDigits(value).replace(/[\s-]/g, '');
  return /^[0-9]{15}$/.test(digits) && digits.startsWith('3') && digits.endsWith('3');
}

/** Saudi commercial registration number: exactly 10 digits. */
function isSaudiCR(value) {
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
function parseSaudiID(value) {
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
function parseEgyptNationalID(value) {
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

exports.normalizeDigits = normalizeDigits;
exports.isSaudiPhone = isSaudiPhone;
exports.isEgyptPhone = isEgyptPhone;
exports.validateArabPhone = validateArabPhone;
exports.validateIBAN = validateIBAN;
exports.isSaudiIBAN = isSaudiIBAN;
exports.isSaudiVAT = isSaudiVAT;
exports.isSaudiCR = isSaudiCR;
exports.parseSaudiID = parseSaudiID;
exports.parseEgyptNationalID = parseEgyptNationalID;

};
__modules['formatters'] = function (module, exports, __require) {
// Roeia Arab Dev Kit — formatters (digits, phone, IBAN, numbers, currency).
const { ARAB_COUNTRIES, CURRENCIES } = __require('data');
const { normalizeDigits, validateArabPhone } = __require('validators');

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

/** Convert western digits 0-9 to Arabic-Indic digits ٠-٩. */
function toArabicDigits(value) {
  return String(value ?? '').replace(/[0-9]/g, (ch) => ARABIC_DIGITS[ch.charCodeAt(0) - 48]);
}

/** Convert Arabic-Indic (٠-٩) and Persian (۰-۹) digits to western digits. */
function toEnglishDigits(value) {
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
function formatPhone(value, style = 'intl') {
  const original = String(value ?? '');
  const parsed = validateArabPhone(original);
  if (!parsed.valid) return original;
  if (style === 'local') return groupLocal(parsed.local);
  const country = ARAB_COUNTRIES.find((c) => c.code === parsed.country);
  const nsn = parsed.e164.slice(1 + country.dial.length);
  return '+' + country.dial + ' ' + groupNsn(nsn);
}

/** Format an IBAN in groups of four: "SA03 8000 0000 6080 1016 7519". */
function formatIBAN(value) {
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
function formatNumber(value, options = {}) {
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
function formatCurrency(amount, currency = 'SAR', options = {}) {
  const code = String(currency ?? 'SAR').toUpperCase();
  const info = CURRENCIES[code];
  if (!info) throw new Error('formatCurrency: unknown currency "' + code + '"');
  const { digits = 'western', decimals = info.decimals } = options ?? {};
  return formatNumber(amount, { digits, decimals }) + ' ' + info.symbol;
}

exports.toArabicDigits = toArabicDigits;
exports.toEnglishDigits = toEnglishDigits;
exports.formatPhone = formatPhone;
exports.formatIBAN = formatIBAN;
exports.formatNumber = formatNumber;
exports.formatCurrency = formatCurrency;

};
__modules['hijri'] = function (module, exports, __require) {
// Roeia Arab Dev Kit — Hijri calendar conversion.
//
// gregorianToHijri uses the Intl "islamic-umalqura" calendar when the runtime
// provides it (matching Saudi Arabia's official Umm al-Qura calendar), and
// falls back to the tabular civil algorithm otherwise. The two can differ by
// one day on some dates; the shared test vectors only pin dates where both
// agree. hijriToGregorian always uses the tabular civil algorithm so that
// every port (JS, PHP, Python, Dart) produces identical results.
const { HIJRI_MONTHS } = __require('data');

exports.HIJRI_MONTHS = HIJRI_MONTHS;

function gregorianToJdn(year, month, day) {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

function jdnToGregorian(jdn) {
  let l = jdn + 68569;
  const n = Math.floor((4 * l) / 146097);
  l = l - Math.floor((146097 * n + 3) / 4);
  const i = Math.floor((4000 * (l + 1)) / 1461001);
  l = l - Math.floor((1461 * i) / 4) + 31;
  const j = Math.floor((80 * l) / 2447);
  const day = l - Math.floor((2447 * j) / 80);
  l = Math.floor(j / 11);
  const month = j + 2 - 12 * l;
  const year = 100 * (n - 49) + i + l;
  return { year, month, day };
}

function hijriToJdn(year, month, day) {
  return (
    day +
    Math.ceil(29.5 * (month - 1)) +
    (year - 1) * 354 +
    Math.floor((3 + 11 * year) / 30) +
    1948439
  );
}

function isHijriLeapYear(year) {
  return (11 * year + 14) % 30 < 11;
}

function hijriMonthLength(year, month) {
  if (month === 12) return isHijriLeapYear(year) ? 30 : 29;
  return month % 2 === 1 ? 30 : 29;
}

function jdnToHijri(jdn) {
  let year = Math.floor((30 * (jdn - 1948440)) / 10631) + 1;
  while (hijriToJdn(year + 1, 1, 1) <= jdn) year++;
  while (hijriToJdn(year, 1, 1) > jdn) year--;
  let month = 1;
  while (month < 12 && hijriToJdn(year, month + 1, 1) <= jdn) month++;
  const day = jdn - hijriToJdn(year, month, 1) + 1;
  return { year, month, day };
}

function parseGregorianInput(date) {
  if (date instanceof Date) {
    if (Number.isNaN(date.getTime())) throw new TypeError('gregorianToHijri: invalid Date');
    return {
      year: date.getUTCFullYear(),
      month: date.getUTCMonth() + 1,
      day: date.getUTCDate(),
    };
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(date ?? '').trim());
  if (!match) {
    throw new TypeError('gregorianToHijri: expected a "YYYY-MM-DD" string or a Date');
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    throw new RangeError('gregorianToHijri: "' + String(date) + '" is not a real calendar date');
  }
  return { year, month, day };
}

function hijriResult(year, month, day) {
  const monthName = HIJRI_MONTHS[month - 1];
  return {
    year,
    month,
    day,
    monthName,
    formatted: day + ' ' + monthName + ' ' + year + ' هـ',
  };
}

function umalquraHijri(year, month, day) {
  try {
    if (typeof Intl === 'undefined' || typeof Intl.DateTimeFormat !== 'function') return null;
    const formatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      timeZone: 'UTC',
    });
    const parts = formatter.formatToParts(new Date(Date.UTC(year, month - 1, day)));
    let hy = null;
    let hm = null;
    let hd = null;
    for (const part of parts) {
      if (part.type === 'year') hy = Number(part.value);
      else if (part.type === 'month') hm = Number(part.value);
      else if (part.type === 'day') hd = Number(part.value);
    }
    if (
      Number.isInteger(hy) && hy >= 1 &&
      Number.isInteger(hm) && hm >= 1 && hm <= 12 &&
      Number.isInteger(hd) && hd >= 1 && hd <= 30
    ) {
      return { year: hy, month: hm, day: hd };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Convert a Gregorian date ("YYYY-MM-DD" or Date) to Hijri.
 * Uses Umm al-Qura via Intl when available, tabular civil otherwise.
 * @returns {{year: number, month: number, day: number, monthName: string, formatted: string}}
 */
function gregorianToHijri(date) {
  const { year, month, day } = parseGregorianInput(date);
  const umalqura = umalquraHijri(year, month, day);
  const hijri = umalqura ?? jdnToHijri(gregorianToJdn(year, month, day));
  return hijriResult(hijri.year, hijri.month, hijri.day);
}

/**
 * Convert a Hijri date to a Gregorian "YYYY-MM-DD" string (tabular civil).
 */
function hijriToGregorian(hijri) {
  const { year, month, day } = hijri ?? {};
  if (!Number.isInteger(year) || year < 1) {
    throw new RangeError('hijriToGregorian: year must be a positive integer');
  }
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new RangeError('hijriToGregorian: month must be between 1 and 12');
  }
  if (!Number.isInteger(day) || day < 1 || day > hijriMonthLength(year, month)) {
    throw new RangeError('hijriToGregorian: day is out of range for this Hijri month');
  }
  const gregorian = jdnToGregorian(hijriToJdn(year, month, day));
  return (
    String(gregorian.year).padStart(4, '0') + '-' +
    String(gregorian.month).padStart(2, '0') + '-' +
    String(gregorian.day).padStart(2, '0')
  );
}

exports.gregorianToHijri = gregorianToHijri;
exports.hijriToGregorian = hijriToGregorian;

};
__modules['tafqeet'] = function (module, exports, __require) {
// Roeia Arab Dev Kit — Arabic number words (tafqeet) for invoices and cheques.
const { CURRENCIES } = __require('data');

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
function numberToArabicWords(value) {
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
function tafqeet(amount, currency = 'SAR') {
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

exports.numberToArabicWords = numberToArabicWords;
exports.tafqeet = tafqeet;

};
__modules['zatca'] = function (module, exports, __require) {
// Roeia Arab Dev Kit — ZATCA (Saudi e-invoicing) QR payload encode/decode.
//
// The payload is a TLV sequence with tags 1..5 (seller name, VAT number,
// timestamp, invoice total, VAT total), each value UTF-8 encoded with a
// single length byte, the whole sequence base64-encoded. UTF-8 and base64
// are implemented by hand so the core runs in browsers without Buffer.

const BASE64_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function utf8Encode(str) {
  const bytes = [];
  for (let i = 0; i < str.length; i++) {
    let codePoint = str.charCodeAt(i);
    if (codePoint >= 0xd800 && codePoint <= 0xdbff && i + 1 < str.length) {
      const next = str.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        codePoint = 0x10000 + ((codePoint - 0xd800) << 10) + (next - 0xdc00);
        i++;
      }
    }
    if (codePoint < 0x80) {
      bytes.push(codePoint);
    } else if (codePoint < 0x800) {
      bytes.push(0xc0 | (codePoint >> 6), 0x80 | (codePoint & 0x3f));
    } else if (codePoint < 0x10000) {
      bytes.push(
        0xe0 | (codePoint >> 12),
        0x80 | ((codePoint >> 6) & 0x3f),
        0x80 | (codePoint & 0x3f),
      );
    } else {
      bytes.push(
        0xf0 | (codePoint >> 18),
        0x80 | ((codePoint >> 12) & 0x3f),
        0x80 | ((codePoint >> 6) & 0x3f),
        0x80 | (codePoint & 0x3f),
      );
    }
  }
  return bytes;
}

function utf8Decode(bytes) {
  let result = '';
  let i = 0;
  while (i < bytes.length) {
    const first = bytes[i];
    let codePoint;
    let extra;
    if (first < 0x80) {
      codePoint = first;
      extra = 0;
    } else if ((first & 0xe0) === 0xc0) {
      codePoint = first & 0x1f;
      extra = 1;
    } else if ((first & 0xf0) === 0xe0) {
      codePoint = first & 0x0f;
      extra = 2;
    } else if ((first & 0xf8) === 0xf0) {
      codePoint = first & 0x07;
      extra = 3;
    } else {
      throw new Error('parseZatcaQR: invalid UTF-8 in payload');
    }
    if (i + extra >= bytes.length) throw new Error('parseZatcaQR: truncated UTF-8 in payload');
    for (let j = 1; j <= extra; j++) {
      const cont = bytes[i + j];
      if ((cont & 0xc0) !== 0x80) throw new Error('parseZatcaQR: invalid UTF-8 in payload');
      codePoint = (codePoint << 6) | (cont & 0x3f);
    }
    i += extra + 1;
    if (codePoint <= 0xffff) {
      result += String.fromCharCode(codePoint);
    } else {
      const adjusted = codePoint - 0x10000;
      result += String.fromCharCode(0xd800 + (adjusted >> 10), 0xdc00 + (adjusted & 0x3ff));
    }
  }
  return result;
}

function base64Encode(bytes) {
  let result = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i];
    const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0;
    result += BASE64_ALPHABET[b0 >> 2];
    result += BASE64_ALPHABET[((b0 & 0x03) << 4) | (b1 >> 4)];
    result += i + 1 < bytes.length ? BASE64_ALPHABET[((b1 & 0x0f) << 2) | (b2 >> 6)] : '=';
    result += i + 2 < bytes.length ? BASE64_ALPHABET[b2 & 0x3f] : '=';
  }
  return result;
}

function base64Decode(text) {
  const cleaned = String(text ?? '').replace(/\s/g, '');
  if (cleaned.length === 0 || cleaned.length % 4 !== 0) {
    throw new Error('parseZatcaQR: invalid base64 payload');
  }
  const bytes = [];
  for (let i = 0; i < cleaned.length; i += 4) {
    const chunk = cleaned.slice(i, i + 4);
    const values = [];
    let padding = 0;
    for (const ch of chunk) {
      if (ch === '=') {
        padding++;
        values.push(0);
      } else {
        const index = BASE64_ALPHABET.indexOf(ch);
        if (index === -1 || padding > 0) throw new Error('parseZatcaQR: invalid base64 payload');
        values.push(index);
      }
    }
    if (padding > 2) throw new Error('parseZatcaQR: invalid base64 payload');
    if (padding > 0 && i + 4 !== cleaned.length) {
      throw new Error('parseZatcaQR: invalid base64 payload');
    }
    bytes.push((values[0] << 2) | (values[1] >> 4));
    if (padding < 2) bytes.push(((values[1] & 0x0f) << 4) | (values[2] >> 2));
    if (padding < 1) bytes.push(((values[2] & 0x03) << 6) | values[3]);
  }
  return bytes;
}

const FIELD_TAGS = [
  [1, 'sellerName'],
  [2, 'vatNumber'],
  [3, 'timestamp'],
  [4, 'total'],
  [5, 'vatTotal'],
];

/**
 * Build a ZATCA QR payload (base64 TLV) for a simplified tax invoice.
 * Values are stringified exactly as given.
 */
function zatcaQR(input) {
  const { sellerName, vatNumber, timestamp, total, vatTotal } = input ?? {};
  const values = { sellerName, vatNumber, timestamp, total, vatTotal };
  const bytes = [];
  for (const [tag, field] of FIELD_TAGS) {
    const value = values[field];
    if (value === null || value === undefined) {
      throw new TypeError('zatcaQR: missing field "' + field + '"');
    }
    const valueBytes = utf8Encode(String(value));
    if (valueBytes.length > 255) {
      throw new RangeError('zatcaQR: field "' + field + '" exceeds 255 UTF-8 bytes');
    }
    bytes.push(tag, valueBytes.length, ...valueBytes);
  }
  return base64Encode(bytes);
}

/**
 * Parse a ZATCA QR payload back into its fields (all strings).
 * Throws on malformed base64, truncated TLV data or missing tags.
 */
function parseZatcaQR(base64) {
  const bytes = base64Decode(base64);
  const fields = {};
  let offset = 0;
  while (offset < bytes.length) {
    if (offset + 1 >= bytes.length) throw new Error('parseZatcaQR: truncated TLV header');
    const tag = bytes[offset];
    const length = bytes[offset + 1];
    const start = offset + 2;
    const end = start + length;
    if (end > bytes.length) throw new Error('parseZatcaQR: truncated TLV value');
    const entry = FIELD_TAGS.find(([t]) => t === tag);
    if (!entry) throw new Error('parseZatcaQR: unknown tag ' + tag);
    if (fields[entry[1]] !== undefined) throw new Error('parseZatcaQR: duplicate tag ' + tag);
    fields[entry[1]] = utf8Decode(bytes.slice(start, end));
    offset = end;
  }
  for (const [, field] of FIELD_TAGS) {
    if (fields[field] === undefined) throw new Error('parseZatcaQR: missing tag for "' + field + '"');
  }
  return {
    sellerName: fields.sellerName,
    vatNumber: fields.vatNumber,
    timestamp: fields.timestamp,
    total: fields.total,
    vatTotal: fields.vatTotal,
  };
}

exports.zatcaQR = zatcaQR;
exports.parseZatcaQR = parseZatcaQR;

};
__modules['text'] = function (module, exports, __require) {
// Roeia Arab Dev Kit — Arabic text helpers (search normalization, slugs, relative time).
const { normalizeDigits } = __require('validators');
const { toArabicDigits } = __require('formatters');

/**
 * Normalize Arabic text for search and comparison:
 * strips diacritics and tatweel, folds أ إ آ ٱ → ا, ة → ه, ى → ي, ؤ → و,
 * ئ → ي, converts digits to western, collapses whitespace.
 */
function normalizeArabic(value) {
  return normalizeDigits(value)
    .replace(/[ً-ْٰـ]/g, '') // diacritics U+064B–U+0652, U+0670, tatweel U+0640
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Build an Arabic-preserving URL slug:
 * arabicSlug('أفضل 10 أدوات!') → 'افضل-10-ادوات'.
 */
function arabicSlug(value) {
  return normalizeArabic(value)
    .toLowerCase()
    .replace(/[^a-z0-9؀-ۿ]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// [one, dualPast, plural (3–10), singular (11+), dualFuture]
const RELATIVE_UNITS = [
  { seconds: 31536000, forms: ['سنة', 'سنتان', 'سنوات', 'سنة', 'سنتين'] },
  { seconds: 2592000, forms: ['شهر', 'شهران', 'أشهر', 'شهراً', 'شهرين'] },
  { seconds: 604800, forms: ['أسبوع', 'أسبوعان', 'أسابيع', 'أسبوعاً', 'أسبوعين'] },
  { seconds: 86400, forms: ['يوم', 'يومان', 'أيام', 'يوماً', 'يومين'] },
  { seconds: 3600, forms: ['ساعة', 'ساعتان', 'ساعات', 'ساعة', 'ساعتين'] },
  { seconds: 60, forms: ['دقيقة', 'دقيقتان', 'دقائق', 'دقيقة', 'دقيقتين'] },
  { seconds: 1, forms: ['ثانية', 'ثانيتان', 'ثوانٍ', 'ثانية', 'ثانيتين'] },
];

function toTimestamp(value, label) {
  const time = value instanceof Date ? value.getTime() : new Date(value).getTime();
  if (Number.isNaN(time)) {
    throw new TypeError('relativeTimeArabic: ' + label + ' must be a Date, timestamp or date string');
  }
  return time;
}

/**
 * Human relative time in Arabic: "منذ ٥ دقائق", "بعد ساعتين", "الآن".
 * @param {Date|string|number} date
 * @param {Date|string|number} [now] defaults to the current time;
 *        an options object may be passed here instead.
 * @param {{digits?: 'arabic'|'western'}} [options] digit style, default 'arabic'.
 */
function relativeTimeArabic(date, now, options) {
  let nowValue = now;
  let opts = options;
  if (
    nowValue !== null &&
    typeof nowValue === 'object' &&
    !(nowValue instanceof Date) &&
    opts === undefined
  ) {
    opts = nowValue;
    nowValue = undefined;
  }
  const digits = opts?.digits ?? 'arabic';
  const dateMs = toTimestamp(date, 'date');
  const nowMs = nowValue === undefined ? Date.now() : toTimestamp(nowValue, 'now');

  const diffSeconds = (nowMs - dateMs) / 1000;
  const abs = Math.abs(diffSeconds);
  if (abs < 10) return 'الآن';

  const unit = RELATIVE_UNITS.find((u) => abs >= u.seconds) ?? RELATIVE_UNITS[RELATIVE_UNITS.length - 1];
  const n = Math.floor(abs / unit.seconds);
  const [one, dualPast, plural, singular, dualFuture] = unit.forms;
  const num = digits === 'western' ? String(n) : toArabicDigits(n);

  if (diffSeconds > 0) {
    if (n === 1) return 'منذ ' + one;
    if (n === 2) return 'منذ ' + dualPast;
    if (n >= 3 && n <= 10) return 'منذ ' + num + ' ' + plural;
    return 'منذ ' + num + ' ' + singular;
  }
  if (n === 1) return 'بعد ' + one;
  if (n === 2) return 'بعد ' + dualFuture;
  if (n >= 3 && n <= 10) return 'بعد ' + num + ' ' + plural;
  return 'بعد ' + num + ' ' + singular;
}

exports.normalizeArabic = normalizeArabic;
exports.arabicSlug = arabicSlug;
exports.relativeTimeArabic = relativeTimeArabic;

};
module.exports = __require('vue');
