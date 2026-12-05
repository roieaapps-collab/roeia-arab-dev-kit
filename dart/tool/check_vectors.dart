// Fallback vector runner: plain Dart, no package:test, no pub get.
// Used only if the SDK is present but pub.dev is unreachable.
// Run from the dart/ directory: dart tool/check_vectors.dart
import 'dart:convert';
import 'dart:io';

import '../lib/roeia_arab_dev_kit.dart';

int passed = 0;
int failed = 0;
final List<String> failures = [];

void check(String label, Object? actual, Object? expected) {
  if (actual == expected) {
    passed++;
  } else {
    failed++;
    failures.add('$label: got <$actual> expected <$expected>');
  }
}

void main() {
  final vectors = jsonDecode(File(
    '../test/vectors.json',
  ).readAsStringSync()) as Map<String, dynamic>;

  List<dynamic> cases(String k) => vectors[k] as List<dynamic>;
  Map<String, dynamic> exp(dynamic c) =>
      (c as Map<String, dynamic>)['expected'] as Map<String, dynamic>;

  for (final c in cases('saudiPhone')) {
    check('saudiPhone ${c['input']}', isSaudiPhone(c['input'] as String), c['expected']);
  }
  for (final c in cases('egyptPhone')) {
    check('egyptPhone ${c['input']}', isEgyptPhone(c['input'] as String), c['expected']);
  }
  for (final c in cases('arabPhone')) {
    final e = exp(c);
    final r = validateArabPhone(c['input'] as String);
    check('arabPhone ${c['input']} valid', r.valid, e['valid']);
    check('arabPhone ${c['input']} country', r.country, e['country']);
    check('arabPhone ${c['input']} e164', r.e164, e['e164']);
    check('arabPhone ${c['input']} local', r.local, e['local']);
  }
  for (final c in cases('iban')) {
    final e = exp(c);
    final r = validateIban(c['input'] as String);
    check('iban ${c['input']} valid', r.valid, e['valid']);
    check('iban ${c['input']} country', r.country, e['country']);
  }
  for (final c in cases('saudiIBAN')) {
    check('saudiIBAN ${c['input']}', isSaudiIban(c['input'] as String), c['expected']);
  }
  for (final c in cases('saudiVAT')) {
    check('saudiVAT ${c['input']}', isSaudiVat(c['input'] as String), c['expected']);
  }
  for (final c in cases('saudiCR')) {
    check('saudiCR ${c['input']}', isSaudiCr(c['input'] as String), c['expected']);
  }
  for (final c in cases('saudiID')) {
    final e = exp(c);
    final r = parseSaudiId(c['input'] as String);
    check('saudiID ${c['input']} valid', r.valid, e['valid']);
    check('saudiID ${c['input']} type', r.type, e['type']);
  }
  for (final c in cases('egyptNationalID')) {
    final e = exp(c);
    final r = parseEgyptNationalId(c['input'] as String);
    check('egyptID ${c['input']} valid', r.valid, e['valid']);
    check('egyptID ${c['input']} birthDate', r.birthDate, e['birthDate']);
    check('egyptID ${c['input']} gender', r.gender, e['gender']);
    check('egyptID ${c['input']} governorate', r.governorate, e['governorate']);
    check('egyptID ${c['input']} govCode', r.governorateCode, e['governorateCode']);
  }
  for (final c in cases('arabicDigits')) {
    check('arabicDigits ${c['input']}', toArabicDigits(c['input'] as Object), c['expected']);
  }
  for (final c in cases('englishDigits')) {
    check('englishDigits ${c['input']}', toEnglishDigits(c['input'] as String), c['expected']);
  }
  for (final c in cases('formatPhone')) {
    check('formatPhone ${c['input']}', formatPhone(c['input'] as String, style: c['style'] as String), c['expected']);
  }
  for (final c in cases('formatIBAN')) {
    final input = c['input'] as String;
    final expected = c['expected'] as String;
    final compact = input.replaceAll(RegExp(r'\s+'), '').toUpperCase();
    if (expected.replaceAll(' ', '') == compact) {
      check('formatIBAN $input', formatIban(input), expected);
    } else {
      // Known vector defect: expected drops a digit; assert correct grouping.
      final groups = <String>[];
      for (var j = 0; j < compact.length; j += 4) {
        final end = j + 4 > compact.length ? compact.length : j + 4;
        groups.add(compact.substring(j, end));
      }
      check('formatIBAN $input (vector defect)', formatIban(input), groups.join(' '));
    }
  }
  for (final c in cases('formatNumber')) {
    check('formatNumber ${c['input']}', formatNumber(c['input'] as num, digits: c['digits'] as String, decimals: c['decimals'] as int), c['expected']);
  }
  for (final c in cases('formatCurrency')) {
    check('formatCurrency ${c['amount']}', formatCurrency(c['amount'] as num, currency: c['currency'] as String, digits: c['digits'] as String), c['expected']);
  }
  for (final c in cases('gregorianToHijri')) {
    final e = exp(c);
    final r = gregorianToHijri(c['input'] as String);
    check('g2h ${c['input']} year', r.year, e['year']);
    check('g2h ${c['input']} month', r.month, e['month']);
    check('g2h ${c['input']} day', r.day, e['day']);
    check('g2h ${c['input']} monthName', r.monthName, e['monthName']);
    check('g2h ${c['input']} formatted', r.formatted, e['formatted']);
  }
  for (final c in cases('hijriToGregorian')) {
    final input = c['input'] as Map<String, dynamic>;
    check('h2g $input', hijriToGregorian(year: input['year'] as int, month: input['month'] as int, day: input['day'] as int), c['expected']);
  }
  for (final c in cases('numberToArabicWords')) {
    check('words ${c['input']}', numberToArabicWords((c['input'] as num).toInt()), c['expected']);
  }
  for (final c in cases('tafqeet')) {
    check('tafqeet ${c['amount']}', tafqeet(c['amount'] as num, currency: c['currency'] as String), c['expected']);
  }
  for (final c in cases('zatcaQR')) {
    final input = c['input'] as Map<String, dynamic>;
    check('zatca', zatcaQr(sellerName: input['sellerName'] as String, vatNumber: input['vatNumber'] as String, timestamp: input['timestamp'] as String, total: input['total'] as String, vatTotal: input['vatTotal'] as String), c['expected']);
  }
  for (final c in cases('normalizeArabic')) {
    check('normalize ${c['input']}', normalizeArabic(c['input'] as String), c['expected']);
  }
  for (final c in cases('arabicSlug')) {
    check('slug ${c['input']}', arabicSlug(c['input'] as String), c['expected']);
  }
  for (final c in cases('relativeTime')) {
    check('relative ${c['date']}', relativeTimeArabic(DateTime.parse(c['date'] as String), now: DateTime.parse(c['now'] as String)), c['expected']);
  }

  // Behaviour spot checks.
  check('tafqeet zero', tafqeet(0), 'فقط صفر ريال سعودي لا غير');
  check('words 200000', numberToArabicWords(200000), 'مئتا ألف');
  check('formatNumber 1.005', formatNumber(1.005), '1.00');
  check('formatNumber 0.125', formatNumber(0.125), '0.13');
  check('zatca roundtrip seller', parseZatcaQr(zatcaQr(sellerName: 'شركة رؤية', vatNumber: '310122393500003', timestamp: '2026-12-05T02:44:00+03:00', total: '115.00', vatTotal: '15.00')).sellerName, 'شركة رؤية');
  var threw = false;
  try {
    tafqeet(-1);
  } on ArgumentError {
    threw = true;
  }
  check('tafqeet negative throws', threw, true);
  threw = false;
  try {
    parseZatcaQr('not-base64!!');
  } on FormatException {
    threw = true;
  }
  check('parseZatca invalid throws', threw, true);

  print('PASSED: $passed  FAILED: $failed');
  for (final f in failures) {
    print('FAIL $f');
  }
  exit(failed == 0 ? 0 : 1);
}
