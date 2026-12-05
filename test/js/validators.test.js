// Extra validator coverage beyond the shared vectors.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  isSaudiPhone, isEgyptPhone, validateArabPhone, validateIBAN, isSaudiIBAN,
  isSaudiVAT, isSaudiCR, parseSaudiID, parseEgyptNationalID, ARAB_COUNTRIES,
  EGYPT_GOVERNORATES, IBAN_LENGTHS,
} from '../../packages/js/src/index.js';

test('isSaudiPhone: punctuation and bare 966 forms', () => {
  assert.strictEqual(isSaudiPhone('(05) 1234-5678'), true);
  assert.strictEqual(isSaudiPhone('966512345678'), true);
  assert.strictEqual(isSaudiPhone('+966 512 345 678'), true);
  assert.strictEqual(isSaudiPhone(null), false);
  assert.strictEqual(isSaudiPhone(undefined), false);
  assert.strictEqual(isSaudiPhone('05123456789'), false);
  assert.strictEqual(isSaudiPhone('abcdefghij'), false);
});

test('isEgyptPhone: bare NSN and wrong prefixes', () => {
  assert.strictEqual(isEgyptPhone('1012345678'), true);
  assert.strictEqual(isEgyptPhone('01412345678'), false);
  assert.strictEqual(isEgyptPhone('+201512345678'), true);
  assert.strictEqual(isEgyptPhone(''), false);
});

test('validateArabPhone: every supported country round-trips', () => {
  const samples = {
    SA: '+966512345678', EG: '+201012345678', AE: '+971501234567',
    KW: '+96551234567', QA: '+97455123456', BH: '+97336123456',
    OM: '+96891234567', JO: '+962791234567', MA: '+212612345678',
    DZ: '+213512345678', TN: '+21651234567', IQ: '+9647712345678',
    LB: '+9617123456', PS: '+970591234567', SY: '+963912345678',
    YE: '+967712345678', SD: '+249912345678', LY: '+218912345678',
  };
  for (const country of ARAB_COUNTRIES) {
    const result = validateArabPhone(samples[country.code]);
    assert.strictEqual(result.valid, true, country.code);
    assert.strictEqual(result.country, country.code, country.code);
    assert.strictEqual(result.e164, samples[country.code], country.code);
    const localExpected = (country.trunk ? '0' : '') + samples[country.code].slice(1 + country.dial.length);
    assert.strictEqual(result.local, localExpected, country.code);
  }
});

test('validateArabPhone: local forms and 00 prefix', () => {
  assert.deepStrictEqual(validateArabPhone('0791234567'), {
    valid: true, country: 'JO', e164: '+962791234567', local: '0791234567',
  });
  assert.deepStrictEqual(validateArabPhone('00966512345678'), {
    valid: true, country: 'SA', e164: '+966512345678', local: '0512345678',
  });
  assert.deepStrictEqual(validateArabPhone('51234567'), {
    valid: true, country: 'KW', e164: '+96551234567', local: '51234567',
  });
  assert.deepStrictEqual(validateArabPhone('+999123456'), {
    valid: false, country: null, e164: null, local: null,
  });
  assert.deepStrictEqual(validateArabPhone(''), {
    valid: false, country: null, e164: null, local: null,
  });
  assert.deepStrictEqual(validateArabPhone(null), {
    valid: false, country: null, e164: null, local: null,
  });
  // Right dial code, wrong mobile prefix → invalid, not reassigned.
  assert.strictEqual(validateArabPhone('+966412345678').valid, false);
  // Arabic digits work everywhere.
  assert.strictEqual(validateArabPhone('٠٥١٢٣٤٥٦٧٨').country, 'SA');
});

test('validateIBAN: edge cases', () => {
  assert.deepStrictEqual(validateIBAN(''), { valid: false, country: null });
  assert.deepStrictEqual(validateIBAN('SA03'), { valid: false, country: 'SA' });
  assert.deepStrictEqual(validateIBAN('DE89370400440532013000'), { valid: false, country: null });
  assert.deepStrictEqual(validateIBAN('sa03 8000 0000 6080 1016 7519'), { valid: true, country: 'SA' });
  assert.strictEqual(isSaudiIBAN('AE070331234567890123456'), false);
  // Every table entry has a sane length.
  for (const [code, length] of Object.entries(IBAN_LENGTHS)) {
    assert.ok(length >= 15 && length <= 34, code);
  }
});

test('isSaudiVAT / isSaudiCR: spaces and digits', () => {
  assert.strictEqual(isSaudiVAT('3101 2239 3500 003'), true);
  assert.strictEqual(isSaudiVAT('310122393500003 '), true);
  assert.strictEqual(isSaudiVAT('31012239350000'), false);
  assert.strictEqual(isSaudiCR('١٠١٠١٢٣٤٥٦'), true);
  assert.strictEqual(isSaudiCR(1010123456), true);
});

test('parseSaudiID: Luhn and type detection', () => {
  assert.deepStrictEqual(parseSaudiID('1234567897'), { valid: true, type: 'citizen' });
  assert.deepStrictEqual(parseSaudiID('2345678912'), { valid: true, type: 'resident' });
  assert.deepStrictEqual(parseSaudiID('1234567898'), { valid: false, type: null });
  assert.deepStrictEqual(parseSaudiID('123456789'), { valid: false, type: null });
  assert.deepStrictEqual(parseSaudiID(''), { valid: false, type: null });
  assert.deepStrictEqual(parseSaudiID('١٢٣٤٥٦٧٨٩٧'), { valid: true, type: 'citizen' });
});

test('parseEgyptNationalID: leap years, governorates, gender', () => {
  // 2000-02-29 is a real leap day; governorate 88 = outside Egypt.
  const leap = parseEgyptNationalID('30002298812315');
  assert.strictEqual(leap.valid, true);
  assert.strictEqual(leap.birthDate, '2000-02-29');
  assert.strictEqual(leap.governorate, 'خارج الجمهورية');
  // 1900-02-29 is NOT a real date (1900 is not a leap year).
  assert.strictEqual(parseEgyptNationalID('20002290112315').valid, false);
  // Female (even 13th digit), South Sinai 35.
  const female = parseEgyptNationalID('29506303545628');
  assert.strictEqual(female.valid, true);
  assert.strictEqual(female.gender, 'female');
  assert.strictEqual(female.governorate, 'جنوب سيناء');
  assert.strictEqual(female.birthDate, '1995-06-30');
  // Every governorate in the table parses.
  for (const code of Object.keys(EGYPT_GOVERNORATES)) {
    const id = '2900515' + code + '12315';
    assert.strictEqual(parseEgyptNationalID(id).valid, true, code);
    assert.strictEqual(parseEgyptNationalID(id).governorate, EGYPT_GOVERNORATES[code], code);
  }
  assert.deepStrictEqual(parseEgyptNationalID('2900515011231a'), {
    valid: false, birthDate: null, gender: null, governorate: null, governorateCode: null,
  });
});
