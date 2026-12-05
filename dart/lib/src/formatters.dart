/// Formatters: digits, phone numbers, IBANs, numbers, and currencies.
library;

import 'dart:math' as math;

import 'data.dart';
import 'utils.dart';
import 'validators.dart';

/// Converts western digits to Arabic-Indic digits (٠١٢٣٤٥٦٧٨٩).
///
/// Accepts a [String] or a [num]; other characters pass through.
String toArabicDigits(Object value) {
  if (value is String) return toArabicDigitsStr(value);
  if (value is num) return toArabicDigitsStr(jsNumToString(value));
  throw ArgumentError('toArabicDigits requires a String or num');
}

/// Converts Arabic-Indic (٠-٩) and Persian (۰-۹) digits to western 0-9.
String toEnglishDigits(Object value) {
  if (value is String) return toEnglishDigitsStr(value);
  if (value is num) return toEnglishDigitsStr(jsNumToString(value));
  throw ArgumentError('toEnglishDigits requires a String or num');
}

String _groupNsn(String nsn) {
  // 4-4 for 8 digits, else chunks of 3 with a trailing 1 merged back.
  if (nsn.length == 8) return '${nsn.substring(0, 4)} ${nsn.substring(4)}';
  final chunks = <String>[];
  for (var i = 0; i < nsn.length; i += 3) {
    chunks.add(nsn.substring(i, math.min(i + 3, nsn.length)));
  }
  if (chunks.length > 1 && chunks.last.length == 1) {
    final last = chunks.removeLast();
    chunks[chunks.length - 1] += last;
  }
  return chunks.join(' ');
}

String _groupLocal(String local) {
  // First group of 4, then chunks of 3 with a trailing 1 merged back.
  if (local.length <= 4) return local;
  final head = local.substring(0, 4);
  final rest = local.substring(4);
  final chunks = <String>[];
  for (var i = 0; i < rest.length; i += 3) {
    chunks.add(rest.substring(i, math.min(i + 3, rest.length)));
  }
  if (chunks.length > 1 && chunks.last.length == 1) {
    final last = chunks.removeLast();
    chunks[chunks.length - 1] += last;
  }
  return '$head ${chunks.join(' ')}';
}

/// Formats an Arab phone number for display.
///
/// `style: 'intl'` gives `+966 512 345 678`; `style: 'local'` gives
/// `0512 345 678`. Invalid numbers are returned unchanged.
String formatPhone(String value, {String style = 'intl'}) {
  final result = validateArabPhone(value);
  if (!result.valid) return value;
  if (style == 'local') return _groupLocal(result.local!);
  final country = arabCountries.firstWhere((c) => c.code == result.country);
  final nsn = result.e164!.substring(1 + country.dial.length);
  return '+${country.dial} ${_groupNsn(nsn)}';
}

/// Formats an IBAN in groups of 4: `SA03 8000 0000 6080 1016 7519`.
String formatIban(String value) {
  final compact = value.replaceAll(RegExp(r'\s+'), '').toUpperCase();
  final groups = <String>[];
  for (var i = 0; i < compact.length; i += 4) {
    groups.add(compact.substring(i, math.min(i + 4, compact.length)));
  }
  return groups.join(' ');
}

String _groupThousands(String intPart) {
  final buffer = StringBuffer();
  for (var i = 0; i < intPart.length; i++) {
    if (i > 0 && (intPart.length - i) % 3 == 0) buffer.write(',');
    buffer.write(intPart[i]);
  }
  return buffer.toString();
}

/// Formats a number with thousands grouping and fixed decimals.
///
/// Rounds half away from zero (matching JS `toFixed`). With
/// `digits: 'arabic'` the digits and separators become Arabic-Indic
/// (`١٬٢٣٤٫٥٠`). Throws [ArgumentError] for non-finite input or
/// `decimals` outside 0..15.
String formatNumber(
  num value, {
  String digits = 'western',
  int decimals = 2,
}) {
  if (value.isNaN || value.isInfinite) {
    throw ArgumentError('value must be a finite number');
  }
  if (decimals < 0 || decimals > 15) {
    throw ArgumentError('decimals must be between 0 and 15');
  }
  // Round the way JS Number.prototype.toFixed does: on the exact
  // binary value, so 2.675 -> '2.67' (its stored value is slightly
  // below 2.675). Multiplying first would round 267.5 up to 2.68.
  final sign = value < 0 ? '-' : '';
  final fixed = value.abs().toStringAsFixed(decimals);
  final dot = fixed.indexOf('.');
  final intDigits = dot == -1 ? fixed : fixed.substring(0, dot);
  var formatted = '$sign${_groupThousands(intDigits)}';
  if (dot != -1) {
    formatted += fixed.substring(dot);
  }
  if (digits == 'arabic') {
    formatted = toArabicDigitsStr(formatted)
        .replaceAll(',', '٬')
        .replaceAll('.', '٫');
  }
  return formatted;
}

/// Formats an amount with its currency symbol: `1,234.50 ر.س`.
///
/// [decimals] defaults to the currency's own decimal places
/// (KWD/BHD/OMR/JOD use 3). Throws [ArgumentError] for an unknown
/// currency code.
String formatCurrency(
  num amount, {
  String currency = 'SAR',
  String digits = 'western',
  int? decimals,
}) {
  final info = currencies[currency.trim().toUpperCase()];
  if (info == null) {
    throw ArgumentError('unknown currency: $currency');
  }
  final formatted = formatNumber(
    amount,
    digits: digits,
    decimals: decimals ?? info.decimals,
  );
  return '$formatted ${info.symbol}';
}
