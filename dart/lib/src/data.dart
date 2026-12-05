/// Shared data tables for Roeia Arab Dev Kit.
///
/// These tables are identical across every port (JS, PHP, Python, Dart)
/// and are the single source of truth for phone, IBAN, currency,
/// governorate, and Hijri behaviour.
library;

/// One Arab mobile numbering plan.
///
/// [lengths] and [prefixes] describe the national significant number
/// (NSN): the number without dial code and without trunk 0.
class ArabCountry {
  const ArabCountry({
    required this.code,
    required this.nameAr,
    required this.nameEn,
    required this.dial,
    required this.lengths,
    required this.prefixes,
    required this.trunk,
  });

  /// ISO 3166-1 alpha-2 code, e.g. `SA`.
  final String code;

  /// Arabic country name, e.g. `السعودية`.
  final String nameAr;

  /// English country name.
  final String nameEn;

  /// International dial code without `+`, e.g. `966`.
  final String dial;

  /// Allowed NSN lengths.
  final List<int> lengths;

  /// Allowed NSN prefixes.
  final List<String> prefixes;

  /// Whether local numbers are written with a trunk `0`.
  final bool trunk;

  @override
  String toString() => 'ArabCountry($code)';
}

/// The 18 supported Arab mobile numbering plans.
///
/// Order matters: local numbers are matched in this order.
const List<ArabCountry> arabCountries = [
  ArabCountry(code: 'SA', nameAr: 'السعودية', nameEn: 'Saudi Arabia', dial: '966', lengths: [9], prefixes: ['5'], trunk: true),
  ArabCountry(code: 'EG', nameAr: 'مصر', nameEn: 'Egypt', dial: '20', lengths: [10], prefixes: ['10', '11', '12', '15'], trunk: true),
  ArabCountry(code: 'AE', nameAr: 'الإمارات', nameEn: 'United Arab Emirates', dial: '971', lengths: [9], prefixes: ['5'], trunk: true),
  ArabCountry(code: 'KW', nameAr: 'الكويت', nameEn: 'Kuwait', dial: '965', lengths: [8], prefixes: ['5', '6', '9'], trunk: false),
  ArabCountry(code: 'QA', nameAr: 'قطر', nameEn: 'Qatar', dial: '974', lengths: [8], prefixes: ['3', '5', '6', '7'], trunk: false),
  ArabCountry(code: 'BH', nameAr: 'البحرين', nameEn: 'Bahrain', dial: '973', lengths: [8], prefixes: ['3', '6'], trunk: false),
  ArabCountry(code: 'OM', nameAr: 'عمان', nameEn: 'Oman', dial: '968', lengths: [8], prefixes: ['7', '9'], trunk: false),
  ArabCountry(code: 'JO', nameAr: 'الأردن', nameEn: 'Jordan', dial: '962', lengths: [9], prefixes: ['7'], trunk: true),
  ArabCountry(code: 'MA', nameAr: 'المغرب', nameEn: 'Morocco', dial: '212', lengths: [9], prefixes: ['6', '7'], trunk: true),
  ArabCountry(code: 'DZ', nameAr: 'الجزائر', nameEn: 'Algeria', dial: '213', lengths: [9], prefixes: ['5', '6', '7'], trunk: true),
  ArabCountry(code: 'TN', nameAr: 'تونس', nameEn: 'Tunisia', dial: '216', lengths: [8], prefixes: ['2', '5', '9'], trunk: false),
  ArabCountry(code: 'IQ', nameAr: 'العراق', nameEn: 'Iraq', dial: '964', lengths: [10], prefixes: ['7'], trunk: true),
  ArabCountry(code: 'LB', nameAr: 'لبنان', nameEn: 'Lebanon', dial: '961', lengths: [7, 8], prefixes: ['3', '7', '8'], trunk: false),
  ArabCountry(code: 'PS', nameAr: 'فلسطين', nameEn: 'Palestine', dial: '970', lengths: [9], prefixes: ['5'], trunk: true),
  ArabCountry(code: 'SY', nameAr: 'سوريا', nameEn: 'Syria', dial: '963', lengths: [9], prefixes: ['9'], trunk: true),
  ArabCountry(code: 'YE', nameAr: 'اليمن', nameEn: 'Yemen', dial: '967', lengths: [9], prefixes: ['7'], trunk: true),
  ArabCountry(code: 'SD', nameAr: 'السودان', nameEn: 'Sudan', dial: '249', lengths: [9], prefixes: ['9'], trunk: false),
  ArabCountry(code: 'LY', nameAr: 'ليبيا', nameEn: 'Libya', dial: '218', lengths: [9], prefixes: ['9'], trunk: true),
];

/// Arab IBAN total lengths by country code.
const Map<String, int> ibanLengths = {
  'SA': 24,
  'AE': 23,
  'KW': 30,
  'QA': 29,
  'BH': 22,
  'EG': 29,
  'JO': 30,
  'MA': 28,
  'DZ': 24,
  'TN': 24,
  'IQ': 23,
  'LB': 28,
  'PS': 29,
  'MR': 27,
  'SD': 18,
  'LY': 25,
};

/// Currency metadata used by formatting and tafqeet.
class CurrencyInfo {
  const CurrencyInfo({
    required this.code,
    required this.symbol,
    required this.decimals,
    required this.subunit,
    required this.subunitFactor,
    required this.names,
  });

  /// ISO 4217 code, e.g. `SAR`.
  final String code;

  /// Display symbol, e.g. `ر.س`.
  final String symbol;

  /// Default decimal places.
  final int decimals;

  /// Subunit name, e.g. `هللة`.
  final String subunit;

  /// Subunits per unit: 100, or 1000 for KWD/BHD/OMR.
  final int subunitFactor;

  /// Tafqeet name forms:
  /// [singular nominative, dual, plural (3-10), accusative (11-99)].
  final List<String> names;
}

/// Supported currencies by ISO code.
const Map<String, CurrencyInfo> currencies = {
  'SAR': CurrencyInfo(code: 'SAR', symbol: 'ر.س', decimals: 2, subunit: 'هللة', subunitFactor: 100, names: ['ريال سعودي', 'ريالان سعوديان', 'ريالات سعودية', 'ريالاً سعودياً']),
  'EGP': CurrencyInfo(code: 'EGP', symbol: 'ج.م', decimals: 2, subunit: 'قرش', subunitFactor: 100, names: ['جنيه مصري', 'جنيهان مصريان', 'جنيهات مصرية', 'جنيهاً مصرياً']),
  'AED': CurrencyInfo(code: 'AED', symbol: 'د.إ', decimals: 2, subunit: 'فلس', subunitFactor: 100, names: ['درهم إماراتي', 'درهمان إماراتيان', 'دراهم إماراتية', 'درهماً إماراتياً']),
  'KWD': CurrencyInfo(code: 'KWD', symbol: 'د.ك', decimals: 3, subunit: 'فلس', subunitFactor: 1000, names: ['دينار كويتي', 'ديناران كويتيان', 'دنانير كويتية', 'ديناراً كويتياً']),
  'QAR': CurrencyInfo(code: 'QAR', symbol: 'ر.ق', decimals: 2, subunit: 'درهم', subunitFactor: 100, names: ['ريال قطري', 'ريالان قطريان', 'ريالات قطرية', 'ريالاً قطرياً']),
  'BHD': CurrencyInfo(code: 'BHD', symbol: 'د.ب', decimals: 3, subunit: 'فلس', subunitFactor: 1000, names: ['دينار بحريني', 'ديناران بحرينيان', 'دنانير بحرينية', 'ديناراً بحرينياً']),
  'OMR': CurrencyInfo(code: 'OMR', symbol: 'ر.ع', decimals: 3, subunit: 'بيسة', subunitFactor: 1000, names: ['ريال عماني', 'ريالان عمانيان', 'ريالات عمانية', 'ريالاً عمانياً']),
  'JOD': CurrencyInfo(code: 'JOD', symbol: 'د.أ', decimals: 3, subunit: 'قرش', subunitFactor: 100, names: ['دينار أردني', 'ديناران أردنيان', 'دنانير أردنية', 'ديناراً أردنياً']),
  'USD': CurrencyInfo(code: 'USD', symbol: r'$', decimals: 2, subunit: 'سنت', subunitFactor: 100, names: ['دولار أمريكي', 'دولاران أمريكيان', 'دولارات أمريكية', 'دولاراً أمريكياً']),
};

/// Subunit word forms for tafqeet.
///
/// [one] and [dual] are full phrases (e.g. `قرش واحد`); the rest follow
/// the number words.
class SubunitForms {
  const SubunitForms({
    required this.one,
    required this.dual,
    required this.plural,
    required this.accusative,
    required this.singular,
  });

  final String one;
  final String dual;
  final String plural;
  final String accusative;
  final String singular;
}

/// Subunit word forms keyed by subunit kind.
const Map<String, SubunitForms> subunitForms = {
  'هللة': SubunitForms(one: 'هللة واحدة', dual: 'هللتان', plural: 'هللات', accusative: 'هللة', singular: 'هللة'),
  'قرش': SubunitForms(one: 'قرش واحد', dual: 'قرشان', plural: 'قروش', accusative: 'قرشاً', singular: 'قرش'),
  'فلس': SubunitForms(one: 'فلس واحد', dual: 'فلسان', plural: 'فلوس', accusative: 'فلساً', singular: 'فلس'),
  'درهم': SubunitForms(one: 'درهم واحد', dual: 'درهمان', plural: 'دراهم', accusative: 'درهماً', singular: 'درهم'),
  'بيسة': SubunitForms(one: 'بيسة واحدة', dual: 'بيستان', plural: 'بيسات', accusative: 'بيسة', singular: 'بيسة'),
  'سنت': SubunitForms(one: 'سنت واحد', dual: 'سنتان', plural: 'سنتات', accusative: 'سنتاً', singular: 'سنت'),
};

/// Egyptian governorate codes as they appear in the national ID
/// (digits 8-9), mapped to Arabic names.
const Map<String, String> egyptGovernorates = {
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

/// Hijri month names, Muharram first.
const List<String> hijriMonths = [
  'محرم',
  'صفر',
  'ربيع الأول',
  'ربيع الثاني',
  'جمادى الأولى',
  'جمادى الثانية',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذو القعدة',
  'ذو الحجة',
];
