/// Arabic text helpers: search normalization, slugs, relative time.
library;

import 'utils.dart';

const Map<int, int> _replacements = {
  0x0623: 0x0627, // أ -> ا
  0x0625: 0x0627, // إ -> ا
  0x0622: 0x0627, // آ -> ا
  0x0671: 0x0627, // ٱ -> ا
  0x0629: 0x0647, // ة -> ه
  0x0649: 0x064A, // ى -> ي
  0x0624: 0x0648, // ؤ -> و
  0x0626: 0x064A, // ئ -> ي
};

bool _isRemoved(int rune) =>
    (rune >= 0x064B && rune <= 0x0652) || // diacritics
    rune == 0x0670 || // superscript alef
    rune == 0x0640; // tatweel

/// Normalizes Arabic text for search and comparison.
///
/// Strips diacritics and tatweel, unifies alef forms (أ إ آ ٱ -> ا),
/// ة -> ه, ى -> ي, ؤ -> و, ئ -> ي, converts digits to western, and
/// collapses whitespace. `normalizeArabic('أَحْمَد')` -> `احمد`.
String normalizeArabic(String value) {
  final buffer = StringBuffer();
  for (final rune in value.runes) {
    if (_isRemoved(rune)) continue;
    buffer.writeCharCode(_replacements[rune] ?? rune);
  }
  final western = toEnglishDigitsStr(buffer.toString());
  return western.replaceAll(RegExp(r'\s+'), ' ').trim();
}

/// Builds a URL slug that keeps Arabic letters.
///
/// `arabicSlug('أفضل 10 أدوات!')` -> `افضل-10-ادوات`.
String arabicSlug(String value) {
  final lowered = normalizeArabic(value).toLowerCase();
  final dashed = lowered.replaceAll(RegExp('[^a-z0-9\u0600-\u06FF]+'), '-');
  return dashed.split('-').where((part) => part.isNotEmpty).join('-');
}

// [one, dual past, plural 3-10, singular 11+, dual future]
const List<(int, List<String>)> _relativeUnits = [
  (31536000, ['سنة', 'سنتان', 'سنوات', 'سنة', 'سنتين']),
  (2592000, ['شهر', 'شهران', 'أشهر', 'شهراً', 'شهرين']),
  (604800, ['أسبوع', 'أسبوعان', 'أسابيع', 'أسبوعاً', 'أسبوعين']),
  (86400, ['يوم', 'يومان', 'أيام', 'يوماً', 'يومين']),
  (3600, ['ساعة', 'ساعتان', 'ساعات', 'ساعة', 'ساعتين']),
  (60, ['دقيقة', 'دقيقتان', 'دقائق', 'دقيقة', 'دقيقتين']),
  (1, ['ثانية', 'ثانيتان', 'ثوانٍ', 'ثانية', 'ثانيتين']),
];

/// Describes a moment relative to [now] in Arabic: `منذ ٥ دقائق`.
///
/// [now] defaults to the current time. [digits] is `'arabic'`
/// (default, ٥) or `'western'` (5). Differences under 10 seconds
/// return `الآن`; future dates use `بعد`.
String relativeTimeArabic(
  DateTime date, {
  DateTime? now,
  String digits = 'arabic',
}) {
  final reference = now ?? DateTime.now();
  final diffSeconds =
      reference.difference(date).inMicroseconds / Duration.microsecondsPerSecond;
  final absolute = diffSeconds.abs();
  if (absolute < 10) return 'الآن';

  var count = absolute.floor();
  var forms = _relativeUnits.last.$2;
  for (final (threshold, unitForms) in _relativeUnits) {
    if (absolute >= threshold) {
      count = (absolute / threshold).floor();
      forms = unitForms;
      break;
    }
  }

  final one = forms[0];
  final dualPast = forms[1];
  final plural = forms[2];
  final singular = forms[3];
  final dualFuture = forms[4];
  final number = digits == 'western' ? '$count' : toArabicDigitsStr('$count');

  if (diffSeconds >= 0) {
    if (count == 1) return 'منذ $one';
    if (count == 2) return 'منذ $dualPast';
    if (count <= 10) return 'منذ $number $plural';
    return 'منذ $number $singular';
  }
  if (count == 1) return 'بعد $one';
  if (count == 2) return 'بعد $dualFuture';
  if (count <= 10) return 'بعد $number $plural';
  return 'بعد $number $singular';
}
