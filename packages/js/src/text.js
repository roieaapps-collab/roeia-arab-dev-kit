// Roeia Arab Dev Kit — Arabic text helpers (search normalization, slugs, relative time).
import { normalizeDigits } from './validators.js';
import { toArabicDigits } from './formatters.js';

/**
 * Normalize Arabic text for search and comparison:
 * strips diacritics and tatweel, folds أ إ آ ٱ → ا, ة → ه, ى → ي, ؤ → و,
 * ئ → ي, converts digits to western, collapses whitespace.
 */
export function normalizeArabic(value) {
  return normalizeDigits(value)
    .replace(/[ً-ْٰـ]/g, '') // diacritics U+064B–U+0652, U+0670, tatweel U+0640
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Build an Arabic-preserving URL slug:
 * arabicSlug('أفضل 10 أدوات!') → 'افضل-10-ادوات'.
 */
export function arabicSlug(value) {
  return normalizeArabic(value)
    .toLowerCase()
    .replace(/[^a-z0-9؀-ۿ]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// [one, dualPast, plural (3–10), singular (11+), dualFuture]
const RELATIVE_UNITS = [
  { seconds: 31536000, forms: ['سنة', 'سنتان', 'سنوات', 'سنة', 'سنتين'] },
  { seconds: 2592000, forms: ['شهر', 'شهران', 'أشهر', 'شهراً', 'شهرين'] },
  { seconds: 604800, forms: ['أسبوع', 'أسبوعان', 'أسابيع', 'أسبوعاً', 'أسبوعين'] },
  { seconds: 86400, forms: ['يوم', 'يومان', 'أيام', 'يوماً', 'يومين'] },
  { seconds: 3600, forms: ['ساعة', 'ساعتان', 'ساعات', 'ساعة', 'ساعتين'] },
  { seconds: 60, forms: ['دقيقة', 'دقيقتان', 'دقائق', 'دقيقة', 'دقيقتين'] },
  { seconds: 1, forms: ['ثانية', 'ثانيتان', 'ثوانٍ', 'ثانية', 'ثانيتين'] },
];

function toTimestamp(value, label) {
  const time = value instanceof Date ? value.getTime() : new Date(value).getTime();
  if (Number.isNaN(time)) {
    throw new TypeError('relativeTimeArabic: ' + label + ' must be a Date, timestamp or date string');
  }
  return time;
}

/**
 * Human relative time in Arabic: "منذ ٥ دقائق", "بعد ساعتين", "الآن".
 * @param {Date|string|number} date
 * @param {Date|string|number} [now] defaults to the current time;
 *        an options object may be passed here instead.
 * @param {{digits?: 'arabic'|'western'}} [options] digit style, default 'arabic'.
 */
export function relativeTimeArabic(date, now, options) {
  let nowValue = now;
  let opts = options;
  if (
    nowValue !== null &&
    typeof nowValue === 'object' &&
    !(nowValue instanceof Date) &&
    opts === undefined
  ) {
    opts = nowValue;
    nowValue = undefined;
  }
  const digits = opts?.digits ?? 'arabic';
  const dateMs = toTimestamp(date, 'date');
  const nowMs = nowValue === undefined ? Date.now() : toTimestamp(nowValue, 'now');

  const diffSeconds = (nowMs - dateMs) / 1000;
  const abs = Math.abs(diffSeconds);
  if (abs < 10) return 'الآن';

  const unit = RELATIVE_UNITS.find((u) => abs >= u.seconds) ?? RELATIVE_UNITS[RELATIVE_UNITS.length - 1];
  const n = Math.floor(abs / unit.seconds);
  const [one, dualPast, plural, singular, dualFuture] = unit.forms;
  const num = digits === 'western' ? String(n) : toArabicDigits(n);

  if (diffSeconds > 0) {
    if (n === 1) return 'منذ ' + one;
    if (n === 2) return 'منذ ' + dualPast;
    if (n >= 3 && n <= 10) return 'منذ ' + num + ' ' + plural;
    return 'منذ ' + num + ' ' + singular;
  }
  if (n === 1) return 'بعد ' + one;
  if (n === 2) return 'بعد ' + dualFuture;
  if (n >= 3 && n <= 10) return 'بعد ' + num + ' ' + plural;
  return 'بعد ' + num + ' ' + singular;
}
