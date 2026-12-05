// Roeia Arab Dev Kit — shared data tables.
// Identical semantics across every port (JS, PHP, Python, Dart).

/**
 * Arab countries supported by the phone validators.
 * - `dial`: international dialling code (without "+").
 * - `lengths`: allowed national-significant-number (NSN) lengths.
 * - `prefixes`: allowed NSN prefixes (mobile ranges).
 * - `trunk`: whether the local form carries a leading "0".
 */
export const ARAB_COUNTRIES = [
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
export const IBAN_LENGTHS = {
  SA: 24, AE: 23, KW: 30, QA: 29, BH: 22, EG: 29, JO: 30, MA: 28,
  DZ: 24, TN: 24, IQ: 23, LB: 28, PS: 29, MR: 27, SD: 18, LY: 25,
};

/** Egyptian governorate codes used in the national ID (digits 8–9). */
export const EGYPT_GOVERNORATES = {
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
export const HIJRI_MONTHS = [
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
export const CURRENCIES = {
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
