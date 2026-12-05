// CJS smoke tests against the esbuild output in packages/js/dist.
// The dist files are built by `npm run build`; if they are missing the
// test skips with a clear message instead of failing obscurely.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { readFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const distIndex = new URL('../../packages/js/dist/index.cjs', import.meta.url);
const distReact = new URL('../../packages/js/dist/react.cjs', import.meta.url);
const distVue = new URL('../../packages/js/dist/vue.cjs', import.meta.url);
const built = existsSync(distIndex) && existsSync(distReact) && existsSync(distVue);

test('CJS dist: core bundle loads and passes spot vectors', { skip: !built && 'dist missing — run `npm run build` in packages/js first' }, () => {
  const kit = require('../../packages/js/dist/index.cjs');
  const vectors = JSON.parse(readFileSync(new URL('../vectors.json', import.meta.url), 'utf8'));

  for (const { input, expected } of vectors.saudiPhone) {
    assert.strictEqual(kit.isSaudiPhone(input), expected, `CJS isSaudiPhone(${JSON.stringify(input)})`);
  }
  for (const { input, expected } of vectors.arabPhone) {
    assert.deepStrictEqual(kit.validateArabPhone(input), expected);
  }
  for (const { amount, currency, expected } of vectors.tafqeet) {
    assert.strictEqual(kit.tafqeet(amount, currency), expected);
  }
  for (const { input, expected } of vectors.zatcaQR) {
    assert.strictEqual(kit.zatcaQR(input), expected);
  }
  assert.strictEqual(kit.formatCurrency(1234.5, 'SAR'), '1,234.50 ر.س');
  assert.strictEqual(kit.gregorianToHijri('2024-03-11').formatted, '1 رمضان 1445 هـ');
  assert.ok(Array.isArray(kit.ARAB_COUNTRIES) && kit.ARAB_COUNTRIES.length === 18);
});

test('CJS dist: react and vue bundles expose the hooks/composables', { skip: !built && 'dist missing — run `npm run build` in packages/js first' }, () => {
  const reactEntry = require('../../packages/js/dist/react.cjs');
  const vueEntry = require('../../packages/js/dist/vue.cjs');
  for (const name of ['useSaudiPhone', 'useEgyptNationalId', 'useIban', 'useHijriDate', 'useTafqeet']) {
    assert.strictEqual(typeof reactEntry[name], 'function', `react ${name}`);
    assert.strictEqual(typeof vueEntry[name], 'function', `vue ${name}`);
  }
  // The CJS Vue composable works with the CJS Vue build.
  const requireFromPkg = createRequire(new URL('../../packages/js/package.json', import.meta.url));
  const { ref } = requireFromPkg('vue');
  const phone = ref('0512345678');
  assert.strictEqual(vueEntry.useSaudiPhone(phone).valid.value, true);
});

test('ESM and CJS entries agree', { skip: !built && 'dist missing — run `npm run build` in packages/js first' }, async () => {
  const esm = await import('../../packages/js/src/index.js');
  const cjs = require('../../packages/js/dist/index.cjs');
  assert.deepStrictEqual(Object.keys(cjs).sort(), Object.keys(esm).sort());
  assert.strictEqual(cjs.tafqeet(1234.5, 'SAR'), esm.tafqeet(1234.5, 'SAR'));
  assert.deepStrictEqual(
    cjs.parseEgyptNationalID('29005150112315'),
    esm.parseEgyptNationalID('29005150112315'),
  );
});
