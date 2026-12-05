// React hooks rendered through react-dom/server with probe components.
// React is resolved from packages/js/node_modules (the tests live outside
// the package folder, so a bare "react" import would not resolve).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const requireFromPkg = createRequire(new URL('../../packages/js/package.json', import.meta.url));
const React = requireFromPkg('react');
const { renderToString } = requireFromPkg('react-dom/server');

const {
  useSaudiPhone, useEgyptNationalId, useIban, useHijriDate, useTafqeet,
} = await import('../../packages/js/src/react.js');

function renderProbe(hookFn, args) {
  function Probe() {
    const result = hookFn(...args);
    return React.createElement('output', null, JSON.stringify(result));
  }
  const html = renderToString(React.createElement(Probe));
  const match = /<output>([\s\S]*)<\/output>/.exec(html);
  assert.ok(match, 'probe rendered');
  return JSON.parse(
    match[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>'),
  );
}

test('useSaudiPhone: valid, invalid and empty states', () => {
  const valid = renderProbe(useSaudiPhone, ['0512345678']);
  assert.strictEqual(valid.valid, true);
  assert.strictEqual(valid.error, null);
  assert.strictEqual(valid.e164, '+966512345678');
  assert.strictEqual(valid.local, '0512345678');
  assert.strictEqual(valid.country, 'SA');
  assert.strictEqual(valid.formatted, '+966 512 345 678');
  assert.strictEqual(valid.isEmpty, false);

  const invalid = renderProbe(useSaudiPhone, ['0412345678']);
  assert.strictEqual(invalid.valid, false);
  assert.strictEqual(invalid.error, 'رقم الجوال السعودي غير صحيح');
  assert.strictEqual(invalid.e164, null);

  const empty = renderProbe(useSaudiPhone, ['']);
  assert.strictEqual(empty.valid, false);
  assert.strictEqual(empty.error, null);
  assert.strictEqual(empty.isEmpty, true);
});

test('useEgyptNationalId: parsed details and error state', () => {
  const valid = renderProbe(useEgyptNationalId, ['29005150112315']);
  assert.strictEqual(valid.valid, true);
  assert.strictEqual(valid.birthDate, '1990-05-15');
  assert.strictEqual(valid.gender, 'male');
  assert.strictEqual(valid.governorate, 'القاهرة');
  assert.strictEqual(valid.governorateCode, '01');
  assert.strictEqual(valid.parsed.valid, true);

  const invalid = renderProbe(useEgyptNationalId, ['29005159912315']);
  assert.strictEqual(invalid.valid, false);
  assert.strictEqual(invalid.error, 'الرقم القومي غير صحيح');
  assert.strictEqual(invalid.birthDate, null);

  const empty = renderProbe(useEgyptNationalId, [null]);
  assert.strictEqual(empty.isEmpty, true);
  assert.strictEqual(empty.error, null);
});

test('useIban: valid Saudi, foreign and invalid', () => {
  const saudi = renderProbe(useIban, ['SA0380000000608010167519']);
  assert.strictEqual(saudi.valid, true);
  assert.strictEqual(saudi.country, 'SA');
  assert.strictEqual(saudi.isSaudi, true);
  assert.strictEqual(saudi.formatted, 'SA03 8000 0000 6080 1016 7519');

  const egypt = renderProbe(useIban, ['EG380019000500000000263180002']);
  assert.strictEqual(egypt.valid, true);
  assert.strictEqual(egypt.isSaudi, false);

  const invalid = renderProbe(useIban, ['SA0380000000608010167518']);
  assert.strictEqual(invalid.valid, false);
  assert.strictEqual(invalid.error, 'رقم الآيبان غير صحيح');
  assert.strictEqual(invalid.country, 'SA');
});

test('useHijriDate: conversion and invalid date', () => {
  const valid = renderProbe(useHijriDate, ['2024-03-11']);
  assert.strictEqual(valid.valid, true);
  assert.strictEqual(valid.formatted, '1 رمضان 1445 هـ');
  assert.strictEqual(valid.hijri.year, 1445);
  assert.strictEqual(valid.hijri.month, 9);
  assert.strictEqual(valid.hijri.day, 1);

  const invalid = renderProbe(useHijriDate, ['2024-02-30']);
  assert.strictEqual(invalid.valid, false);
  assert.strictEqual(invalid.error, 'التاريخ غير صحيح');
  assert.strictEqual(invalid.hijri, null);

  const empty = renderProbe(useHijriDate, [null]);
  assert.strictEqual(empty.valid, false);
  assert.strictEqual(empty.error, null);
});

test('useTafqeet: words, currency switch and invalid amount', () => {
  const sar = renderProbe(useTafqeet, [1234.5, 'SAR']);
  assert.strictEqual(sar.valid, true);
  assert.strictEqual(sar.text, 'فقط ألف ومئتان وأربعة وثلاثون ريالاً سعودياً وخمسون هللة لا غير');

  const egp = renderProbe(useTafqeet, [100, 'EGP']);
  assert.strictEqual(egp.text, 'فقط مئة جنيه مصري لا غير');

  const invalid = renderProbe(useTafqeet, [-5, 'SAR']);
  assert.strictEqual(invalid.valid, false);
  assert.strictEqual(invalid.error, 'المبلغ غير صحيح');
  assert.strictEqual(invalid.text, '');

  const empty = renderProbe(useTafqeet, ['']);
  assert.strictEqual(empty.valid, false);
  assert.strictEqual(empty.error, null);
});
