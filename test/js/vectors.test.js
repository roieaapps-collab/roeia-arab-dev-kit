// Shared parity vectors — every port (JS, PHP, Python, Dart) must pass these.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  isSaudiPhone, isEgyptPhone, validateArabPhone, validateIBAN, isSaudiIBAN,
  isSaudiVAT, isSaudiCR, parseSaudiID, parseEgyptNationalID,
  toArabicDigits, toEnglishDigits, formatPhone, formatIBAN, formatNumber,
  formatCurrency, gregorianToHijri, hijriToGregorian, numberToArabicWords,
  tafqeet, zatcaQR, parseZatcaQR, normalizeArabic, arabicSlug, relativeTimeArabic,
} from '../../packages/js/src/index.js';

const vectors = JSON.parse(readFileSync(new URL('../vectors.json', import.meta.url), 'utf8'));

test('vectors: saudiPhone', () => {
  for (const { input, expected } of vectors.saudiPhone) {
    assert.strictEqual(isSaudiPhone(input), expected, `isSaudiPhone(${JSON.stringify(input)})`);
  }
});

test('vectors: egyptPhone', () => {
  for (const { input, expected } of vectors.egyptPhone) {
    assert.strictEqual(isEgyptPhone(input), expected, `isEgyptPhone(${JSON.stringify(input)})`);
  }
});

test('vectors: arabPhone', () => {
  for (const { input, expected } of vectors.arabPhone) {
    assert.deepStrictEqual(validateArabPhone(input), expected, `validateArabPhone(${JSON.stringify(input)})`);
  }
});

test('vectors: iban', () => {
  for (const { input, expected } of vectors.iban) {
    assert.deepStrictEqual(validateIBAN(input), expected, `validateIBAN(${JSON.stringify(input)})`);
  }
});

test('vectors: saudiIBAN', () => {
  for (const { input, expected } of vectors.saudiIBAN) {
    assert.strictEqual(isSaudiIBAN(input), expected, `isSaudiIBAN(${JSON.stringify(input)})`);
  }
});

test('vectors: saudiVAT', () => {
  for (const { input, expected } of vectors.saudiVAT) {
    assert.strictEqual(isSaudiVAT(input), expected, `isSaudiVAT(${JSON.stringify(input)})`);
  }
});

test('vectors: saudiCR', () => {
  for (const { input, expected } of vectors.saudiCR) {
    assert.strictEqual(isSaudiCR(input), expected, `isSaudiCR(${JSON.stringify(input)})`);
  }
});

test('vectors: saudiID', () => {
  for (const { input, expected } of vectors.saudiID) {
    assert.deepStrictEqual(parseSaudiID(input), expected, `parseSaudiID(${JSON.stringify(input)})`);
  }
});

test('vectors: egyptNationalID', () => {
  for (const { input, expected } of vectors.egyptNationalID) {
    assert.deepStrictEqual(
      parseEgyptNationalID(input), expected, `parseEgyptNationalID(${JSON.stringify(input)})`,
    );
  }
});

test('vectors: arabicDigits', () => {
  for (const { input, expected } of vectors.arabicDigits) {
    assert.strictEqual(toArabicDigits(input), expected, `toArabicDigits(${JSON.stringify(input)})`);
  }
});

test('vectors: englishDigits', () => {
  for (const { input, expected } of vectors.englishDigits) {
    assert.strictEqual(toEnglishDigits(input), expected, `toEnglishDigits(${JSON.stringify(input)})`);
  }
});

test('vectors: formatPhone', () => {
  for (const { input, style, expected } of vectors.formatPhone) {
    assert.strictEqual(
      formatPhone(input, style), expected, `formatPhone(${JSON.stringify(input)}, ${style})`,
    );
  }
});

test('vectors: formatIBAN', () => {
  for (const { input, expected } of vectors.formatIBAN) {
    assert.strictEqual(formatIBAN(input), expected, `formatIBAN(${JSON.stringify(input)})`);
  }
});

test('vectors: formatNumber', () => {
  for (const { input, digits, decimals, expected } of vectors.formatNumber) {
    assert.strictEqual(
      formatNumber(input, { digits, decimals }), expected,
      `formatNumber(${input}, ${digits}, ${decimals})`,
    );
  }
});

test('vectors: formatCurrency', () => {
  for (const { amount, currency, digits, expected } of vectors.formatCurrency) {
    assert.strictEqual(
      formatCurrency(amount, currency, { digits }), expected,
      `formatCurrency(${amount}, ${currency}, ${digits})`,
    );
  }
});

test('vectors: gregorianToHijri', () => {
  for (const { input, expected } of vectors.gregorianToHijri) {
    assert.deepStrictEqual(gregorianToHijri(input), expected, `gregorianToHijri(${input})`);
  }
});

test('vectors: hijriToGregorian', () => {
  for (const { input, expected } of vectors.hijriToGregorian) {
    assert.strictEqual(
      hijriToGregorian(input), expected, `hijriToGregorian(${JSON.stringify(input)})`,
    );
  }
});

test('vectors: numberToArabicWords', () => {
  for (const { input, expected } of vectors.numberToArabicWords) {
    assert.strictEqual(numberToArabicWords(input), expected, `numberToArabicWords(${input})`);
  }
});

test('vectors: tafqeet', () => {
  for (const { amount, currency, expected } of vectors.tafqeet) {
    assert.strictEqual(tafqeet(amount, currency), expected, `tafqeet(${amount}, ${currency})`);
  }
});

test('vectors: zatcaQR + round-trip', () => {
  for (const { input, expected } of vectors.zatcaQR) {
    assert.strictEqual(zatcaQR(input), expected, 'zatcaQR(vector)');
    assert.deepStrictEqual(parseZatcaQR(expected), {
      sellerName: input.sellerName,
      vatNumber: input.vatNumber,
      timestamp: input.timestamp,
      total: input.total,
      vatTotal: input.vatTotal,
    }, 'parseZatcaQR(vector)');
  }
});

test('vectors: normalizeArabic', () => {
  for (const { input, expected } of vectors.normalizeArabic) {
    assert.strictEqual(normalizeArabic(input), expected, `normalizeArabic(${JSON.stringify(input)})`);
  }
});

test('vectors: arabicSlug', () => {
  for (const { input, expected } of vectors.arabicSlug) {
    assert.strictEqual(arabicSlug(input), expected, `arabicSlug(${JSON.stringify(input)})`);
  }
});

test('vectors: relativeTime', () => {
  for (const { date, now, expected } of vectors.relativeTime) {
    assert.strictEqual(
      relativeTimeArabic(date, now), expected, `relativeTimeArabic(${date}, ${now})`,
    );
  }
});
