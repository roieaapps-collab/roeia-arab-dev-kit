// Roeia Arab Dev Kit — TypeScript declarations for the React hooks entry.
import type { EgyptNationalIdResult, HijriDate } from './index.js';

export interface SaudiPhoneHookResult {
  value: string;
  valid: boolean;
  /** Arabic error message, or null when valid or still empty. */
  error: string | null;
  isEmpty: boolean;
  e164: string | null;
  local: string | null;
  country: string | null;
  /** International display form when valid, otherwise the raw value. */
  formatted: string;
}

export interface EgyptNationalIdHookResult {
  value: string;
  valid: boolean;
  error: string | null;
  isEmpty: boolean;
  birthDate: string | null;
  gender: 'male' | 'female' | null;
  governorate: string | null;
  governorateCode: string | null;
  parsed: EgyptNationalIdResult;
}

export interface IbanHookResult {
  value: string;
  valid: boolean;
  error: string | null;
  isEmpty: boolean;
  country: string | null;
  /** Grouped display form, e.g. "SA03 8000 0000 6080 1016 7519". */
  formatted: string;
  isSaudi: boolean;
}

export interface HijriDateHookResult {
  value: string | Date | null;
  valid: boolean;
  error: string | null;
  hijri: HijriDate | null;
  formatted: string;
}

export interface TafqeetHookResult {
  value: number | string;
  valid: boolean;
  error: string | null;
  /** Arabic amount in words, e.g. "فقط ... لا غير". */
  text: string;
}

/** Validate a Saudi mobile number as the user types. */
export declare function useSaudiPhone(value: string | number | null | undefined): SaudiPhoneHookResult;

/** Parse and validate an Egyptian national ID number. */
export declare function useEgyptNationalId(
  value: string | number | null | undefined,
): EgyptNationalIdHookResult;

/** Validate an Arab IBAN and expose its grouped display form. */
export declare function useIban(value: string | number | null | undefined): IbanHookResult;

/** Convert a Gregorian date ("YYYY-MM-DD" or Date) to Hijri. */
export declare function useHijriDate(date: string | Date | null | undefined): HijriDateHookResult;

/** Spell a money amount in Arabic words for invoices and cheques. */
export declare function useTafqeet(
  amount: number | string | null | undefined,
  currency?: string,
): TafqeetHookResult;
