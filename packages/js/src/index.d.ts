// Roeia Arab Dev Kit — TypeScript declarations for the core package.

export interface ArabCountry {
  /** ISO 3166-1 alpha-2 country code, e.g. "SA". */
  code: string;
  /** Arabic country name, e.g. "السعودية". */
  nameAr: string;
  /** English country name, e.g. "Saudi Arabia". */
  nameEn: string;
  /** International dialling code without "+", e.g. "966". */
  dial: string;
  /** Allowed national-significant-number lengths. */
  lengths: number[];
  /** Allowed national-significant-number prefixes (mobile ranges). */
  prefixes: string[];
  /** Whether the local form carries a leading "0". */
  trunk: boolean;
}

export interface CurrencySubunitForms {
  /** Wording for exactly 1 subunit, e.g. "هللة واحدة". */
  one: string;
  /** Wording for exactly 2 subunits, e.g. "هللتان". */
  two: string;
  /** Subunit noun used after 3–10, e.g. "هللات". */
  plural: string;
  /** Subunit noun used after 11–99, e.g. "هللة". */
  accusative: string;
  /** Subunit noun used after 100+, e.g. "هللة". */
  singular: string;
}

export interface Currency {
  /** ISO 4217 code, e.g. "SAR". */
  code: string;
  /** Display symbol, e.g. "ر.س". */
  symbol: string;
  /** Default fraction digits for formatCurrency. */
  decimals: number;
  /** Subunit name, e.g. "هللة". */
  subunit: string;
  /** Minor units per major unit, used by tafqeet. */
  subunitFactor: number;
  /** [singular nominative, dual, plural, accusative] currency names for tafqeet. */
  nameForms: [string, string, string, string];
  subunitForms: CurrencySubunitForms;
}

export interface ArabPhoneResult {
  valid: boolean;
  /** Country code such as "SA", or null when invalid. */
  country: string | null;
  /** E.164 form such as "+966512345678", or null when invalid. */
  e164: string | null;
  /** Local form such as "0512345678", or null when invalid. */
  local: string | null;
}

export interface IbanResult {
  valid: boolean;
  /**
   * Two-letter country code when it exists in the Arab IBAN length table
   * (reported even when the IBAN is invalid), otherwise null.
   */
  country: string | null;
}

export interface SaudiIdResult {
  valid: boolean;
  type: 'citizen' | 'resident' | null;
}

export interface EgyptNationalIdResult {
  valid: boolean;
  /** ISO birth date "YYYY-MM-DD", or null when invalid. */
  birthDate: string | null;
  gender: 'male' | 'female' | null;
  /** Arabic governorate name, e.g. "القاهرة". */
  governorate: string | null;
  /** Two-digit governorate code, e.g. "01". */
  governorateCode: string | null;
}

export interface HijriDate {
  year: number;
  /** 1–12. */
  month: number;
  day: number;
  /** Arabic month name, e.g. "رمضان". */
  monthName: string;
  /** e.g. "1 رمضان 1445 هـ" (western digits). */
  formatted: string;
}

export interface HijriDateInput {
  year: number;
  /** 1–12. */
  month: number;
  day: number;
}

export interface ZatcaInput {
  sellerName: string | number;
  vatNumber: string | number;
  /** ISO 8601 timestamp, e.g. "2026-12-05T02:44:00+03:00". */
  timestamp: string | number;
  /** Invoice total including VAT, e.g. "115.00". */
  total: string | number;
  /** VAT total, e.g. "15.00". */
  vatTotal: string | number;
}

export interface ZatcaFields {
  sellerName: string;
  vatNumber: string;
  timestamp: string;
  total: string;
  vatTotal: string;
}

export interface FormatNumberOptions {
  /** Digit style; default "western". */
  digits?: 'western' | 'arabic';
  /** Fraction digits; default 2. */
  decimals?: number;
}

export interface FormatCurrencyOptions {
  /** Digit style; default "western". */
  digits?: 'western' | 'arabic';
  /** Fraction digits; defaults to the currency's own decimals. */
  decimals?: number;
}

export interface RelativeTimeOptions {
  /** Digit style for the number; default "arabic". */
  digits?: 'arabic' | 'western';
}

export type CurrencyCode =
  | 'SAR' | 'EGP' | 'AED' | 'KWD' | 'QAR' | 'BHD' | 'OMR' | 'JOD' | 'USD';

/** Arab countries supported by the phone validators, in matching order. */
export declare const ARAB_COUNTRIES: ArabCountry[];

/** Supported currencies keyed by ISO code. */
export declare const CURRENCIES: Record<string, Currency>;

/** Egyptian governorate names keyed by their two-digit national-ID code. */
export declare const EGYPT_GOVERNORATES: Record<string, string>;

/** Hijri month names; index 0 is Muharram. */
export declare const HIJRI_MONTHS: string[];

/** IBAN total lengths for Arab countries. */
export declare const IBAN_LENGTHS: Record<string, number>;

/**
 * Validate a Saudi mobile number.
 * Accepts 05xxxxxxxx, 5xxxxxxxx, 9665…, +9665… and 009665…
 * (Arabic-Indic digits and spaces/dashes/parentheses are tolerated).
 */
export declare function isSaudiPhone(value: string | number): boolean;

/**
 * Validate an Egyptian mobile number (010/011/012/015 prefixes)
 * in local, +20 and 0020 forms.
 */
export declare function isEgyptPhone(value: string | number): boolean;

/**
 * Validate a mobile number from any supported Arab country and
 * normalize it to E.164 and local forms.
 */
export declare function validateArabPhone(value: string | number): ArabPhoneResult;

/** Validate an Arab IBAN (mod-97 checksum + registry length). */
export declare function validateIBAN(value: string | number): IbanResult;

/** Validate a Saudi IBAN specifically. */
export declare function isSaudiIBAN(value: string | number): boolean;

/** Saudi VAT number: 15 digits, starting and ending with 3. */
export declare function isSaudiVAT(value: string | number): boolean;

/** Saudi commercial registration number: exactly 10 digits. */
export declare function isSaudiCR(value: string | number): boolean;

/**
 * Parse a Saudi national ID / Iqama number (10 digits, Luhn check).
 * First digit 1 = citizen, 2 = resident.
 */
export declare function parseSaudiID(value: string | number): SaudiIdResult;

/**
 * Parse an Egyptian national ID number: birth date, gender and governorate.
 * The official check-digit algorithm is not public and is not verified.
 */
export declare function parseEgyptNationalID(value: string | number): EgyptNationalIdResult;

/** Convert western digits 0-9 to Arabic-Indic digits ٠-٩. */
export declare function toArabicDigits(value: string | number): string;

/** Convert Arabic-Indic (٠-٩) and Persian (۰-۹) digits to western digits. */
export declare function toEnglishDigits(value: string | number): string;

/**
 * Format an Arab phone number.
 * style "intl" → "+966 512 345 678"; style "local" → "0512 345 678".
 * Invalid numbers are returned unchanged.
 */
export declare function formatPhone(value: string | number, style?: 'intl' | 'local'): string;

/** Format an IBAN in groups of four: "SA03 8000 0000 6080 1016 7519". */
export declare function formatIBAN(value: string | number): string;

/**
 * Format a number with thousands grouping and fixed decimals.
 * Rounds half away from zero. Throws for non-finite values.
 */
export declare function formatNumber(value: number | string, options?: FormatNumberOptions): string;

/**
 * Format an amount with its currency symbol, e.g. "1,234.50 ر.س".
 * Throws for an unknown currency code.
 */
export declare function formatCurrency(
  amount: number | string,
  currency?: CurrencyCode | (string & {}),
  options?: FormatCurrencyOptions,
): string;

/**
 * Convert a Gregorian date ("YYYY-MM-DD" or Date) to Hijri.
 * Uses the Umm al-Qura calendar via Intl when available and falls back to
 * the tabular civil algorithm (the two can differ by one day).
 */
export declare function gregorianToHijri(date: string | Date): HijriDate;

/** Convert a Hijri date to a Gregorian "YYYY-MM-DD" string (tabular civil). */
export declare function hijriToGregorian(hijri: HijriDateInput): string;

/**
 * Spell an integer in Arabic words.
 * Supports 0..999,999,999,999; throws outside that range or for non-integers.
 */
export declare function numberToArabicWords(value: number | string): string;

/**
 * Spell a money amount in Arabic, cheque style:
 * "فقط ألف ومئتان وأربعة وثلاثون ريالاً سعودياً وخمسون هللة لا غير".
 * Throws for negative amounts and unknown currencies.
 */
export declare function tafqeet(
  amount: number | string,
  currency?: CurrencyCode | (string & {}),
): string;

/**
 * Build a ZATCA QR payload (base64 TLV, tags 1–5) for a simplified
 * tax invoice. Values are stringified exactly as given.
 */
export declare function zatcaQR(input: ZatcaInput): string;

/**
 * Parse a ZATCA QR payload back into its fields (all strings).
 * Throws on malformed input.
 */
export declare function parseZatcaQR(base64: string): ZatcaFields;

/**
 * Normalize Arabic text for search: strips diacritics/tatweel, folds
 * أ إ آ ٱ → ا, ة → ه, ى → ي, ؤ → و, ئ → ي, westernizes digits,
 * collapses whitespace.
 */
export declare function normalizeArabic(value: string | number): string;

/** Build an Arabic-preserving URL slug: "أفضل 10 أدوات!" → "افضل-10-ادوات". */
export declare function arabicSlug(value: string | number): string;

/**
 * Human relative time in Arabic: "منذ ٥ دقائق", "بعد ساعتين", "الآن".
 * `now` defaults to the current time; an options object may be passed
 * in its place.
 */
export declare function relativeTimeArabic(
  date: Date | string | number,
  now?: Date | string | number | RelativeTimeOptions,
  options?: RelativeTimeOptions,
): string;
