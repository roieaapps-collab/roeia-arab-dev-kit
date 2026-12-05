// Extra formatter coverage beyond the shared vectors.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  toArabicDigits, toEnglishDigits, formatPhone, formatIBAN, formatNumber,
  formatCurrency, CURRENCIES,
} from '../../packages/js/src/index.js';

test('digit conversion round-trips and leaves text alone', () => {
  assert.strictEqual(toArabicDigits('Order 42 / 100'), 'Order ٤٢ / ١٠٠');
  assert.strictEqual(toArabicDigits(''), '');
  assert.strictEqual(toEnglishDigits('٤٢'), '42');
  assert.strictEqual(toEnglishDigits('۴۲'), '42');
  assert.strictEqual(toEnglishDigits(toArabicDigits('9876543210')), '9876543210');
  assert.strictEqual(toEnglishDigits(123), '123');
});

test('formatPhone: styles, grouping and invalid passthrough', () => {
  assert.strictEqual(formatPhone('+971501234567', 'intl'), '+971 501 234 567');
  assert.strictEqual(formatPhone('+971501234567', 'local'), '0501 234 567');
  assert.strictEqual(formatPhone('+96551234567', 'local'), '5123 4567');
  assert.strictEqual(formatPhone('+9617123456', 'intl'), '+961 712 3456');
  assert.strictEqual(formatPhone('0512345678'), '+966 512 345 678');
  assert.strictEqual(formatPhone('not-a-phone', 'local'), 'not-a-phone');
  assert.strictEqual(formatPhone('12345'), '12345');
  assert.strictEqual(formatPhone(''), '');
});

test('formatIBAN: grouping edge cases', () => {
  assert.strictEqual(formatIBAN('SA0380000000608010167519'), 'SA03 8000 0000 6080 1016 7519');
  assert.strictEqual(formatIBAN('SA03 8000 0000 6080 1016 7519'), 'SA03 8000 0000 6080 1016 7519');
  assert.strictEqual(formatIBAN(''), '');
  assert.strictEqual(formatIBAN('SA03'), 'SA03');
  assert.strictEqual(formatIBAN('SA038'), 'SA03 8');
});

test('formatNumber: rounding, grouping, arabic digits, errors', () => {
  assert.strictEqual(formatNumber(0), '0.00');
  assert.strictEqual(formatNumber(0.5), '0.50');
  assert.strictEqual(formatNumber(999.999, { decimals: 2 }), '1,000.00');
  assert.strictEqual(formatNumber(1234.567, { decimals: 2 }), '1,234.57');
  assert.strictEqual(formatNumber(1234.564, { decimals: 2 }), '1,234.56');
  assert.strictEqual(formatNumber(-0.5, { decimals: 0 }), '-1');
  assert.strictEqual(formatNumber(42, { decimals: 3 }), '42.000');
  assert.strictEqual(formatNumber(1000000000, { decimals: 0 }), '1,000,000,000');
  assert.strictEqual(formatNumber(1234.5, { digits: 'arabic' }), '١٬٢٣٤٫٥٠');
  assert.strictEqual(formatNumber(-1234.5, { digits: 'arabic' }), '-١٬٢٣٤٫٥٠');
  assert.strictEqual(formatNumber('2500.5'), '2,500.50');
  assert.throws(() => formatNumber(NaN), TypeError);
  assert.throws(() => formatNumber(Infinity), TypeError);
  assert.throws(() => formatNumber(1, { decimals: -1 }), RangeError);
});

test('formatCurrency: defaults, overrides, unknown currency', () => {
  assert.strictEqual(formatCurrency(10.5, 'KWD'), '10.500 د.ك');
  assert.strictEqual(formatCurrency(10.5, 'BHD'), '10.500 د.ب');
  assert.strictEqual(formatCurrency(10.5, 'OMR'), '10.500 ر.ع');
  assert.strictEqual(formatCurrency(10.5, 'JOD'), '10.500 د.أ');
  assert.strictEqual(formatCurrency(10.5, 'QAR'), '10.50 ر.ق');
  assert.strictEqual(formatCurrency(1234.5), '1,234.50 ر.س');
  assert.strictEqual(formatCurrency(1234.5, 'sar'), '1,234.50 ر.س');
  assert.strictEqual(formatCurrency(99.5, 'EGP', { decimals: 0 }), '100 ج.م');
  assert.strictEqual(formatCurrency(99.5, 'EGP', { digits: 'arabic' }), '٩٩٫٥٠ ج.م');
  assert.strictEqual(formatCurrency(-50, 'USD'), '-50.00 $');
  assert.throws(() => formatCurrency(1, 'XXX'), /unknown currency/);
  for (const [code, info] of Object.entries(CURRENCIES)) {
    assert.strictEqual(info.code, code);
    assert.ok(info.symbol.length > 0, code);
  }
});
