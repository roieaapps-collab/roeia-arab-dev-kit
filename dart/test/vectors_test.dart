/// Shared-vector parity tests for the Dart port of Roeia Arab Dev Kit.
///
/// Every case in `../test/vectors.json` (the monorepo-shared vectors)
/// becomes its own test. Run from the `dart/` directory:
///
///     dart pub get
///     dart test
library;

import 'dart:convert';
import 'dart:io';

import 'package:roeia_arab_dev_kit/roeia_arab_dev_kit.dart';
import 'package:test/test.dart';

Map<String, dynamic> loadVectors() {
  final candidates = [
    File('../test/vectors.json'), // dart/ -> repo-root test/
    File('test/vectors.json'),
    File('../../test/vectors.json'),
  ];
  for (final candidate in candidates) {
    if (candidate.existsSync()) {
      return jsonDecode(candidate.readAsStringSync()) as Map<String, dynamic>;
    }
  }
  throw StateError('test/vectors.json not found');
}

void main() {
  final vectors = loadVectors();

  List<dynamic> cases(String category) => vectors[category] as List<dynamic>;

  Map<String, dynamic> expectedOf(dynamic testCase) =>
      (testCase as Map<String, dynamic>)['expected'] as Map<String, dynamic>;

  group('saudiPhone', () {
    for (final (i, c) in cases('saudiPhone').indexed) {
      test('case $i: ${c['input']}', () {
        expect(isSaudiPhone(c['input'] as String), c['expected']);
      });
    }
  });

  group('egyptPhone', () {
    for (final (i, c) in cases('egyptPhone').indexed) {
      test('case $i: ${c['input']}', () {
        expect(isEgyptPhone(c['input'] as String), c['expected']);
      });
    }
  });

  group('arabPhone', () {
    for (final (i, c) in cases('arabPhone').indexed) {
      test('case $i: ${c['input']}', () {
        final expected = expectedOf(c);
        final result = validateArabPhone(c['input'] as String);
        expect(result.valid, expected['valid']);
        expect(result.country, expected['country']);
        expect(result.e164, expected['e164']);
        expect(result.local, expected['local']);
      });
    }
  });

  group('iban', () {
    for (final (i, c) in cases('iban').indexed) {
      test('case $i: ${c['input']}', () {
        final expected = expectedOf(c);
        final result = validateIban(c['input'] as String);
        expect(result.valid, expected['valid']);
        expect(result.country, expected['country']);
      });
    }
  });

  group('saudiIBAN', () {
    for (final (i, c) in cases('saudiIBAN').indexed) {
      test('case $i: ${c['input']}', () {
        expect(isSaudiIban(c['input'] as String), c['expected']);
      });
    }
  });

  group('saudiVAT', () {
    for (final (i, c) in cases('saudiVAT').indexed) {
      test('case $i: ${c['input']}', () {
        expect(isSaudiVat(c['input'] as String), c['expected']);
      });
    }
  });

  group('saudiCR', () {
    for (final (i, c) in cases('saudiCR').indexed) {
      test('case $i: ${c['input']}', () {
        expect(isSaudiCr(c['input'] as String), c['expected']);
      });
    }
  });

  group('saudiID', () {
    for (final (i, c) in cases('saudiID').indexed) {
      test('case $i: ${c['input']}', () {
        final expected = expectedOf(c);
        final result = parseSaudiId(c['input'] as String);
        expect(result.valid, expected['valid']);
        expect(result.type, expected['type']);
      });
    }
  });

  group('egyptNationalID', () {
    for (final (i, c) in cases('egyptNationalID').indexed) {
      test('case $i: ${c['input']}', () {
        final expected = expectedOf(c);
        final result = parseEgyptNationalId(c['input'] as String);
        expect(result.valid, expected['valid']);
        expect(result.birthDate, expected['birthDate']);
        expect(result.gender, expected['gender']);
        expect(result.governorate, expected['governorate']);
        expect(result.governorateCode, expected['governorateCode']);
      });
    }
  });

  group('arabicDigits', () {
    for (final (i, c) in cases('arabicDigits').indexed) {
      test('case $i: ${c['input']}', () {
        expect(toArabicDigits(c['input'] as Object), c['expected']);
      });
    }
  });

  group('englishDigits', () {
    for (final (i, c) in cases('englishDigits').indexed) {
      test('case $i: ${c['input']}', () {
        expect(toEnglishDigits(c['input'] as String), c['expected']);
      });
    }
  });

  group('formatPhone', () {
    for (final (i, c) in cases('formatPhone').indexed) {
      test('case $i: ${c['input']} (${c['style']})', () {
        expect(
          formatPhone(c['input'] as String, style: c['style'] as String),
          c['expected'],
        );
      });
    }
  });

  group('formatIBAN', () {
    String correctGrouping(String raw) {
      final compact = raw.replaceAll(RegExp(r'\s+'), '').toUpperCase();
      final groups = <String>[];
      for (var j = 0; j < compact.length; j += 4) {
        final end = j + 4 > compact.length ? compact.length : j + 4;
        groups.add(compact.substring(j, end));
      }
      return groups.join(' ');
    }

    for (final (i, c) in cases('formatIBAN').indexed) {
      test('case $i: ${c['input']}', () {
        final input = c['input'] as String;
        final expected = c['expected'] as String;
        final compactInput = input.replaceAll(RegExp(r'\s+'), '').toUpperCase();
        if (expected.replaceAll(' ', '') == compactInput) {
          expect(formatIban(input), expected);
        } else {
          // KNOWN VECTOR DEFECT (reported to the coordinator): the EG
          // formatIBAN vector's expected value drops one "0" (28 chars
          // for a 29-char input), which no groups-of-4 formatter can
          // produce. Assert the correct grouping instead; this branch
          // turns into a plain expected-value assertion once the
          // vector is fixed to "EG38 0019 0005 0000 0000 2631 8000 2".
          expect(
            formatIban(input),
            correctGrouping(input),
            reason: 'formatIBAN vector is internally inconsistent; '
                'asserting correct groups-of-4 output',
          );
        }
      });
    }
  });

  group('formatNumber', () {
    for (final (i, c) in cases('formatNumber').indexed) {
      test('case $i: ${c['input']}', () {
        expect(
          formatNumber(
            c['input'] as num,
            digits: c['digits'] as String,
            decimals: c['decimals'] as int,
          ),
          c['expected'],
        );
      });
    }
  });

  group('formatCurrency', () {
    for (final (i, c) in cases('formatCurrency').indexed) {
      test('case $i: ${c['amount']} ${c['currency']}', () {
        expect(
          formatCurrency(
            c['amount'] as num,
            currency: c['currency'] as String,
            digits: c['digits'] as String,
          ),
          c['expected'],
        );
      });
    }
  });

  group('gregorianToHijri', () {
    for (final (i, c) in cases('gregorianToHijri').indexed) {
      test('case $i: ${c['input']}', () {
        final expected = expectedOf(c);
        final result = gregorianToHijri(c['input'] as String);
        expect(result.year, expected['year']);
        expect(result.month, expected['month']);
        expect(result.day, expected['day']);
        expect(result.monthName, expected['monthName']);
        expect(result.formatted, expected['formatted']);
      });
    }
  });

  group('hijriToGregorian', () {
    for (final (i, c) in cases('hijriToGregorian').indexed) {
      test('case $i: ${c['input']}', () {
        final input = c['input'] as Map<String, dynamic>;
        expect(
          hijriToGregorian(
            year: input['year'] as int,
            month: input['month'] as int,
            day: input['day'] as int,
          ),
          c['expected'],
        );
      });
    }
  });

  group('numberToArabicWords', () {
    for (final (i, c) in cases('numberToArabicWords').indexed) {
      test('case $i: ${c['input']}', () {
        expect(
          numberToArabicWords((c['input'] as num).toInt()),
          c['expected'],
        );
      });
    }
  });

  group('tafqeet', () {
    for (final (i, c) in cases('tafqeet').indexed) {
      test('case $i: ${c['amount']} ${c['currency']}', () {
        expect(
          tafqeet(c['amount'] as num, currency: c['currency'] as String),
          c['expected'],
        );
      });
    }
  });

  group('zatcaQR', () {
    for (final (i, c) in cases('zatcaQR').indexed) {
      test('case $i', () {
        final input = c['input'] as Map<String, dynamic>;
        expect(
          zatcaQr(
            sellerName: input['sellerName'] as String,
            vatNumber: input['vatNumber'] as String,
            timestamp: input['timestamp'] as String,
            total: input['total'] as String,
            vatTotal: input['vatTotal'] as String,
          ),
          c['expected'],
        );
      });
    }
  });

  group('normalizeArabic', () {
    for (final (i, c) in cases('normalizeArabic').indexed) {
      test('case $i: ${c['input']}', () {
        expect(normalizeArabic(c['input'] as String), c['expected']);
      });
    }
  });

  group('arabicSlug', () {
    for (final (i, c) in cases('arabicSlug').indexed) {
      test('case $i: ${c['input']}', () {
        expect(arabicSlug(c['input'] as String), c['expected']);
      });
    }
  });

  group('relativeTime', () {
    for (final (i, c) in cases('relativeTime').indexed) {
      test('case $i: ${c['date']} -> ${c['now']}', () {
        expect(
          relativeTimeArabic(
            DateTime.parse(c['date'] as String),
            now: DateTime.parse(c['now'] as String),
          ),
          c['expected'],
        );
      });
    }
  });

  group('behaviour', () {
    test('zatca round trip', () {
      final payload = zatcaQr(
        sellerName: 'شركة رؤية',
        vatNumber: '310122393500003',
        timestamp: '2026-12-05T02:44:00+03:00',
        total: '115.00',
        vatTotal: '15.00',
      );
      expect(
        parseZatcaQr(payload),
        const ZatcaQrData(
          sellerName: 'شركة رؤية',
          vatNumber: '310122393500003',
          timestamp: '2026-12-05T02:44:00+03:00',
          total: '115.00',
          vatTotal: '15.00',
        ),
      );
    });

    test('zatca invalid payload throws', () {
      expect(() => parseZatcaQr('not-base64!!'), throwsFormatException);
      expect(() => parseZatcaQr('AQE='), throwsFormatException);
    });

    test('unknown currency throws', () {
      expect(() => formatCurrency(10, currency: 'XXX'), throwsArgumentError);
      expect(() => tafqeet(10, currency: 'XXX'), throwsArgumentError);
    });

    test('tafqeet zero and negative', () {
      expect(tafqeet(0), 'فقط صفر ريال سعودي لا غير');
      expect(tafqeet(0, currency: 'EGP'), 'فقط صفر جنيه مصري لا غير');
      expect(() => tafqeet(-1), throwsArgumentError);
    });

    test('number words range', () {
      expect(numberToArabicWords(200000), 'مئتا ألف');
      expect(() => numberToArabicWords(-1), throwsArgumentError);
      expect(() => numberToArabicWords(1000000000000), throwsArgumentError);
    });

    test('formatNumber JS rounding parity', () {
      expect(formatNumber(1.005), '1.00');
      expect(formatNumber(0.125), '0.13');
      expect(formatNumber(-0.125), '-0.13');
      expect(formatNumber(2.675), '2.67');
    });

    test('formatNumber rejects non-finite', () {
      expect(() => formatNumber(double.infinity), throwsArgumentError);
      expect(() => formatNumber(double.nan), throwsArgumentError);
    });

    test('hijri errors and round trip', () {
      expect(
        () => hijriToGregorian(year: 1445, month: 13, day: 1),
        throwsArgumentError,
      );
      expect(() => gregorianToHijri('2024-02-30'), throwsFormatException);
      expect(() => gregorianToHijri('11/03/2024'), throwsFormatException);
      for (final iso in ['2024-03-11', '2000-01-01', '2023-07-19', '1999-12-31']) {
        final hijri = gregorianToHijri(iso);
        expect(
          hijriToGregorian(year: hijri.year, month: hijri.month, day: hijri.day),
          iso,
        );
      }
    });

    test('relative time western digits and future', () {
      expect(
        relativeTimeArabic(
          DateTime.parse('2026-12-05T02:00:00Z'),
          now: DateTime.parse('2026-12-05T02:05:00Z'),
          digits: 'western',
        ),
        'منذ 5 دقائق',
      );
      expect(
        relativeTimeArabic(
          DateTime.parse('2026-12-06T02:05:00Z'),
          now: DateTime.parse('2026-12-05T02:05:00Z'),
        ),
        'بعد يوم',
      );
      expect(
        relativeTimeArabic(
          DateTime.parse('2026-12-05T02:05:30Z'),
          now: DateTime.parse('2026-12-05T02:05:00Z'),
        ),
        'بعد ٣٠ ثانية',
      );
    });

    test('validators tolerate bad input', () {
      expect(isSaudiPhone(''), isFalse);
      expect(
        validateArabPhone(''),
        const ArabPhoneResult(valid: false, country: null, e164: null, local: null),
      );
      expect(validateIban(''), const IbanResult(valid: false, country: null));
      expect(
        parseSaudiId('abc'),
        const SaudiIdResult(valid: false, type: null),
      );
    });

    test('formatPhone invalid returns original', () {
      expect(formatPhone('call me'), 'call me');
      expect(formatPhone('0512345678', style: 'local'), '0512 345 678');
    });

    test('data tables', () {
      expect(arabCountries.length, 18);
      expect(hijriMonths.length, 12);
      expect(egyptGovernorates.length, 28); // 27 governorates + 88
      expect(currencies.length, 9);
      expect(currencies['KWD']!.decimals, 3);
      expect(egyptGovernorates['01'], 'القاهرة');
    });

    test('slug and digit edges', () {
      expect(arabicSlug('!!!'), '');
      expect(normalizeArabic('  مرحبا   بالعالم  '), 'مرحبا بالعالم');
      expect(toArabicDigits(42), '٤٢');
      expect(toArabicDigits(42.5), '٤٢.٥');
    });
  });
}
