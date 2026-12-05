// Roeia Arab Dev Kit — Hijri calendar conversion.
//
// gregorianToHijri uses the Intl "islamic-umalqura" calendar when the runtime
// provides it (matching Saudi Arabia's official Umm al-Qura calendar), and
// falls back to the tabular civil algorithm otherwise. The two can differ by
// one day on some dates; the shared test vectors only pin dates where both
// agree. hijriToGregorian always uses the tabular civil algorithm so that
// every port (JS, PHP, Python, Dart) produces identical results.
import { HIJRI_MONTHS } from './data.js';

export { HIJRI_MONTHS };

function gregorianToJdn(year, month, day) {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

function jdnToGregorian(jdn) {
  let l = jdn + 68569;
  const n = Math.floor((4 * l) / 146097);
  l = l - Math.floor((146097 * n + 3) / 4);
  const i = Math.floor((4000 * (l + 1)) / 1461001);
  l = l - Math.floor((1461 * i) / 4) + 31;
  const j = Math.floor((80 * l) / 2447);
  const day = l - Math.floor((2447 * j) / 80);
  l = Math.floor(j / 11);
  const month = j + 2 - 12 * l;
  const year = 100 * (n - 49) + i + l;
  return { year, month, day };
}

function hijriToJdn(year, month, day) {
  return (
    day +
    Math.ceil(29.5 * (month - 1)) +
    (year - 1) * 354 +
    Math.floor((3 + 11 * year) / 30) +
    1948439
  );
}

function isHijriLeapYear(year) {
  return (11 * year + 14) % 30 < 11;
}

function hijriMonthLength(year, month) {
  if (month === 12) return isHijriLeapYear(year) ? 30 : 29;
  return month % 2 === 1 ? 30 : 29;
}

function jdnToHijri(jdn) {
  let year = Math.floor((30 * (jdn - 1948440)) / 10631) + 1;
  while (hijriToJdn(year + 1, 1, 1) <= jdn) year++;
  while (hijriToJdn(year, 1, 1) > jdn) year--;
  let month = 1;
  while (month < 12 && hijriToJdn(year, month + 1, 1) <= jdn) month++;
  const day = jdn - hijriToJdn(year, month, 1) + 1;
  return { year, month, day };
}

function parseGregorianInput(date) {
  if (date instanceof Date) {
    if (Number.isNaN(date.getTime())) throw new TypeError('gregorianToHijri: invalid Date');
    return {
      year: date.getUTCFullYear(),
      month: date.getUTCMonth() + 1,
      day: date.getUTCDate(),
    };
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(date ?? '').trim());
  if (!match) {
    throw new TypeError('gregorianToHijri: expected a "YYYY-MM-DD" string or a Date');
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    throw new RangeError('gregorianToHijri: "' + String(date) + '" is not a real calendar date');
  }
  return { year, month, day };
}

function hijriResult(year, month, day) {
  const monthName = HIJRI_MONTHS[month - 1];
  return {
    year,
    month,
    day,
    monthName,
    formatted: day + ' ' + monthName + ' ' + year + ' هـ',
  };
}

function umalquraHijri(year, month, day) {
  try {
    if (typeof Intl === 'undefined' || typeof Intl.DateTimeFormat !== 'function') return null;
    const formatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      timeZone: 'UTC',
    });
    const parts = formatter.formatToParts(new Date(Date.UTC(year, month - 1, day)));
    let hy = null;
    let hm = null;
    let hd = null;
    for (const part of parts) {
      if (part.type === 'year') hy = Number(part.value);
      else if (part.type === 'month') hm = Number(part.value);
      else if (part.type === 'day') hd = Number(part.value);
    }
    if (
      Number.isInteger(hy) && hy >= 1 &&
      Number.isInteger(hm) && hm >= 1 && hm <= 12 &&
      Number.isInteger(hd) && hd >= 1 && hd <= 30
    ) {
      return { year: hy, month: hm, day: hd };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Convert a Gregorian date ("YYYY-MM-DD" or Date) to Hijri.
 * Uses Umm al-Qura via Intl when available, tabular civil otherwise.
 * @returns {{year: number, month: number, day: number, monthName: string, formatted: string}}
 */
export function gregorianToHijri(date) {
  const { year, month, day } = parseGregorianInput(date);
  const umalqura = umalquraHijri(year, month, day);
  const hijri = umalqura ?? jdnToHijri(gregorianToJdn(year, month, day));
  return hijriResult(hijri.year, hijri.month, hijri.day);
}

/**
 * Convert a Hijri date to a Gregorian "YYYY-MM-DD" string (tabular civil).
 */
export function hijriToGregorian(hijri) {
  const { year, month, day } = hijri ?? {};
  if (!Number.isInteger(year) || year < 1) {
    throw new RangeError('hijriToGregorian: year must be a positive integer');
  }
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new RangeError('hijriToGregorian: month must be between 1 and 12');
  }
  if (!Number.isInteger(day) || day < 1 || day > hijriMonthLength(year, month)) {
    throw new RangeError('hijriToGregorian: day is out of range for this Hijri month');
  }
  const gregorian = jdnToGregorian(hijriToJdn(year, month, day));
  return (
    String(gregorian.year).padStart(4, '0') + '-' +
    String(gregorian.month).padStart(2, '0') + '-' +
    String(gregorian.day).padStart(2, '0')
  );
}
