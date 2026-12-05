/// Hijri (Islamic) date conversion using the tabular civil calendar.
///
/// The tabular algorithm is fully arithmetic and identical in every
/// port. It can differ by ±1 day from the official Umm al-Qura calendar
/// on some dates; the shared test vectors pin dates where both agree.
library;

import 'data.dart';

/// A Hijri date with its Arabic month name and display form.
class HijriDate {
  const HijriDate({
    required this.year,
    required this.month,
    required this.day,
    required this.monthName,
    required this.formatted,
  });

  final int year;
  final int month;
  final int day;

  /// Arabic month name, e.g. `رمضان`.
  final String monthName;

  /// Display form with western digits, e.g. `1 رمضان 1445 هـ`.
  final String formatted;

  @override
  bool operator ==(Object other) =>
      other is HijriDate &&
      other.year == year &&
      other.month == month &&
      other.day == day &&
      other.monthName == monthName &&
      other.formatted == formatted;

  @override
  int get hashCode => Object.hash(year, month, day, monthName, formatted);

  @override
  String toString() => 'HijriDate($formatted)';
}

const int _hijriEpochJdn = 1948440; // JDN of 1 Muharram 1 AH (civil epoch)

int _gregorianToJdn(int year, int month, int day) {
  final a = (14 - month) ~/ 12;
  final y = year + 4800 - a;
  final m = month + 12 * a - 3;
  return day + (153 * m + 2) ~/ 5 + 365 * y + y ~/ 4 - y ~/ 100 + y ~/ 400 - 32045;
}

(int, int, int) _jdnToGregorian(int jdn) {
  var l = jdn + 68569;
  final n = (4 * l) ~/ 146097;
  l = l - (146097 * n + 3) ~/ 4;
  final i = (4000 * (l + 1)) ~/ 1461001;
  l = l - (1461 * i) ~/ 4 + 31;
  final j = (80 * l) ~/ 2447;
  final day = l - (2447 * j) ~/ 80;
  l = j ~/ 11;
  final month = j + 2 - 12 * l;
  final year = 100 * (n - 49) + i + l;
  return (year, month, day);
}

int _hijriToJdn(int year, int month, int day) {
  return day +
      (59 * (month - 1) + 1) ~/ 2 + // ceil(29.5 * (month - 1))
      (year - 1) * 354 +
      (3 + 11 * year) ~/ 30 +
      1948439;
}

(int, int, int) _jdnToHijri(int jdn) {
  final days = jdn - _hijriEpochJdn;
  var year = days ~/ 354 + 1;
  while (_hijriToJdn(year + 1, 1, 1) <= jdn) {
    year++;
  }
  while (_hijriToJdn(year, 1, 1) > jdn) {
    year--;
  }
  var month = 1;
  while (month < 12 && _hijriToJdn(year, month + 1, 1) <= jdn) {
    month++;
  }
  final day = jdn - _hijriToJdn(year, month, 1) + 1;
  return (year, month, day);
}

bool _isLeapYear(int year) =>
    (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;

int _daysInMonth(int year, int month) {
  const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (month == 2 && _isLeapYear(year)) return 29;
  return days[month - 1];
}

/// Converts a Gregorian `YYYY-MM-DD` date to Hijri (tabular civil).
///
/// Throws [FormatException] for malformed or unreal dates.
HijriDate gregorianToHijri(String isoDate) {
  final match = RegExp(r'^(\d{4})-(\d{2})-(\d{2})$').firstMatch(isoDate.trim());
  if (match == null) {
    throw FormatException("expected an ISO date string 'YYYY-MM-DD'", isoDate);
  }
  final year = int.parse(match.group(1)!);
  final month = int.parse(match.group(2)!);
  final day = int.parse(match.group(3)!);
  if (month < 1 || month > 12 || day < 1 || day > _daysInMonth(year, month)) {
    throw FormatException('not a real calendar date', isoDate);
  }
  final (hy, hm, hd) = _jdnToHijri(_gregorianToJdn(year, month, day));
  final monthName = hijriMonths[hm - 1];
  return HijriDate(
    year: hy,
    month: hm,
    day: hd,
    monthName: monthName,
    formatted: '$hd $monthName $hy هـ',
  );
}

/// Converts a Hijri date to a Gregorian `YYYY-MM-DD` string.
///
/// Throws [ArgumentError] for out-of-range components.
String hijriToGregorian({
  required int year,
  required int month,
  required int day,
}) {
  if (year < 1) throw ArgumentError('Hijri year must be >= 1');
  if (month < 1 || month > 12) {
    throw ArgumentError('Hijri month must be between 1 and 12');
  }
  if (day < 1 || day > 30) {
    throw ArgumentError('Hijri day must be between 1 and 30');
  }
  final (gy, gm, gd) = _jdnToGregorian(_hijriToJdn(year, month, day));
  return '${gy.toString().padLeft(4, '0')}-'
      '${gm.toString().padLeft(2, '0')}-'
      '${gd.toString().padLeft(2, '0')}';
}
