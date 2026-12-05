/// Internal helpers shared by the Roeia Arab Dev Kit modules.
library;

/// Converts Arabic-Indic (٠-٩, U+0660..U+0669) and Persian
/// (۰-۹, U+06F0..U+06F9) digits to western 0-9.
String toEnglishDigitsStr(String value) {
  final buffer = StringBuffer();
  for (final rune in value.runes) {
    if (rune >= 0x0660 && rune <= 0x0669) {
      buffer.writeCharCode(0x30 + rune - 0x0660);
    } else if (rune >= 0x06F0 && rune <= 0x06F9) {
      buffer.writeCharCode(0x30 + rune - 0x06F0);
    } else {
      buffer.writeCharCode(rune);
    }
  }
  return buffer.toString();
}

/// Converts western 0-9 digits to Arabic-Indic ٠-٩.
String toArabicDigitsStr(String value) {
  final buffer = StringBuffer();
  for (final rune in value.runes) {
    if (rune >= 0x30 && rune <= 0x39) {
      buffer.writeCharCode(0x0660 + rune - 0x30);
    } else {
      buffer.writeCharCode(rune);
    }
  }
  return buffer.toString();
}

/// Normalizes digits and strips spaces, dashes, and parentheses.
String cleanPhoneInput(String value) =>
    toEnglishDigitsStr(value).replaceAll(RegExp(r'[\s\-()]'), '');

/// Stringifies a number the way JavaScript `String(n)` would:
/// integral doubles print without a trailing `.0`.
String jsNumToString(num value) {
  if (value is int) return value.toString();
  final d = value.toDouble();
  if (d.isNaN) return 'NaN';
  if (d.isInfinite) return d.isNegative ? '-Infinity' : 'Infinity';
  if (d == d.truncateToDouble() && d.abs() < 1e21) {
    return d.toStringAsFixed(0);
  }
  return d.toString();
}
