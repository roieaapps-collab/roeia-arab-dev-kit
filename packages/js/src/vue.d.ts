// Roeia Arab Dev Kit — TypeScript declarations for the Vue composables entry.
import type { ComputedRef, MaybeRef } from 'vue';
import type { EgyptNationalIdResult, HijriDate } from './index.js';

export interface SaudiPhoneComposableResult {
  value: ComputedRef<string>;
  valid: ComputedRef<boolean>;
  /** Arabic error message, or null when valid or still empty. */
  error: ComputedRef<string | null>;
  isEmpty: ComputedRef<boolean>;
  e164: ComputedRef<string | null>;
  local: ComputedRef<string | null>;
  country: ComputedRef<string | null>;
  formatted: ComputedRef<string>;
  result: ComputedRef<{
    value: string;
    valid: boolean;
    error: string | null;
    isEmpty: boolean;
    e164: string | null;
    local: string | null;
    country: string | null;
    formatted: string;
  }>;
}

export interface EgyptNationalIdComposableResult {
  value: ComputedRef<string>;
  valid: ComputedRef<boolean>;
  error: ComputedRef<string | null>;
  isEmpty: ComputedRef<boolean>;
  birthDate: ComputedRef<string | null>;
  gender: ComputedRef<'male' | 'female' | null>;
  governorate: ComputedRef<string | null>;
  governorateCode: ComputedRef<string | null>;
  parsed: ComputedRef<EgyptNationalIdResult>;
  result: ComputedRef<{
    value: string;
    valid: boolean;
    error: string | null;
    isEmpty: boolean;
    birthDate: string | null;
    gender: 'male' | 'female' | null;
    governorate: string | null;
    governorateCode: string | null;
    parsed: EgyptNationalIdResult;
  }>;
}

export interface IbanComposableResult {
  value: ComputedRef<string>;
  valid: ComputedRef<boolean>;
  error: ComputedRef<string | null>;
  isEmpty: ComputedRef<boolean>;
  country: ComputedRef<string | null>;
  formatted: ComputedRef<string>;
  isSaudi: ComputedRef<boolean>;
  result: ComputedRef<{
    value: string;
    valid: boolean;
    error: string | null;
    isEmpty: boolean;
    country: string | null;
    formatted: string;
    isSaudi: boolean;
  }>;
}

export interface HijriDateComposableResult {
  value: ComputedRef<string | Date | null>;
  valid: ComputedRef<boolean>;
  error: ComputedRef<string | null>;
  hijri: ComputedRef<HijriDate | null>;
  formatted: ComputedRef<string>;
  result: ComputedRef<{
    value: string | Date | null;
    valid: boolean;
    error: string | null;
    hijri: HijriDate | null;
    formatted: string;
  }>;
}

export interface TafqeetComposableResult {
  value: ComputedRef<number | string>;
  valid: ComputedRef<boolean>;
  error: ComputedRef<string | null>;
  text: ComputedRef<string>;
  result: ComputedRef<{
    value: number | string;
    valid: boolean;
    error: string | null;
    text: string;
  }>;
}

/** Validate a Saudi mobile number reactively (ref or plain value). */
export declare function useSaudiPhone(
  value: MaybeRef<string | number | null | undefined>,
): SaudiPhoneComposableResult;

/** Parse and validate an Egyptian national ID number reactively. */
export declare function useEgyptNationalId(
  value: MaybeRef<string | number | null | undefined>,
): EgyptNationalIdComposableResult;

/** Validate an Arab IBAN reactively and expose its grouped display form. */
export declare function useIban(
  value: MaybeRef<string | number | null | undefined>,
): IbanComposableResult;

/** Convert a Gregorian date ("YYYY-MM-DD" or Date) to Hijri reactively. */
export declare function useHijriDate(
  date: MaybeRef<string | Date | null | undefined>,
): HijriDateComposableResult;

/** Spell a money amount in Arabic words reactively. */
export declare function useTafqeet(
  amount: MaybeRef<number | string | null | undefined>,
  currency?: MaybeRef<string>,
): TafqeetComposableResult;
