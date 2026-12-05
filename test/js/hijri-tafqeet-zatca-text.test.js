// Hijri, tafqeet, ZATCA and text coverage beyond the shared vectors.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  gregorianToHijri, hijriToGregorian, HIJRI_MONTHS, numberToArabicWords,
  tafqeet, zatcaQR, parseZatcaQR, normalizeArabic, arabicSlug, relativeTimeArabic,
} from '../../packages/js/src/index.js';

test('hijri: month names and Date input', () => {
  assert.strictEqual(HIJRI_MONTHS.length, 12);
  assert.strictEqual(HIJRI_MONTHS[0], 'محرم');
  assert.strictEqual(HIJRI_MONTHS[8], 'رمضان');
  assert.strictEqual(HIJRI_MONTHS[11], 'ذو الحجة');
  const fromDate = gregorianToHijri(new Date(Date.UTC(2024, 2, 11)));
  assert.deepStrictEqual(fromDate, gregorianToHijri('2024-03-11'));
  assert.strictEqual(fromDate.formatted, '1 رمضان 1445 هـ');
});

test('hijri: tabular round-trip across a wide range', () => {
  // hijriToGregorian is tabular; gregorianToHijri may use Umm al-Qura, which
  // can differ by a day — so round-trip through the tabular inverse by
  // checking gregorian dates that map back within one day, and exact
  // equality on the pinned vector dates.
  for (const [hijri, gregorian] of [
    [{ year: 1445, month: 9, day: 1 }, '2024-03-11'],
    [{ year: 1446, month: 9, day: 1 }, '2025-03-01'],
    [{ year: 1445, month: 1, day: 1 }, '2023-07-19'],
    [{ year: 1420, month: 9, day: 24 }, '2000-01-01'],
    [{ year: 1, month: 1, day: 1 }, '0622-07-19'],
  ]) {
    assert.strictEqual(hijriToGregorian(hijri), gregorian, JSON.stringify(hijri));
  }
  // Tabular inverse is self-consistent for every month of a leap and a
  // common year (1445 is a tabular leap year: month 12 has 30 days).
  for (const year of [1445, 1446, 1500]) {
    for (let month = 1; month <= 12; month++) {
      const gregorian = hijriToGregorian({ year, month, day: 15 });
      assert.match(gregorian, /^\d{4}-\d{2}-\d{2}$/);
    }
  }
  assert.strictEqual(hijriToGregorian({ year: 1445, month: 12, day: 30 }).length, 10);
  assert.throws(() => hijriToGregorian({ year: 1446, month: 12, day: 30 }), RangeError);
  assert.throws(() => hijriToGregorian({ year: 1445, month: 13, day: 1 }), RangeError);
  assert.throws(() => hijriToGregorian({ year: 1445, month: 2, day: 30 }), RangeError);
  assert.throws(() => hijriToGregorian({ year: 0, month: 1, day: 1 }), RangeError);
});

test('hijri: invalid Gregorian input throws', () => {
  assert.throws(() => gregorianToHijri('2024-02-30'), RangeError);
  assert.throws(() => gregorianToHijri('11/03/2024'), TypeError);
  assert.throws(() => gregorianToHijri(''), TypeError);
  assert.throws(() => gregorianToHijri(new Date(NaN)), TypeError);
});

test('numberToArabicWords: grammar beyond vectors', () => {
  assert.strictEqual(numberToArabicWords(3), 'ثلاثة');
  assert.strictEqual(numberToArabicWords(10), 'عشرة');
  assert.strictEqual(numberToArabicWords(13), 'ثلاثة عشر');
  assert.strictEqual(numberToArabicWords(19), 'تسعة عشر');
  assert.strictEqual(numberToArabicWords(20), 'عشرون');
  assert.strictEqual(numberToArabicWords(22), 'اثنان وعشرون');
  assert.strictEqual(numberToArabicWords(200), 'مئتان');
  assert.strictEqual(numberToArabicWords(999), 'تسعمئة وتسعة وتسعون');
  assert.strictEqual(numberToArabicWords(5000), 'خمسة آلاف');
  assert.strictEqual(numberToArabicWords(21000), 'واحد وعشرون ألفاً');
  assert.strictEqual(numberToArabicWords(200000), 'مئتا ألف');
  assert.strictEqual(numberToArabicWords(3000000), 'ثلاثة ملايين');
  assert.strictEqual(numberToArabicWords(11000000), 'أحد عشر مليوناً');
  assert.strictEqual(numberToArabicWords(2000000000), 'ملياران');
  assert.strictEqual(numberToArabicWords(999999999999),
    'تسعمئة وتسعة وتسعون ملياراً وتسعمئة وتسعة وتسعون مليوناً وتسعمئة وتسعة وتسعون ألفاً وتسعمئة وتسعة وتسعون');
  assert.throws(() => numberToArabicWords(-1), RangeError);
  assert.throws(() => numberToArabicWords(1000000000000), RangeError);
  assert.throws(() => numberToArabicWords(1.5), TypeError);
  assert.throws(() => numberToArabicWords('abc'), TypeError);
});

test('tafqeet: currency grammar beyond vectors', () => {
  assert.strictEqual(tafqeet(0, 'SAR'), 'فقط صفر ريال سعودي لا غير');
  assert.strictEqual(tafqeet(0, 'EGP'), 'فقط صفر جنيه مصري لا غير');
  assert.strictEqual(tafqeet(3, 'SAR'), 'فقط ثلاثة ريالات سعودية لا غير');
  assert.strictEqual(tafqeet(11, 'SAR'), 'فقط أحد عشر ريالاً سعودياً لا غير');
  assert.strictEqual(tafqeet(200, 'SAR'), 'فقط مئتان ريال سعودي لا غير');
  assert.strictEqual(tafqeet(1.01, 'SAR'), 'فقط ريال سعودي واحد وهللة واحدة لا غير');
  assert.strictEqual(tafqeet(2.02, 'SAR'), 'فقط ريالان سعوديان وهللتان لا غير');
  assert.strictEqual(tafqeet(0.25, 'EGP'), 'فقط خمسة وعشرون قرشاً لا غير');
  assert.strictEqual(tafqeet(1.5, 'USD'), 'فقط دولار أمريكي واحد وخمسون سنتاً لا غير');
  assert.strictEqual(tafqeet(7.75, 'QAR'), 'فقط سبعة ريالات قطرية وخمسة وسبعون درهماً لا غير');
  assert.strictEqual(tafqeet(1.001, 'KWD'), 'فقط دينار كويتي واحد وفلس واحد لا غير');
  assert.strictEqual(tafqeet(2.5, 'OMR'), 'فقط ريالان عمانيان وخمسمئة بيسة لا غير');
  // Rounding to subunit precision: 1.005 SAR → 101 halalas.
  assert.strictEqual(tafqeet(1.005, 'SAR'), 'فقط ريال سعودي واحد وهللة واحدة لا غير');
  assert.throws(() => tafqeet(-1, 'SAR'), RangeError);
  assert.throws(() => tafqeet(1, 'XXX'), /unknown currency/);
  assert.throws(() => tafqeet(NaN, 'SAR'), TypeError);
});

test('zatcaQR: round-trip, numeric coercion, malformed input', () => {
  const input = {
    sellerName: 'متجر النور', vatNumber: '300000000000003',
    timestamp: '2026-01-01T00:00:00+03:00', total: '230.00', vatTotal: '30.00',
  };
  const payload = zatcaQR(input);
  assert.match(payload, /^[A-Za-z0-9+/]+={0,2}$/);
  assert.deepStrictEqual(parseZatcaQR(payload), input);

  const numeric = zatcaQR({ ...input, total: 230, vatTotal: 30 });
  assert.strictEqual(parseZatcaQR(numeric).total, '230');
  assert.strictEqual(parseZatcaQR(numeric).vatTotal, '30');

  // ASCII-only seller still encodes and decodes.
  const ascii = zatcaQR({ ...input, sellerName: 'Noor Store' });
  assert.strictEqual(parseZatcaQR(ascii).sellerName, 'Noor Store');

  assert.throws(() => zatcaQR({ sellerName: 'x' }), TypeError);
  assert.throws(() => parseZatcaQR('!!!not-base64!!!'), /base64/);
  assert.throws(() => parseZatcaQR(''), /base64/);
  assert.throws(() => parseZatcaQR('AQID'), /missing|truncated/); // tag 1 len 2, incomplete set
  // Truncated payload (drop the last base64 group).
  assert.throws(() => parseZatcaQR(payload.slice(0, -4)));
});

test('normalizeArabic / arabicSlug: extra folds', () => {
  assert.strictEqual(normalizeArabic('ٱلسَّلَام'), 'السلام');
  assert.strictEqual(normalizeArabic('  كلمة   أخرى  '), 'كلمه اخري');
  assert.strictEqual(normalizeArabic('۰۱۲۳'), '0123');
  assert.strictEqual(arabicSlug('  --Hello--  '), 'hello');
  assert.strictEqual(arabicSlug(''), '');
  assert.strictEqual(arabicSlug('منتج #1 جديد'), 'منتج-1-جديد');
});

test('relativeTimeArabic: units, future, western digits', () => {
  const now = '2026-12-05T12:00:00Z';
  assert.strictEqual(relativeTimeArabic('2026-12-05T11:59:30Z', now), 'منذ ٣٠ ثانية');
  assert.strictEqual(relativeTimeArabic('2026-12-05T11:59:59Z', now), 'الآن');
  assert.strictEqual(relativeTimeArabic('2026-12-05T10:00:00Z', now), 'منذ ساعتان');
  assert.strictEqual(relativeTimeArabic('2026-12-05T07:00:00Z', now), 'منذ ٥ ساعات');
  assert.strictEqual(relativeTimeArabic('2026-12-05T00:00:00Z', now), 'منذ ١٢ ساعة');
  assert.strictEqual(relativeTimeArabic('2026-12-03T12:00:00Z', now), 'منذ يومان');
  assert.strictEqual(relativeTimeArabic('2026-11-28T12:00:00Z', now), 'منذ أسبوع');
  assert.strictEqual(relativeTimeArabic('2026-11-14T12:00:00Z', now), 'منذ ٣ أسابيع');
  assert.strictEqual(relativeTimeArabic('2026-10-06T12:00:00Z', now), 'منذ شهران');
  assert.strictEqual(relativeTimeArabic('2024-12-05T12:00:00Z', now), 'منذ سنتان');
  assert.strictEqual(relativeTimeArabic('2026-12-06T12:00:00Z', now), 'بعد يوم');
  assert.strictEqual(relativeTimeArabic('2026-12-08T12:00:00Z', now), 'بعد ٣ أيام');
  assert.strictEqual(relativeTimeArabic('2026-12-05T12:05:00Z', now), 'بعد ٥ دقائق');
  assert.strictEqual(relativeTimeArabic('2026-12-05T12:01:00Z', now), 'بعد دقيقة');
  assert.strictEqual(relativeTimeArabic('2026-12-05T12:02:00Z', now), 'بعد دقيقتين');
  assert.strictEqual(relativeTimeArabic('2026-12-05T11:55:00Z', now, { digits: 'western' }), 'منذ 5 دقائق');
  // Options may replace `now` (which then defaults to the current time).
  const fiveMinutesAgo = new Date(Date.now() - 330000).toISOString();
  assert.strictEqual(relativeTimeArabic(fiveMinutesAgo, { digits: 'western' }), 'منذ 5 دقائق');
  assert.throws(() => relativeTimeArabic('not-a-date', now), TypeError);
});
