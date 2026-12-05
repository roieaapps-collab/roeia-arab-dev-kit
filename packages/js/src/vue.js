// Roeia Arab Dev Kit — Vue 3 composables.
//
// Each composable accepts a ref or a plain value and returns computed refs:
//
//   const phone = ref('')
//   const { valid, error, formatted } = useSaudiPhone(phone)
//
// In templates the returned refs unwrap automatically; in script use
// valid.value / error.value. Empty values report valid:false with
// error:null and isEmpty:true, so pristine forms stay quiet.
import { computed, unref } from 'vue';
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

function textOf(value) {
  const raw = unref(value);
  return raw === null || raw === undefined ? '' : String(raw);
}

/**
 * Validate a Saudi mobile number reactively.
 * @returns {{value: object, valid: object, error: object, isEmpty: object,
 *            e164: object, local: object, country: object, formatted: object}}
 *          (all fields are ComputedRefs)
 */
export function useSaudiPhone(value) {
  const result = computed(() => {
    const text = textOf(value);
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
  });
  return {
    value: computed(() => result.value.value),
    valid: computed(() => result.value.valid),
    error: computed(() => result.value.error),
    isEmpty: computed(() => result.value.isEmpty),
    e164: computed(() => result.value.e164),
    local: computed(() => result.value.local),
    country: computed(() => result.value.country),
    formatted: computed(() => result.value.formatted),
    result,
  };
}

/**
 * Parse and validate an Egyptian national ID number reactively.
 * All returned fields are ComputedRefs.
 */
export function useEgyptNationalId(value) {
  const result = computed(() => {
    const text = textOf(value);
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
  });
  return {
    value: computed(() => result.value.value),
    valid: computed(() => result.value.valid),
    error: computed(() => result.value.error),
    isEmpty: computed(() => result.value.isEmpty),
    birthDate: computed(() => result.value.birthDate),
    gender: computed(() => result.value.gender),
    governorate: computed(() => result.value.governorate),
    governorateCode: computed(() => result.value.governorateCode),
    parsed: computed(() => result.value.parsed),
    result,
  };
}

/**
 * Validate an Arab IBAN reactively and expose its grouped display form.
 * All returned fields are ComputedRefs.
 */
export function useIban(value) {
  const result = computed(() => {
    const text = textOf(value);
    const empty = isEmptyValue(text);
    const iban = validateIBAN(text);
    return {
      value: text,
      valid: iban.valid,
      error: empty || iban.valid ? null : 'رقم الآيبان غير صحيح',
      isEmpty: empty,
      country: iban.country,
      formatted: empty ? '' : formatIBAN(text),
      isSaudi: iban.valid && iban.country === 'SA',
    };
  });
  return {
    value: computed(() => result.value.value),
    valid: computed(() => result.value.valid),
    error: computed(() => result.value.error),
    isEmpty: computed(() => result.value.isEmpty),
    country: computed(() => result.value.country),
    formatted: computed(() => result.value.formatted),
    isSaudi: computed(() => result.value.isSaudi),
    result,
  };
}

/**
 * Convert a Gregorian date ("YYYY-MM-DD" or Date, ref or plain) to Hijri.
 * All returned fields are ComputedRefs.
 */
export function useHijriDate(date) {
  const result = computed(() => {
    const raw = unref(date);
    if (raw === null || raw === undefined || raw === '') {
      return { value: raw ?? null, valid: false, error: null, hijri: null, formatted: '' };
    }
    try {
      const hijri = gregorianToHijri(raw);
      return { value: raw, valid: true, error: null, hijri, formatted: hijri.formatted };
    } catch {
      return { value: raw, valid: false, error: 'التاريخ غير صحيح', hijri: null, formatted: '' };
    }
  });
  return {
    value: computed(() => result.value.value),
    valid: computed(() => result.value.valid),
    error: computed(() => result.value.error),
    hijri: computed(() => result.value.hijri),
    formatted: computed(() => result.value.formatted),
    result,
  };
}

/**
 * Spell a money amount in Arabic words reactively.
 * `amount` and `currency` may be refs or plain values.
 * All returned fields are ComputedRefs.
 */
export function useTafqeet(amount, currency = 'SAR') {
  const result = computed(() => {
    const rawAmount = unref(amount);
    const rawCurrency = unref(currency) ?? 'SAR';
    if (rawAmount === null || rawAmount === undefined || rawAmount === '') {
      return { value: rawAmount ?? '', valid: false, error: null, text: '' };
    }
    try {
      const text = tafqeet(rawAmount, rawCurrency);
      return { value: rawAmount, valid: true, error: null, text };
    } catch {
      return { value: rawAmount, valid: false, error: 'المبلغ غير صحيح', text: '' };
    }
  });
  return {
    value: computed(() => result.value.value),
    valid: computed(() => result.value.valid),
    error: computed(() => result.value.error),
    text: computed(() => result.value.text),
    result,
  };
}
