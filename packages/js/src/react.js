// Roeia Arab Dev Kit — React hooks (pure logic, useMemo-based).
//
// Each hook takes the current field value (controlled by your component)
// and returns validation state plus parsed/formatted helpers:
//
//   const phone = useSaudiPhone(value);
//   <input value={value} onChange={...} aria-invalid={!phone.valid} />
//   {phone.error && <p>{phone.error}</p>}
//
// Empty values report valid:false with error:null and isEmpty:true, so a
// pristine form does not show errors before the user types.
import { useMemo } from 'react';
import {
  validateArabPhone,
  isSaudiPhone,
  validateIBAN,
  parseEgyptNationalID,
  formatPhone,
  formatIBAN,
  gregorianToHijri,
  tafqeet,
} from './index.js';

function isEmptyValue(value) {
  return value === null || value === undefined || String(value).trim() === '';
}

/**
 * Validate a Saudi mobile number as the user types.
 * @returns {{value: string, valid: boolean, error: string|null, isEmpty: boolean,
 *            e164: string|null, local: string|null, country: string|null, formatted: string}}
 */
export function useSaudiPhone(value) {
  return useMemo(() => {
    const text = value === null || value === undefined ? '' : String(value);
    const empty = isEmptyValue(text);
    const valid = !empty && isSaudiPhone(text);
    const parsed = valid ? validateArabPhone(text) : null;
    return {
      value: text,
      valid,
      error: empty || valid ? null : 'رقم الجوال السعودي غير صحيح',
      isEmpty: empty,
      e164: parsed ? parsed.e164 : null,
      local: parsed ? parsed.local : null,
      country: parsed ? parsed.country : null,
      formatted: valid ? formatPhone(text, 'intl') : text,
    };
  }, [value]);
}

/**
 * Parse and validate an Egyptian national ID number.
 * @returns {{value: string, valid: boolean, error: string|null, isEmpty: boolean,
 *            birthDate: string|null, gender: 'male'|'female'|null,
 *            governorate: string|null, governorateCode: string|null,
 *            parsed: object}}
 */
export function useEgyptNationalId(value) {
  return useMemo(() => {
    const text = value === null || value === undefined ? '' : String(value);
    const empty = isEmptyValue(text);
    const parsed = parseEgyptNationalID(text);
    return {
      value: text,
      valid: parsed.valid,
      error: empty || parsed.valid ? null : 'الرقم القومي غير صحيح',
      isEmpty: empty,
      birthDate: parsed.birthDate,
      gender: parsed.gender,
      governorate: parsed.governorate,
      governorateCode: parsed.governorateCode,
      parsed,
    };
  }, [value]);
}

/**
 * Validate an Arab IBAN and expose its grouped display form.
 * @returns {{value: string, valid: boolean, error: string|null, isEmpty: boolean,
 *            country: string|null, formatted: string, isSaudi: boolean}}
 */
export function useIban(value) {
  return useMemo(() => {
    const text = value === null || value === undefined ? '' : String(value);
    const empty = isEmptyValue(text);
    const result = validateIBAN(text);
    return {
      value: text,
      valid: result.valid,
      error: empty || result.valid ? null : 'رقم الآيبان غير صحيح',
      isEmpty: empty,
      country: result.country,
      formatted: empty ? '' : formatIBAN(text),
      isSaudi: result.valid && result.country === 'SA',
    };
  }, [value]);
}

/**
 * Convert a Gregorian date ("YYYY-MM-DD" or Date) to Hijri.
 * @returns {{value: string|Date|null, valid: boolean, error: string|null,
 *            hijri: object|null, formatted: string}}
 */
export function useHijriDate(date) {
  return useMemo(() => {
    if (date === null || date === undefined || date === '') {
      return { value: date ?? null, valid: false, error: null, hijri: null, formatted: '' };
    }
    try {
      const hijri = gregorianToHijri(date);
      return { value: date, valid: true, error: null, hijri, formatted: hijri.formatted };
    } catch {
      return { value: date, valid: false, error: 'التاريخ غير صحيح', hijri: null, formatted: '' };
    }
  }, [date]);
}

/**
 * Spell a money amount in Arabic words for invoices and cheques.
 * @returns {{value: number|string, valid: boolean, error: string|null, text: string}}
 */
export function useTafqeet(amount, currency = 'SAR') {
  return useMemo(() => {
    if (amount === null || amount === undefined || amount === '') {
      return { value: amount ?? '', valid: false, error: null, text: '' };
    }
    try {
      const text = tafqeet(amount, currency);
      return { value: amount, valid: true, error: null, text };
    } catch {
      return { value: amount, valid: false, error: 'المبلغ غير صحيح', text: '' };
    }
  }, [amount, currency]);
}
