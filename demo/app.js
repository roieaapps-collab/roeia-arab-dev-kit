// Roeia Arab Dev Kit — demo playground logic
import {
  isSaudiPhone,
  isEgyptPhone,
  validateArabPhone,
  validateIBAN,
  isSaudiVAT,
  isSaudiCR,
  parseSaudiID,
  parseEgyptNationalID,
  formatCurrency,
  formatNumber,
  toArabicDigits,
  toEnglishDigits,
  gregorianToHijri,
  hijriToGregorian,
  tafqeet,
  numberToArabicWords,
  zatcaQR,
  parseZatcaQR,
  normalizeArabic,
  arabicSlug,
  relativeTimeArabic,
} from '../packages/js/src/index.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const PHONE_COUNTRY_NAMES = {
  SA: 'السعودية', EG: 'مصر', AE: 'الإمارات', KW: 'الكويت', QA: 'قطر', BH: 'البحرين',
  OM: 'عمان', JO: 'الأردن', MA: 'المغرب', DZ: 'الجزائر', TN: 'تونس', IQ: 'العراق',
  LB: 'لبنان', PS: 'فلسطين', SY: 'سوريا', YE: 'اليمن', SD: 'السودان', LY: 'ليبيا',
};
const IBAN_COUNTRY_NAMES = { ...PHONE_COUNTRY_NAMES, MR: 'موريتانيا' };

const ICON_OK = '<svg class="result-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><path d="m8.2 12.4 2.6 2.7 5-5.6"/></svg>';
const ICON_ERR = '<svg class="result-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><path d="m9 9 6 6M15 9l-6 6"/></svg>';
const ICON_INFO = '<svg class="result-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><path d="M12 11v5"/><path d="M12 7.6v.2"/></svg>';

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function ltrNum(v) {
  return `<bdi class="ltr-num" dir="ltr">${esc(v)}</bdi>`;
}
function setResult(el, state, title, details = [], note = '') {
  el.classList.remove('is-valid', 'is-invalid');
  if (state === 'valid') el.classList.add('is-valid');
  if (state === 'invalid') el.classList.add('is-invalid');
  const icon = state === 'valid' ? ICON_OK : state === 'invalid' ? ICON_ERR : ICON_INFO;
  let html = `<p class="result-title">${icon}<span>${esc(title)}</span></p>`;
  if (details.length) {
    html += '<dl class="result-details">' + details.map(([k, v]) =>
      `<div class="result-detail"><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('') + '</dl>';
  }
  if (note) html += `<p class="result-note">${esc(note)}</p>`;
  el.innerHTML = html;
}

/* ---------- Copy helper ---------- */
async function copyText(text, btn) {
  let ok = false;
  try {
    await navigator.clipboard.writeText(text);
    ok = true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
  }
  if (btn) {
    const original = btn.textContent;
    btn.textContent = ok ? 'تم النسخ' : 'تعذر النسخ';
    btn.classList.add('is-copied');
    setTimeout(() => { btn.textContent = original; btn.classList.remove('is-copied'); }, 1600);
  }
  return ok;
}
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-copy], [data-copy-target]');
  if (!btn) return;
  const text = btn.dataset.copy ?? document.getElementById(btn.dataset.copyTarget)?.textContent ?? '';
  copyText(text.trim(), btn);
});

/* ---------- Reveal on scroll ---------- */
if ('IntersectionObserver' in window) {
  const revealIO = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        revealIO.unobserve(entry.target);
      }
    }
  }, { threshold: 0.08 });
  $$('.reveal').forEach((el) => revealIO.observe(el));
} else {
  $$('.reveal').forEach((el) => el.classList.add('in'));
}

/* ---------- Generic pill tabs ---------- */
function wireTabs(tablistId, tabAttr, panelAttr) {
  const list = document.getElementById(tablistId);
  if (!list) return;
  list.addEventListener('click', (e) => {
    const tab = e.target.closest(`[${tabAttr}]`);
    if (!tab) return;
    const key = tab.getAttribute(tabAttr);
    $$(`[${tabAttr}]`, list).forEach((t) => {
      const active = t === tab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    $$(`[${panelAttr}]`).forEach((panel) => {
      const active = panel.getAttribute(panelAttr) === key;
      panel.classList.toggle('is-active', active);
      panel.hidden = !active;
    });
  });
}
wireTabs('code-tabs', 'data-code', 'data-code-panel');
wireTabs('install-tabs', 'data-install', 'data-install-panel');

/* ---------- Hero mini validator ---------- */
const heroInput = $('#hero-phone');
const heroResult = $('#hero-phone-result');
function runHeroValidator() {
  const v = heroInput.value.trim();
  if (!v) {
    setResult(heroResult, 'neutral', 'اكتب رقم جوال للتحقق منه', [], 'تقبل الحقيبة الأرقام العربية والغربية، بصيغة محلية أو دولية.');
    return;
  }
  const r = validateArabPhone(v);
  if (r.valid) {
    setResult(heroResult, 'valid', 'رقم صحيح', [
      ['الدولة', esc(PHONE_COUNTRY_NAMES[r.country] ?? r.country)],
      ['الصيغة الدولية', ltrNum(r.e164)],
      ['الصيغة المحلية', ltrNum(r.local)],
    ]);
  } else {
    setResult(heroResult, 'invalid', 'رقم غير صحيح', [], 'تأكد من رمز الدولة وعدد الأرقام، مثل 0512345678 للسعودية.');
  }
}
heroInput.addEventListener('input', runHeroValidator);
$$('[data-hero-sample]').forEach((btn) => btn.addEventListener('click', () => {
  heroInput.value = btn.dataset.heroSample;
  runHeroValidator();
  heroInput.focus();
}));
runHeroValidator();

/* ---------- Main validators ---------- */
function groupIbanDisplay(v) {
  return String(v).replace(/\s/g, '').toUpperCase().replace(/(.{4})/g, '$1 ').trim();
}
const VALIDATORS = {
  saudiPhone: {
    label: 'رقم الجوال السعودي',
    placeholder: '0512345678',
    hint: 'يقبل الصيغ: 05… أو 5… أو ‎+966…‎ أو الأرقام العربية ٠٥…',
    samples: [['مثال صحيح', '0512345678'], ['صيغة دولية', '+966512345678'], ['أرقام عربية', '٠٥١٢٣٤٥٦٧٨'], ['مثال خاطئ', '0412345678']],
    run(v) {
      const ok = isSaudiPhone(v);
      if (!ok) return ['invalid', 'رقم جوال سعودي غير صحيح', [], 'يبدأ الجوال السعودي بـ 05 ويتكون من 10 أرقام.'];
      const r = validateArabPhone(v);
      return ['valid', 'رقم جوال سعودي صحيح', [
        ['الصيغة الدولية', ltrNum(r.e164)],
        ['الصيغة المحلية', ltrNum(r.local)],
      ]];
    },
  },
  egyptPhone: {
    label: 'رقم الجوال المصري',
    placeholder: '01012345678',
    hint: 'يبدأ بـ 010 أو 011 أو 012 أو 015، ويقبل صيغة ‎+20…‎',
    samples: [['مثال صحيح', '01012345678'], ['صيغة دولية', '+201012345678'], ['مثال خاطئ', '01312345678']],
    run(v) {
      const ok = isEgyptPhone(v);
      if (!ok) return ['invalid', 'رقم جوال مصري غير صحيح', [], 'يبدأ الجوال المصري بـ 010 أو 011 أو 012 أو 015 ويتكون من 11 رقماً.'];
      const r = validateArabPhone(v);
      return ['valid', 'رقم جوال مصري صحيح', [
        ['الصيغة الدولية', ltrNum(r.e164)],
        ['الصيغة المحلية', ltrNum(r.local)],
      ]];
    },
  },
  arabPhone: {
    label: 'رقم جوال عربي (18 دولة)',
    placeholder: '+971501234567',
    hint: 'اكتب الرقم بصيغة دولية ‎+…‎ أو محلية، وستتعرف الحقيبة على دولته.',
    samples: [['سعودي', '0512345678'], ['مصري', '+201012345678'], ['إماراتي', '+971501234567'], ['كويتي', '+96551234567'], ['مثال خاطئ', '12345']],
    run(v) {
      const r = validateArabPhone(v);
      if (!r.valid) return ['invalid', 'لم نتعرف على هذا الرقم', [], 'تأكد من رمز الدولة وعدد الأرقام الخاص بها.'];
      return ['valid', 'رقم صحيح', [
        ['الدولة', `${esc(PHONE_COUNTRY_NAMES[r.country] ?? r.country)} (${esc(r.country)})`],
        ['الصيغة الدولية E.164', ltrNum(r.e164)],
        ['الصيغة المحلية', ltrNum(r.local)],
      ]];
    },
  },
  iban: {
    label: 'رقم الآيبان IBAN',
    placeholder: 'SA0380000000608010167519',
    hint: 'يدعم آيبان 16 دولة عربية، ويتحقق من طول الرقم ومعادلة Mod-97.',
    samples: [['آيبان سعودي', 'SA0380000000608010167519'], ['آيبان مصري', 'EG380019000500000000263180002'], ['آيبان إماراتي', 'AE070331234567890123456'], ['مثال خاطئ', 'SA0380000000608010167518']],
    run(v) {
      const r = validateIBAN(v);
      const clean = String(v).replace(/\s/g, '').toUpperCase();
      if (!r.valid) {
        const note = r.country
          ? `تعرفنا على دولة ${IBAN_COUNTRY_NAMES[r.country] ?? r.country} لكن الرقم لا يجتاز التحقق (الطول أو Mod-97).`
          : 'رمز الدولة في بداية الرقم غير معروف أو الصيغة غير سليمة.';
        return ['invalid', 'آيبان غير صحيح', r.country ? [['الدولة', `${esc(IBAN_COUNTRY_NAMES[r.country] ?? r.country)} (${esc(r.country)})`]] : [], note];
      }
      return ['valid', 'آيبان صحيح', [
        ['الدولة', `${esc(IBAN_COUNTRY_NAMES[r.country] ?? r.country)} (${esc(r.country)})`],
        ['الرقم منسّقاً', ltrNum(groupIbanDisplay(clean))],
        ['الطول', ltrNum(clean.length + ' حرفاً')],
      ]];
    },
  },
  vat: {
    label: 'الرقم الضريبي السعودي',
    placeholder: '310122393500003',
    hint: '15 رقماً، يبدأ وينتهي بالرقم 3.',
    samples: [['مثال صحيح', '310122393500003'], ['مثال خاطئ', '310122393500004']],
    run(v) {
      return isSaudiVAT(v)
        ? ['valid', 'رقم ضريبي صحيح', [['عدد الأرقام', ltrNum('15')], ['البداية والنهاية', 'يبدأ وينتهي بـ 3']]]
        : ['invalid', 'رقم ضريبي غير صحيح', [], 'الرقم الضريبي السعودي 15 رقماً، يبدأ وينتهي بالرقم 3.'];
    },
  },
  cr: {
    label: 'رقم السجل التجاري السعودي',
    placeholder: '1010123456',
    hint: '10 أرقام بالضبط.',
    samples: [['مثال صحيح', '1010123456'], ['مثال خاطئ', '101012345']],
    run(v) {
      return isSaudiCR(v)
        ? ['valid', 'رقم سجل تجاري صحيح', [['عدد الأرقام', ltrNum('10')]]]
        : ['invalid', 'رقم سجل تجاري غير صحيح', [], 'رقم السجل التجاري السعودي يتكون من 10 أرقام.'];
    },
  },
  saudiID: {
    label: 'رقم الهوية السعودية',
    placeholder: '1234567897',
    hint: '10 أرقام: تبدأ بـ 1 للمواطن أو 2 للمقيم، مع التحقق بخوارزمية Luhn.',
    samples: [['مواطن', '1234567897'], ['مقيم', '2345678912'], ['مثال خاطئ', '1234567890']],
    run(v) {
      const r = parseSaudiID(v);
      if (!r.valid) return ['invalid', 'رقم هوية غير صحيح', [], 'تأكد من الأرقام العشرة ورقم التحقق.'];
      return ['valid', 'رقم هوية صحيح', [
        ['النوع', r.type === 'citizen' ? 'مواطن سعودي' : 'مقيم'],
        ['الرقم الأول', ltrNum(String(v).replace(/\D/g, '')[0] ?? '')],
      ]];
    },
  },
  egyptID: {
    label: 'الرقم القومي المصري',
    placeholder: '29005150112315',
    hint: '14 رقماً — نقرأ منه تاريخ الميلاد والمحافظة والنوع. لا نتحقق من رقم التحقق الأخير لأن خوارزميته غير معلنة.',
    samples: [['القاهرة 1990', '29005150112315'], ['الجيزة 2001', '30101012145628'], ['الإسكندرية 1985', '28512310298733'], ['مثال خاطئ', '29005159912315']],
    run(v) {
      const r = parseEgyptNationalID(v);
      if (!r.valid) return ['invalid', 'رقم قومي غير صحيح', [], 'تأكد من 14 رقماً، ومن صحة تاريخ الميلاد وكود المحافظة داخل الرقم.'];
      return ['valid', 'رقم قومي صحيح', [
        ['تاريخ الميلاد', ltrNum(r.birthDate)],
        ['المحافظة', `${esc(r.governorate)} (${esc(r.governorateCode)})`],
        ['النوع', r.gender === 'male' ? 'ذكر' : 'أنثى'],
      ]];
    },
  },
};

let activeValidator = 'saudiPhone';
const validatorInput = $('#validator-input');
const validatorResult = $('#validator-result');
const validatorLabel = $('#validator-label');
const validatorHint = $('#validator-hint');
const validatorSamples = $('#validator-samples');

function renderValidatorSamples() {
  const def = VALIDATORS[activeValidator];
  validatorSamples.innerHTML = '<span class="sample-label">أمثلة جاهزة:</span>' + def.samples.map(([name, value]) =>
    `<button type="button" class="chip-btn" data-validator-sample="${esc(value)}">${esc(name)}</button>`).join('');
}
function runValidator() {
  const def = VALIDATORS[activeValidator];
  const v = validatorInput.value.trim();
  if (!v) {
    setResult(validatorResult, 'neutral', 'اكتب قيمة أو اختر مثالاً جاهزاً', [], def.hint);
    return;
  }
  const [state, title, details, note] = def.run(v);
  setResult(validatorResult, state, title, details, note ?? '');
}
function selectValidator(key) {
  activeValidator = key;
  const def = VALIDATORS[key];
  $$('#validator-tabs [data-validator]').forEach((t) => {
    const active = t.dataset.validator === key;
    t.classList.toggle('is-active', active);
    t.setAttribute('aria-selected', String(active));
  });
  validatorLabel.textContent = def.label;
  validatorHint.textContent = def.hint;
  validatorInput.placeholder = def.placeholder;
  validatorInput.value = '';
  renderValidatorSamples();
  runValidator();
}
$('#validator-tabs').addEventListener('click', (e) => {
  const tab = e.target.closest('[data-validator]');
  if (tab) selectValidator(tab.dataset.validator);
});
validatorSamples.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-validator-sample]');
  if (!btn) return;
  validatorInput.value = btn.dataset.validatorSample;
  runValidator();
  validatorInput.focus();
});
validatorInput.addEventListener('input', runValidator);
renderValidatorSamples();
runValidator();

/* ---------- Formatting ---------- */
const fmtAmount = $('#fmt-amount');
const fmtCurrency = $('#fmt-currency');
let fmtDigits = 'western';
function runFormat() {
  const amount = Number(fmtAmount.value);
  const currency = fmtCurrency.value;
  const set = (id, text) => { document.getElementById(id).textContent = text; };
  if (!Number.isFinite(amount) || fmtAmount.value === '') {
    set('fmt-currency-out', '—'); set('fmt-number-out', '—'); set('fmt-arabic-out', '—'); set('fmt-western-out', '—');
    return;
  }
  try {
    set('fmt-currency-out', formatCurrency(amount, currency, { digits: fmtDigits }));
    set('fmt-number-out', formatNumber(amount, { digits: fmtDigits, decimals: 2 }));
    set('fmt-arabic-out', toArabicDigits(fmtAmount.value));
    set('fmt-western-out', toEnglishDigits(fmtAmount.value));
  } catch {
    set('fmt-currency-out', 'تعذر التنسيق');
  }
}
$$('[data-digits]').forEach((btn) => btn.addEventListener('click', () => {
  fmtDigits = btn.dataset.digits;
  $$('[data-digits]').forEach((b) => {
    const active = b === btn;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
  });
  runFormat();
}));
fmtAmount.addEventListener('input', runFormat);
fmtCurrency.addEventListener('change', runFormat);
runFormat();

/* Text tools */
const textInput = $('#text-input');
const relDate = $('#rel-date');
function pad2(n) { return String(n).padStart(2, '0'); }
function toLocalInputValue(d) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}
relDate.value = toLocalInputValue(new Date(Date.now() - 5 * 60 * 1000));
function runTextTools() {
  const v = textInput.value;
  $('#text-normalized-out').textContent = normalizeArabic(v) || '—';
  $('#text-slug-out').textContent = arabicSlug(v) || '—';
  const rel = relDate.value ? relativeTimeArabic(new Date(relDate.value), new Date()) : '—';
  $('#text-relative-out').textContent = rel;
}
textInput.addEventListener('input', runTextTools);
relDate.addEventListener('input', runTextTools);
runTextTools();

/* ---------- Hijri ---------- */
const gregInput = $('#hijri-greg-input');
const gregResult = $('#hijri-greg-result');
const hijriYear = $('#hijri-year');
const hijriMonth = $('#hijri-month');
const hijriDay = $('#hijri-day');
const hijriResult = $('#hijri-hijri-result');

function runGregToHijri() {
  const v = gregInput.value;
  if (!v) { setResult(gregResult, 'neutral', 'اختر تاريخاً ميلادياً'); return; }
  try {
    const h = gregorianToHijri(v);
    gregResult.classList.remove('is-invalid');
    gregResult.classList.add('is-valid');
    gregResult.innerHTML = `<p class="hijri-big">${esc(h.formatted)}</p>
      <dl class="result-details">
        <div class="result-detail"><dt>اليوم</dt><dd>${ltrNum(h.day)}</dd></div>
        <div class="result-detail"><dt>الشهر</dt><dd>${esc(h.monthName)} (${ltrNum(h.month)})</dd></div>
        <div class="result-detail"><dt>السنة</dt><dd>${ltrNum(h.year + ' هـ')}</dd></div>
      </dl>`;
  } catch {
    setResult(gregResult, 'invalid', 'تاريخ غير صحيح', [], 'اختر تاريخاً ميلادياً صحيحاً.');
  }
}
function runHijriToGreg() {
  const year = Number(hijriYear.value);
  const month = Number(hijriMonth.value);
  const day = Number(hijriDay.value);
  if (!year || !month || !day || day < 1 || day > 30) {
    setResult(hijriResult, 'neutral', 'أدخل السنة والشهر واليوم الهجري');
    return;
  }
  try {
    const iso = hijriToGregorian({ year, month, day });
    const weekday = new Intl.DateTimeFormat('ar-EG', { weekday: 'long', timeZone: 'UTC' })
      .format(new Date(iso + 'T00:00:00Z'));
    hijriResult.classList.remove('is-invalid');
    hijriResult.classList.add('is-valid');
    hijriResult.innerHTML = `<p class="hijri-big">${ltrNum(iso)}</p>
      <dl class="result-details">
        <div class="result-detail"><dt>اليوم</dt><dd>${esc(weekday)}</dd></div>
        <div class="result-detail"><dt>التاريخ الهجري</dt><dd>${ltrNum(day)} ${esc(hijriMonth.options[hijriMonth.selectedIndex].text)} ${ltrNum(year + ' هـ')}</dd></div>
      </dl>`;
  } catch {
    setResult(hijriResult, 'invalid', 'تاريخ هجري غير صحيح');
  }
}
gregInput.addEventListener('input', runGregToHijri);
[hijriYear, hijriMonth, hijriDay].forEach((el) => el.addEventListener('input', runHijriToGreg));
$$('[data-greg-sample]').forEach((btn) => btn.addEventListener('click', () => {
  gregInput.value = btn.dataset.gregSample;
  runGregToHijri();
}));
$$('[data-hijri-sample]').forEach((btn) => btn.addEventListener('click', () => {
  const [y, m, d] = btn.dataset.hijriSample.split(',');
  hijriYear.value = y; hijriMonth.value = m; hijriDay.value = d;
  runHijriToGreg();
}));
runGregToHijri();
runHijriToGreg();

/* ---------- Tafqeet ---------- */
const tafqeetAmount = $('#tafqeet-amount');
const tafqeetCurrency = $('#tafqeet-currency');
function runTafqeet() {
  const amount = Number(tafqeetAmount.value);
  const out = $('#tafqeet-out');
  const wordsOut = $('#tafqeet-words-out');
  if (!Number.isFinite(amount) || tafqeetAmount.value === '' || amount < 0) {
    out.textContent = 'أدخل مبلغاً صحيحاً (صفر أو أكثر)';
    wordsOut.textContent = '—';
    return;
  }
  try {
    out.textContent = tafqeet(amount, tafqeetCurrency.value);
    wordsOut.textContent = numberToArabicWords(Math.floor(amount));
  } catch {
    out.textContent = 'المبلغ خارج النطاق المدعوم (حتى 999,999,999,999)';
    wordsOut.textContent = '—';
  }
}
tafqeetAmount.addEventListener('input', runTafqeet);
tafqeetCurrency.addEventListener('change', runTafqeet);
$$('[data-tafqeet-sample]').forEach((btn) => btn.addEventListener('click', () => {
  tafqeetAmount.value = btn.dataset.tafqeetSample;
  runTafqeet();
}));
runTafqeet();

/* ---------- ZATCA QR ---------- */
const zatcaCanvas = $('#zatca-canvas');
const zatcaStatus = $('#zatca-status');
const zatcaBase64Out = $('#zatca-base64-out');
const zatcaParseback = $('#zatca-parseback');

function drawQr(text) {
  const qrFactory = globalThis.qrcode;
  if (typeof qrFactory !== 'function') throw new Error('QR encoder unavailable');
  let qr = null;
  try {
    qr = qrFactory(0, 'M');
    qr.addData(text, 'Byte');
    qr.make();
  } catch {
    qr = null;
    for (let type = 1; type <= 40 && !qr; type++) {
      try {
        const candidate = qrFactory(type, 'M');
        candidate.addData(text, 'Byte');
        candidate.make();
        qr = candidate;
      } catch { /* try next version */ }
    }
  }
  if (!qr) throw new Error('QR encode failed');
  const count = qr.getModuleCount();
  const quiet = 4;
  const size = zatcaCanvas.width;
  const cell = Math.floor(size / (count + quiet * 2));
  const drawn = cell * (count + quiet * 2);
  const offset = Math.floor((size - drawn) / 2);
  const ctx = zatcaCanvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#0B1F4A';
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (qr.isDark(r, c)) ctx.fillRect(offset + (c + quiet) * cell, offset + (r + quiet) * cell, cell, cell);
    }
  }
  return count;
}

function zatcaTimestampIso() {
  const v = $('#zatca-timestamp').value; // YYYY-MM-DDTHH:mm
  if (!v) return '';
  return v.length === 16 ? `${v}:00+03:00` : v;
}
function moneyString(id) {
  const n = Number(document.getElementById(id).value);
  return Number.isFinite(n) ? n.toFixed(2) : '';
}
function runZatca() {
  const input = {
    sellerName: $('#zatca-seller').value.trim(),
    vatNumber: toEnglishDigits($('#zatca-vat').value.trim()),
    timestamp: zatcaTimestampIso(),
    total: moneyString('zatca-total'),
    vatTotal: moneyString('zatca-vattotal'),
  };
  zatcaStatus.classList.remove('is-error');
  if (!input.sellerName || !input.vatNumber || !input.timestamp || !input.total || !input.vatTotal) {
    zatcaStatus.textContent = 'املأ كل الحقول لإنشاء الرمز';
    zatcaStatus.classList.add('is-error');
    zatcaBase64Out.textContent = '—';
    setResult(zatcaParseback, 'neutral', 'بانتظار بيانات الفاتورة');
    return;
  }
  let base64;
  try {
    base64 = zatcaQR(input);
  } catch {
    zatcaStatus.textContent = 'تعذر إنشاء الرمز — راجع البيانات';
    zatcaStatus.classList.add('is-error');
    return;
  }
  zatcaBase64Out.textContent = base64;
  try {
    drawQr(base64);
    zatcaStatus.textContent = 'تم إنشاء الرمز بنجاح';
  } catch {
    zatcaStatus.textContent = 'تم إنشاء النص، لكن تعذر رسم الرمز';
    zatcaStatus.classList.add('is-error');
  }
  try {
    const parsed = parseZatcaQR(base64);
    const matches = parsed.sellerName === input.sellerName
      && parsed.vatNumber === input.vatNumber
      && parsed.timestamp === input.timestamp
      && parsed.total === input.total
      && parsed.vatTotal === input.vatTotal;
    setResult(zatcaParseback, matches ? 'valid' : 'invalid',
      matches ? 'التحقق ناجح: القراءة الراجعة تطابق المدخلات' : 'تنبيه: القراءة الراجعة لا تطابق المدخلات',
      [
        ['البائع', esc(parsed.sellerName)],
        ['الرقم الضريبي', ltrNum(parsed.vatNumber)],
        ['الوقت', ltrNum(parsed.timestamp)],
        ['الإجمالي', ltrNum(parsed.total)],
        ['الضريبة', ltrNum(parsed.vatTotal)],
      ]);
  } catch {
    setResult(zatcaParseback, 'invalid', 'تعذرت قراءة الرمز راجعياً');
  }
}
['zatca-seller', 'zatca-vat', 'zatca-timestamp', 'zatca-total', 'zatca-vattotal']
  .forEach((id) => document.getElementById(id).addEventListener('input', runZatca));
$('#zatca-generate').addEventListener('click', runZatca);
runZatca();
