// Vue composables: direct invocation with refs (reactivity checks) plus a
// server-rendered component. Vue is resolved from packages/js/node_modules.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const requireFromPkg = createRequire(new URL('../../packages/js/package.json', import.meta.url));
const { ref, createSSRApp, h } = requireFromPkg('vue');
const { renderToString } = requireFromPkg('vue/server-renderer');

const {
  useSaudiPhone, useEgyptNationalId, useIban, useHijriDate, useTafqeet,
} = await import('../../packages/js/src/vue.js');

test('useSaudiPhone: reactive validation', () => {
  const phone = ref('');
  const { valid, error, isEmpty, e164, formatted } = useSaudiPhone(phone);
  assert.strictEqual(isEmpty.value, true);
  assert.strictEqual(valid.value, false);
  assert.strictEqual(error.value, null);

  phone.value = '0512345678';
  assert.strictEqual(valid.value, true);
  assert.strictEqual(error.value, null);
  assert.strictEqual(e164.value, '+966512345678');
  assert.strictEqual(formatted.value, '+966 512 345 678');

  phone.value = '123';
  assert.strictEqual(valid.value, false);
  assert.strictEqual(error.value, 'رقم الجوال السعودي غير صحيح');
  assert.strictEqual(e164.value, null);

  // Plain (non-ref) values work too.
  assert.strictEqual(useSaudiPhone('0512345678').valid.value, true);
});

test('useEgyptNationalId: reactive parsing', () => {
  const id = ref('30101012145628');
  const { valid, birthDate, gender, governorate, error } = useEgyptNationalId(id);
  assert.strictEqual(valid.value, true);
  assert.strictEqual(birthDate.value, '2001-01-01');
  assert.strictEqual(gender.value, 'female');
  assert.strictEqual(governorate.value, 'الجيزة');

  id.value = '49005150112315';
  assert.strictEqual(valid.value, false);
  assert.strictEqual(error.value, 'الرقم القومي غير صحيح');
  assert.strictEqual(birthDate.value, null);
});

test('useIban: reactive formatting', () => {
  const iban = ref('sa0380000000608010167519');
  const { valid, country, formatted, isSaudi } = useIban(iban);
  assert.strictEqual(valid.value, true);
  assert.strictEqual(country.value, 'SA');
  assert.strictEqual(isSaudi.value, true);
  assert.strictEqual(formatted.value, 'SA03 8000 0000 6080 1016 7519');

  iban.value = 'XX123456789';
  assert.strictEqual(valid.value, false);
  assert.strictEqual(country.value, null);
});

test('useHijriDate: reactive conversion', () => {
  const date = ref('2025-03-01');
  const { valid, formatted, hijri } = useHijriDate(date);
  assert.strictEqual(valid.value, true);
  assert.strictEqual(formatted.value, '1 رمضان 1446 هـ');
  assert.strictEqual(hijri.value.year, 1446);

  date.value = 'not-a-date';
  assert.strictEqual(valid.value, false);
  assert.strictEqual(formatted.value, '');
});

test('useTafqeet: reactive words with currency ref', () => {
  const amount = ref(1234.5);
  const currency = ref('SAR');
  const { valid, text } = useTafqeet(amount, currency);
  assert.strictEqual(text.value, 'فقط ألف ومئتان وأربعة وثلاثون ريالاً سعودياً وخمسون هللة لا غير');

  currency.value = 'EGP';
  amount.value = 100;
  assert.strictEqual(text.value, 'فقط مئة جنيه مصري لا غير');

  amount.value = -1;
  assert.strictEqual(valid.value, false);
  assert.strictEqual(text.value, '');
});

test('composables render inside a Vue SSR app', async () => {
  const app = createSSRApp({
    setup() {
      const phone = ref('0512345678');
      const { valid, formatted } = useSaudiPhone(phone);
      const { text } = useTafqeet(5, 'SAR');
      return () => h('div', [
        h('span', { id: 'phone' }, valid.value ? formatted.value : 'invalid'),
        h('span', { id: 'words' }, text.value),
      ]);
    },
  });
  const html = await renderToString(app);
  assert.ok(html.includes('+966 512 345 678'), html);
  assert.ok(html.includes('فقط خمسة ريالات سعودية لا غير'), html);
});
