/// Validators and parsers: phones, IBANs, Saudi VAT/CR/ID, Egyptian ID.
///
/// Every function normalizes Arabic-Indic and Persian digits to western
/// digits first, so inputs like `٠٥١٢٣٤٥٦٧٨` work everywhere.
library;

import 'data.dart';
import 'utils.dart';

/// Result of [validateArabPhone].
class ArabPhoneResult {
  const ArabPhoneResult({
    required this.valid,
    required this.country,
    required this.e164,
    required this.local,
  });

  final bool valid;

  /// ISO country code (`SA`, `EG`, ...), or null when invalid.
  final String? country;

  /// E.164 form (`+966512345678`), or null when invalid.
  final String? e164;

  /// Local form with trunk 0 where used (`0512345678`), or null.
  final String? local;

  @override
  bool operator ==(Object other) =>
      other is ArabPhoneResult &&
      other.valid == valid &&
      other.country == country &&
      other.e164 == e164 &&
      other.local == local;

  @override
  int get hashCode => Object.hash(valid, country, e164, local);

  @override
  String toString() =>
      'ArabPhoneResult(valid: $valid, country: $country, e164: $e164, local: $local)';
}

/// Result of [validateIban].
class IbanResult {
  const IbanResult({required this.valid, required this.country});

  final bool valid;

  /// Two-letter country code when it is a known Arab IBAN country,
  /// else null — even if the IBAN itself is invalid.
  final String? country;

  @override
  bool operator ==(Object other) =>
      other is IbanResult && other.valid == valid && other.country == country;

  @override
  int get hashCode => Object.hash(valid, country);

  @override
  String toString() => 'IbanResult(valid: $valid, country: $country)';
}

/// Result of [parseSaudiId].
class SaudiIdResult {
  const SaudiIdResult({required this.valid, required this.type});

  final bool valid;

  /// `citizen` (starts with 1) or `resident` (starts with 2); null
  /// when invalid.
  final String? type;

  @override
  bool operator ==(Object other) =>
      other is SaudiIdResult && other.valid == valid && other.type == type;

  @override
  int get hashCode => Object.hash(valid, type);

  @override
  String toString() => 'SaudiIdResult(valid: $valid, type: $type)';
}

/// Result of [parseEgyptNationalId].
class EgyptNationalIdResult {
  const EgyptNationalIdResult({
    required this.valid,
    required this.birthDate,
    required this.gender,
    required this.governorate,
    required this.governorateCode,
  });

  final bool valid;

  /// ISO birth date `YYYY-MM-DD`, or null when invalid.
  final String? birthDate;

  /// `male` or `female`, or null when invalid.
  final String? gender;

  /// Arabic governorate name, or null when invalid.
  final String? governorate;

  /// Two-digit governorate code, or null when invalid.
  final String? governorateCode;

  @override
  bool operator ==(Object other) =>
      other is EgyptNationalIdResult &&
      other.valid == valid &&
      other.birthDate == birthDate &&
      other.gender == gender &&
      other.governorate == governorate &&
      other.governorateCode == governorateCode;

  @override
  int get hashCode =>
      Object.hash(valid, birthDate, gender, governorate, governorateCode);

  @override
  String toString() =>
      'EgyptNationalIdResult(valid: $valid, birthDate: $birthDate, '
      'gender: $gender, governorate: $governorate, '
      'governorateCode: $governorateCode)';
}

class _ParsedPhone {
  const _ParsedPhone(this.country, this.nsn);
  final ArabCountry country;
  final String nsn;
}

bool _isAllDigits(String value) {
  if (value.isEmpty) return false;
  for (final unit in value.codeUnits) {
    if (unit < 0x30 || unit > 0x39) return false;
  }
  return true;
}

bool _nsnMatches(ArabCountry country, String nsn) =>
    _isAllDigits(nsn) &&
    country.lengths.contains(nsn.length) &&
    country.prefixes.any(nsn.startsWith);

_ParsedPhone? _parseArabPhone(String value) {
  final cleaned = cleanPhoneInput(value);
  if (cleaned.isEmpty) return null;

  String? digits;
  if (cleaned.startsWith('+')) {
    digits = cleaned.substring(1);
  } else if (cleaned.startsWith('00')) {
    digits = cleaned.substring(2);
  }

  if (digits != null) {
    if (!_isAllDigits(digits)) return null;
    // Longest dial-code match first.
    final byDialLength = [...arabCountries]
      ..sort((a, b) => b.dial.length.compareTo(a.dial.length));
    for (final country in byDialLength) {
      if (digits.startsWith(country.dial)) {
        final nsn = digits.substring(country.dial.length);
        return _nsnMatches(country, nsn) ? _ParsedPhone(country, nsn) : null;
      }
    }
    return null;
  }

  // Local form: strip one leading trunk 0, match in table order.
  if (!_isAllDigits(cleaned)) return null;
  final nsn = cleaned.startsWith('0') ? cleaned.substring(1) : cleaned;
  for (final country in arabCountries) {
    if (_nsnMatches(country, nsn)) return _ParsedPhone(country, nsn);
  }
  return null;
}

/// Validates an Arab mobile number against the 18 supported countries.
///
/// International form (`+` or `00`) uses the longest dial-code match;
/// local form strips one leading trunk `0` and matches by NSN length
/// and prefix. The `local` result includes the trunk `0` for countries
/// that use one.
ArabPhoneResult validateArabPhone(String value) {
  final parsed = _parseArabPhone(value);
  if (parsed == null) {
    return const ArabPhoneResult(
      valid: false,
      country: null,
      e164: null,
      local: null,
    );
  }
  final country = parsed.country;
  return ArabPhoneResult(
    valid: true,
    country: country.code,
    e164: '+${country.dial}${parsed.nsn}',
    local: '${country.trunk ? '0' : ''}${parsed.nsn}',
  );
}

String? _extractNsn(String value, String dial) {
  final cleaned = cleanPhoneInput(value);
  if (cleaned.isEmpty) return null;
  if (cleaned.startsWith('+$dial')) return cleaned.substring(1 + dial.length);
  if (cleaned.startsWith('00$dial')) return cleaned.substring(2 + dial.length);
  if (cleaned.startsWith(dial) && !cleaned.startsWith('0')) {
    // Bare international form, e.g. 9665... / 2010...
    final candidate = cleaned.substring(dial.length);
    if (_isAllDigits(candidate) &&
        (candidate.length == 9 || candidate.length == 10)) {
      return candidate;
    }
  }
  if (cleaned.startsWith('0')) return cleaned.substring(1);
  return cleaned;
}

/// True for Saudi mobiles: 9-digit NSN starting with 5.
///
/// Accepts `05...`, `5...`, `9665...`, `+966...`, `00966...` and
/// Arabic-Indic digits, with spaces/dashes/parentheses ignored.
bool isSaudiPhone(String value) {
  final nsn = _extractNsn(value, '966');
  return nsn != null &&
      nsn.length == 9 &&
      _isAllDigits(nsn) &&
      nsn.startsWith('5');
}

/// True for Egyptian mobiles: 10-digit NSN starting 10/11/12/15.
///
/// Accepts `01...`, `+20...`, `0020...` and Arabic-Indic digits.
bool isEgyptPhone(String value) {
  final nsn = _extractNsn(value, '20');
  if (nsn == null || nsn.length != 10 || !_isAllDigits(nsn)) return false;
  return const {'10', '11', '12', '15'}.contains(nsn.substring(0, 2));
}

int _ibanMod97(String iban) {
  final rearranged = iban.substring(4) + iban.substring(0, 4);
  var remainder = 0;
  for (final unit in rearranged.codeUnits) {
    if (unit >= 0x30 && unit <= 0x39) {
      remainder = (remainder * 10 + (unit - 0x30)) % 97;
    } else {
      // A=10 ... Z=35, fed digit by digit.
      final value = unit - 55;
      remainder = (remainder * 10 + value ~/ 10) % 97;
      remainder = (remainder * 10 + value % 10) % 97;
    }
  }
  return remainder;
}

/// Validates an Arab IBAN (mod-97, country length, and format).
IbanResult validateIban(String value) {
  final iban = value.replaceAll(RegExp(r'\s+'), '').toUpperCase();
  final prefix = iban.length >= 2 ? iban.substring(0, 2) : iban;
  final country = ibanLengths.containsKey(prefix) ? prefix : null;
  final valid = country != null &&
      iban.length == ibanLengths[country] &&
      RegExp(r'^[A-Z]{2}[0-9]{2}[A-Z0-9]+$').hasMatch(iban) &&
      _ibanMod97(iban) == 1;
  return IbanResult(valid: valid, country: country);
}

/// True when [value] is a valid Saudi (SA) IBAN.
bool isSaudiIban(String value) {
  final result = validateIban(value);
  return result.valid && result.country == 'SA';
}

/// True for a Saudi VAT number: 15 digits, first and last digit 3.
bool isSaudiVat(String value) {
  final digits = cleanPhoneInput(value);
  return digits.length == 15 &&
      _isAllDigits(digits) &&
      digits.startsWith('3') &&
      digits.endsWith('3');
}

/// True for a Saudi commercial registration number: exactly 10 digits.
bool isSaudiCr(String value) {
  final digits = cleanPhoneInput(value);
  return digits.length == 10 && _isAllDigits(digits);
}

bool _luhnPasses(String digits) {
  var total = 0;
  for (var i = 0; i < digits.length; i++) {
    var digit = digits.codeUnitAt(digits.length - 1 - i) - 0x30;
    if (i % 2 == 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    total += digit;
  }
  return total % 10 == 0;
}

/// Parses a Saudi national ID / Iqama number.
///
/// The type is `citizen` (starts with 1) or `resident` (starts with 2)
/// when the 10-digit number passes the Luhn check.
SaudiIdResult parseSaudiId(String value) {
  const invalid = SaudiIdResult(valid: false, type: null);
  final digits = cleanPhoneInput(value);
  if (digits.length != 10 || !_isAllDigits(digits)) return invalid;
  if (!digits.startsWith('1') && !digits.startsWith('2')) return invalid;
  if (!_luhnPasses(digits)) return invalid;
  return SaudiIdResult(
    valid: true,
    type: digits.startsWith('1') ? 'citizen' : 'resident',
  );
}

bool _isLeapYear(int year) =>
    (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;

int _daysInMonth(int year, int month) {
  const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (month == 2 && _isLeapYear(year)) return 29;
  return days[month - 1];
}

/// Parses an Egyptian national ID (14 digits).
///
/// The century digit must be 2 (1900s) or 3 (2000s), the birth date
/// must be a real calendar date, and the governorate code must be
/// known. Gender comes from digit 13 (odd = male, even = female).
///
/// Note: this validates structure, date, and governorate only. It does
/// not verify the check digit — that algorithm is not public.
EgyptNationalIdResult parseEgyptNationalId(String value) {
  const invalid = EgyptNationalIdResult(
    valid: false,
    birthDate: null,
    gender: null,
    governorate: null,
    governorateCode: null,
  );
  final digits = cleanPhoneInput(value);
  if (digits.length != 14 || !_isAllDigits(digits)) return invalid;

  final int year;
  if (digits.startsWith('2')) {
    year = 1900 + int.parse(digits.substring(1, 3));
  } else if (digits.startsWith('3')) {
    year = 2000 + int.parse(digits.substring(1, 3));
  } else {
    return invalid;
  }
  final month = int.parse(digits.substring(3, 5));
  final day = int.parse(digits.substring(5, 7));
  if (month < 1 || month > 12 || day < 1 || day > _daysInMonth(year, month)) {
    return invalid;
  }

  final governorateCode = digits.substring(7, 9);
  final governorate = egyptGovernorates[governorateCode];
  if (governorate == null) return invalid;

  final genderDigit = digits.codeUnitAt(12) - 0x30;
  final birthDate =
      '${year.toString().padLeft(4, '0')}-${month.toString().padLeft(2, '0')}-${day.toString().padLeft(2, '0')}';
  return EgyptNationalIdResult(
    valid: true,
    birthDate: birthDate,
    gender: genderDigit % 2 == 1 ? 'male' : 'female',
    governorate: governorate,
    governorateCode: governorateCode,
  );
}
