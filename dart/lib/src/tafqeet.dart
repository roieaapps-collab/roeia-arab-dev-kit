/// Arabic number words and tafqeet (amounts written out in words).
library;

import 'data.dart';

const int _maxWords = 999999999999;

const Map<int, String> _ones = {
  1: 'واحد',
  2: 'اثنان',
  3: 'ثلاثة',
  4: 'أربعة',
  5: 'خمسة',
  6: 'ستة',
  7: 'سبعة',
  8: 'ثمانية',
  9: 'تسعة',
};

const Map<int, String> _tens = {
  20: 'عشرون',
  30: 'ثلاثون',
  40: 'أربعون',
  50: 'خمسون',
  60: 'ستون',
  70: 'سبعون',
  80: 'ثمانون',
  90: 'تسعون',
};

const Map<int, String> _hundreds = {
  1: 'مئة',
  2: 'مئتان',
  3: 'ثلاثمئة',
  4: 'أربعمئة',
  5: 'خمسمئة',
  6: 'ستمئة',
  7: 'سبعمئة',
  8: 'ثمانمئة',
  9: 'تسعمئة',
};

// (value, singular, dual, plural 3-10, accusative 11-99)
const List<(int, String, String, String, String)> _scales = [
  (1000000000, 'مليار', 'ملياران', 'مليارات', 'ملياراً'),
  (1000000, 'مليون', 'مليونان', 'ملايين', 'مليوناً'),
  (1000, 'ألف', 'ألفان', 'آلاف', 'ألفاً'),
];

String _under100(int n) {
  if (n < 10) return _ones[n]!;
  if (n == 10) return 'عشرة';
  if (n == 11) return 'أحد عشر';
  if (n == 12) return 'اثنا عشر';
  if (n < 20) return '${_ones[n - 10]} عشر';
  final tens = (n ~/ 10) * 10;
  final ones = n % 10;
  if (ones == 0) return _tens[tens]!;
  return '${_ones[ones]} و${_tens[tens]}';
}

String _under1000(int n) {
  final parts = <String>[];
  final hundreds = n ~/ 100;
  final rest = n % 100;
  if (hundreds > 0) parts.add(_hundreds[hundreds]!);
  if (rest > 0) parts.add(_under100(rest));
  return parts.join(' و');
}

String _scalePhrase(
  int group,
  String singular,
  String dual,
  String plural,
  String accusative,
) {
  if (group == 1) return singular;
  if (group == 2) return dual;
  if (group >= 3 && group <= 10) return '${_under1000(group)} $plural';
  if (group >= 11 && group <= 99) return '${_under1000(group)} $accusative';
  final words = group == 200 ? 'مئتا' : _under1000(group);
  final rest = group % 100;
  final suffix = (rest >= 11 && rest <= 99) ? accusative : singular;
  return '$words $suffix';
}

/// Writes an integer in Arabic words: `1234567` -> `مليون ومئتان...`.
///
/// Supports 0..999,999,999,999. Throws [ArgumentError] outside that
/// range.
String numberToArabicWords(int n) {
  if (n < 0 || n > _maxWords) {
    throw ArgumentError('n must be between 0 and 999999999999');
  }
  if (n == 0) return 'صفر';
  final phrases = <String>[];
  var remaining = n;
  for (final (value, singular, dual, plural, accusative) in _scales) {
    final group = remaining ~/ value;
    if (group > 0) {
      phrases.add(_scalePhrase(group, singular, dual, plural, accusative));
      remaining %= value;
    }
  }
  if (remaining > 0) phrases.add(_under1000(remaining));
  return phrases.join(' و');
}

String _currencyNamePhrase(int intPart, List<String> names) {
  final singular = names[0];
  final dual = names[1];
  final plural = names[2];
  final accusative = names[3];
  if (intPart == 1) return '$singular واحد';
  if (intPart == 2) return dual;
  final rest = intPart % 100;
  final String name;
  if (rest >= 3 && rest <= 10) {
    name = plural;
  } else if (rest >= 11 && rest <= 99) {
    name = accusative;
  } else {
    name = singular;
  }
  return '${numberToArabicWords(intPart)} $name';
}

String _subunitPhrase(int sub, SubunitForms forms) {
  if (sub == 1) return forms.one;
  if (sub == 2) return forms.dual;
  if (sub >= 3 && sub <= 10) return '${numberToArabicWords(sub)} ${forms.plural}';
  if (sub >= 11 && sub <= 99) {
    return '${numberToArabicWords(sub)} ${forms.accusative}';
  }
  return '${numberToArabicWords(sub)} ${forms.singular}';
}

/// Writes a money amount in Arabic words, cheque-style.
///
/// `tafqeet(1234.5)` ->
/// `فقط ألف ومئتان وأربعة وثلاثون ريالاً سعودياً وخمسون هللة لا غير`.
///
/// The amount is rounded to the currency's subunit precision
/// (100 هللة per riyal, 1000 فلس per Kuwaiti dinar, ...). Throws
/// [ArgumentError] for negative amounts and unknown currencies.
String tafqeet(num amount, {String currency = 'SAR'}) {
  final info = currencies[currency.trim().toUpperCase()];
  if (info == null) {
    throw ArgumentError('unknown currency: $currency');
  }
  if (amount.isNaN || amount.isInfinite) {
    throw ArgumentError('amount must be a finite number');
  }
  if (amount < 0) {
    throw ArgumentError('amount must not be negative');
  }
  final factor = info.subunitFactor;
  // round() matches JS Math.round for non-negative values.
  final totalUnits = (amount * factor).round();
  final intPart = totalUnits ~/ factor;
  final sub = totalUnits % factor;

  if (intPart == 0 && sub == 0) {
    return 'فقط صفر ${info.names[0]} لا غير';
  }
  final parts = <String>[];
  if (intPart > 0) parts.add(_currencyNamePhrase(intPart, info.names));
  if (sub > 0) parts.add(_subunitPhrase(sub, subunitForms[info.subunit]!));
  return 'فقط ${parts.join(' و')} لا غير';
}
