<?php

declare(strict_types=1);

namespace Roeia\ArabDevKit;

use DateTimeInterface;
use InvalidArgumentException;

/**
 * Roeia Arab Dev Kit — PHP port.
 *
 * Static API mirroring the JavaScript package exactly (camelCase method names,
 * camelCase result keys). Semantics are frozen by the shared contract and
 * proven by test/vectors.json (see test/php/run.php).
 *
 * Hijri conversion uses the tabular (civil) Islamic calendar. It can differ
 * by ±1 day from the Umm al-Qura calendar used by JS Intl in some months.
 */
class ArabDevKit
{
    /** @var array<int, array{code:string,nameAr:string,nameEn:string,dial:string,lengths:int[],prefixes:string[],trunk:bool}> */
    public const ARAB_COUNTRIES = [
        ['code' => 'SA', 'nameAr' => 'السعودية', 'nameEn' => 'Saudi Arabia', 'dial' => '966', 'lengths' => [9], 'prefixes' => ['5'], 'trunk' => true],
        ['code' => 'EG', 'nameAr' => 'مصر', 'nameEn' => 'Egypt', 'dial' => '20', 'lengths' => [10], 'prefixes' => ['10', '11', '12', '15'], 'trunk' => true],
        ['code' => 'AE', 'nameAr' => 'الإمارات', 'nameEn' => 'United Arab Emirates', 'dial' => '971', 'lengths' => [9], 'prefixes' => ['5'], 'trunk' => true],
        ['code' => 'KW', 'nameAr' => 'الكويت', 'nameEn' => 'Kuwait', 'dial' => '965', 'lengths' => [8], 'prefixes' => ['5', '6', '9'], 'trunk' => false],
        ['code' => 'QA', 'nameAr' => 'قطر', 'nameEn' => 'Qatar', 'dial' => '974', 'lengths' => [8], 'prefixes' => ['3', '5', '6', '7'], 'trunk' => false],
        ['code' => 'BH', 'nameAr' => 'البحرين', 'nameEn' => 'Bahrain', 'dial' => '973', 'lengths' => [8], 'prefixes' => ['3', '6'], 'trunk' => false],
        ['code' => 'OM', 'nameAr' => 'عمان', 'nameEn' => 'Oman', 'dial' => '968', 'lengths' => [8], 'prefixes' => ['7', '9'], 'trunk' => false],
        ['code' => 'JO', 'nameAr' => 'الأردن', 'nameEn' => 'Jordan', 'dial' => '962', 'lengths' => [9], 'prefixes' => ['7'], 'trunk' => true],
        ['code' => 'MA', 'nameAr' => 'المغرب', 'nameEn' => 'Morocco', 'dial' => '212', 'lengths' => [9], 'prefixes' => ['6', '7'], 'trunk' => true],
        ['code' => 'DZ', 'nameAr' => 'الجزائر', 'nameEn' => 'Algeria', 'dial' => '213', 'lengths' => [9], 'prefixes' => ['5', '6', '7'], 'trunk' => true],
        ['code' => 'TN', 'nameAr' => 'تونس', 'nameEn' => 'Tunisia', 'dial' => '216', 'lengths' => [8], 'prefixes' => ['2', '5', '9'], 'trunk' => false],
        ['code' => 'IQ', 'nameAr' => 'العراق', 'nameEn' => 'Iraq', 'dial' => '964', 'lengths' => [10], 'prefixes' => ['7'], 'trunk' => true],
        ['code' => 'LB', 'nameAr' => 'لبنان', 'nameEn' => 'Lebanon', 'dial' => '961', 'lengths' => [7, 8], 'prefixes' => ['3', '7', '8'], 'trunk' => false],
        ['code' => 'PS', 'nameAr' => 'فلسطين', 'nameEn' => 'Palestine', 'dial' => '970', 'lengths' => [9], 'prefixes' => ['5'], 'trunk' => true],
        ['code' => 'SY', 'nameAr' => 'سوريا', 'nameEn' => 'Syria', 'dial' => '963', 'lengths' => [9], 'prefixes' => ['9'], 'trunk' => true],
        ['code' => 'YE', 'nameAr' => 'اليمن', 'nameEn' => 'Yemen', 'dial' => '967', 'lengths' => [9], 'prefixes' => ['7'], 'trunk' => true],
        ['code' => 'SD', 'nameAr' => 'السودان', 'nameEn' => 'Sudan', 'dial' => '249', 'lengths' => [9], 'prefixes' => ['9'], 'trunk' => false],
        ['code' => 'LY', 'nameAr' => 'ليبيا', 'nameEn' => 'Libya', 'dial' => '218', 'lengths' => [9], 'prefixes' => ['9'], 'trunk' => true],
    ];

    /** @var array<string, array{code:string,symbol:string,decimals:int,subunit:string,subunitFactor:int,nameForms:string[],subunitForms:array<string,string>}> */
    public const CURRENCIES = [
        'SAR' => [
            'code' => 'SAR', 'symbol' => 'ر.س', 'decimals' => 2, 'subunit' => 'هللة', 'subunitFactor' => 100,
            'nameForms' => ['ريال سعودي', 'ريالان سعوديان', 'ريالات سعودية', 'ريالاً سعودياً'],
            'subunitForms' => ['one' => 'هللة واحدة', 'dual' => 'هللتان', 'plural' => 'هللات', 'accusative' => 'هللة', 'singular' => 'هللة'],
        ],
        'EGP' => [
            'code' => 'EGP', 'symbol' => 'ج.م', 'decimals' => 2, 'subunit' => 'قرش', 'subunitFactor' => 100,
            'nameForms' => ['جنيه مصري', 'جنيهان مصريان', 'جنيهات مصرية', 'جنيهاً مصرياً'],
            'subunitForms' => ['one' => 'قرش واحد', 'dual' => 'قرشان', 'plural' => 'قروش', 'accusative' => 'قرشاً', 'singular' => 'قرش'],
        ],
        'AED' => [
            'code' => 'AED', 'symbol' => 'د.إ', 'decimals' => 2, 'subunit' => 'فلس', 'subunitFactor' => 100,
            'nameForms' => ['درهم إماراتي', 'درهمان إماراتيان', 'دراهم إماراتية', 'درهماً إماراتياً'],
            'subunitForms' => ['one' => 'فلس واحد', 'dual' => 'فلسان', 'plural' => 'فلوس', 'accusative' => 'فلساً', 'singular' => 'فلس'],
        ],
        'KWD' => [
            'code' => 'KWD', 'symbol' => 'د.ك', 'decimals' => 3, 'subunit' => 'فلس', 'subunitFactor' => 1000,
            'nameForms' => ['دينار كويتي', 'ديناران كويتيان', 'دنانير كويتية', 'ديناراً كويتياً'],
            'subunitForms' => ['one' => 'فلس واحد', 'dual' => 'فلسان', 'plural' => 'فلوس', 'accusative' => 'فلساً', 'singular' => 'فلس'],
        ],
        'QAR' => [
            'code' => 'QAR', 'symbol' => 'ر.ق', 'decimals' => 2, 'subunit' => 'درهم', 'subunitFactor' => 100,
            'nameForms' => ['ريال قطري', 'ريالان قطريان', 'ريالات قطرية', 'ريالاً قطرياً'],
            'subunitForms' => ['one' => 'درهم واحد', 'dual' => 'درهمان', 'plural' => 'دراهم', 'accusative' => 'درهماً', 'singular' => 'درهم'],
        ],
        'BHD' => [
            'code' => 'BHD', 'symbol' => 'د.ب', 'decimals' => 3, 'subunit' => 'فلس', 'subunitFactor' => 1000,
            'nameForms' => ['دينار بحريني', 'ديناران بحرينيان', 'دنانير بحرينية', 'ديناراً بحرينياً'],
            'subunitForms' => ['one' => 'فلس واحد', 'dual' => 'فلسان', 'plural' => 'فلوس', 'accusative' => 'فلساً', 'singular' => 'فلس'],
        ],
        'OMR' => [
            'code' => 'OMR', 'symbol' => 'ر.ع', 'decimals' => 3, 'subunit' => 'بيسة', 'subunitFactor' => 1000,
            'nameForms' => ['ريال عماني', 'ريالان عمانيان', 'ريالات عمانية', 'ريالاً عمانياً'],
            'subunitForms' => ['one' => 'بيسة واحدة', 'dual' => 'بيستان', 'plural' => 'بيسات', 'accusative' => 'بيسة', 'singular' => 'بيسة'],
        ],
        'JOD' => [
            'code' => 'JOD', 'symbol' => 'د.أ', 'decimals' => 3, 'subunit' => 'قرش', 'subunitFactor' => 100,
            'nameForms' => ['دينار أردني', 'ديناران أردنيان', 'دنانير أردنية', 'ديناراً أردنياً'],
            'subunitForms' => ['one' => 'قرش واحد', 'dual' => 'قرشان', 'plural' => 'قروش', 'accusative' => 'قرشاً', 'singular' => 'قرش'],
        ],
        'USD' => [
            'code' => 'USD', 'symbol' => '$', 'decimals' => 2, 'subunit' => 'سنت', 'subunitFactor' => 100,
            'nameForms' => ['دولار أمريكي', 'دولاران أمريكيان', 'دولارات أمريكية', 'دولاراً أمريكياً'],
            'subunitForms' => ['one' => 'سنت واحد', 'dual' => 'سنتان', 'plural' => 'سنتات', 'accusative' => 'سنتاً', 'singular' => 'سنت'],
        ],
    ];

    /**
     * Egyptian governorate names keyed by two-digit code.
     * Note: PHP casts numeric string keys without a leading zero to int
     * (e.g. '11' becomes 11); lookups with the string code still work.
     *
     * @var array<string|int, string>
     */
    public const EGYPT_GOVERNORATES = [
        '01' => 'القاهرة', '02' => 'الإسكندرية', '03' => 'بورسعيد', '04' => 'السويس',
        '11' => 'دمياط', '12' => 'الدقهلية', '13' => 'الشرقية', '14' => 'القليوبية',
        '15' => 'كفر الشيخ', '16' => 'الغربية', '17' => 'المنوفية', '18' => 'البحيرة',
        '19' => 'الإسماعيلية', '21' => 'الجيزة', '22' => 'بني سويف', '23' => 'الفيوم',
        '24' => 'المنيا', '25' => 'أسيوط', '26' => 'سوهاج', '27' => 'قنا',
        '28' => 'أسوان', '29' => 'الأقصر', '31' => 'البحر الأحمر', '32' => 'الوادي الجديد',
        '33' => 'مطروح', '34' => 'شمال سيناء', '35' => 'جنوب سيناء', '88' => 'خارج الجمهورية',
    ];

    /** @var string[] */
    public const HIJRI_MONTHS = [
        'محرم', 'صفر', 'ربيع الأول', 'ربيع الثاني', 'جمادى الأولى', 'جمادى الثانية',
        'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة',
    ];

    /** @var array<string, int> IBAN total lengths per Arab country. */
    private const IBAN_LENGTHS = [
        'SA' => 24, 'AE' => 23, 'KW' => 30, 'QA' => 29, 'BH' => 22, 'EG' => 29,
        'JO' => 30, 'MA' => 28, 'DZ' => 24, 'TN' => 24, 'IQ' => 23, 'LB' => 28,
        'PS' => 29, 'MR' => 27, 'SD' => 18, 'LY' => 25,
    ];

    // ------------------------------------------------------------------ data

    /** @return array<int, array{code:string,nameAr:string,nameEn:string,dial:string,lengths:int[],prefixes:string[],trunk:bool}> */
    public static function arabCountries(): array
    {
        return self::ARAB_COUNTRIES;
    }

    /** @return array<string, array{code:string,symbol:string,decimals:int,subunit:string,subunitFactor:int,nameForms:string[],subunitForms:array<string,string>}> */
    public static function currencies(): array
    {
        return self::CURRENCIES;
    }

    /** @return array<string|int, string> */
    public static function egyptGovernorates(): array
    {
        return self::EGYPT_GOVERNORATES;
    }

    /** @return string[] */
    public static function hijriMonths(): array
    {
        return self::HIJRI_MONTHS;
    }

    // ------------------------------------------------------------ validators

    public static function isSaudiPhone(string|int $v): bool
    {
        $v = self::cleanPhone((string) $v);

        return preg_match('/^(?:\+966|00966|966|0)?(5\d{8})$/', $v) === 1;
    }

    public static function isEgyptPhone(string|int $v): bool
    {
        $v = self::cleanPhone((string) $v);

        return preg_match('/^(?:\+20|0020|20|0)?(1[0125]\d{8})$/', $v) === 1;
    }

    /** @return array{valid:bool,country:?string,e164:?string,local:?string} */
    public static function validateArabPhone(string|int $v): array
    {
        $invalid = ['valid' => false, 'country' => null, 'e164' => null, 'local' => null];
        $v = self::cleanPhone((string) $v);
        if ($v === '') {
            return $invalid;
        }

        if (str_starts_with($v, '+') || str_starts_with($v, '00')) {
            $digits = str_starts_with($v, '+') ? substr($v, 1) : substr($v, 2);
            if ($digits === '' || !ctype_digit($digits)) {
                return $invalid;
            }
            // Longest dial-code match wins.
            $byDialLength = self::ARAB_COUNTRIES;
            usort($byDialLength, static fn (array $a, array $b): int => strlen($b['dial']) <=> strlen($a['dial']));
            foreach ($byDialLength as $country) {
                if (str_starts_with($digits, $country['dial'])) {
                    $nsn = substr($digits, strlen($country['dial']));
                    if (self::nsnMatches($nsn, $country)) {
                        return self::phoneResult($country, $nsn);
                    }

                    return $invalid;
                }
            }

            return $invalid;
        }

        if (!ctype_digit($v)) {
            return $invalid;
        }
        $nsn = str_starts_with($v, '0') ? substr($v, 1) : $v;
        foreach (self::ARAB_COUNTRIES as $country) {
            if (self::nsnMatches($nsn, $country)) {
                return self::phoneResult($country, $nsn);
            }
        }

        return $invalid;
    }

    /** @return array{valid:bool,country:?string} */
    public static function validateIBAN(string|int $v): array
    {
        $v = strtoupper((string) preg_replace('/\s+/', '', self::toEnglishDigits((string) $v)));
        $code = substr($v, 0, 2);
        $knownLength = self::IBAN_LENGTHS[$code] ?? null;
        $country = $knownLength !== null ? $code : null;

        $valid = $knownLength !== null
            && strlen($v) === $knownLength
            && preg_match('/^[A-Z]{2}[0-9]{2}[A-Z0-9]+$/', $v) === 1
            && self::ibanMod97($v) === 1;

        return ['valid' => $valid, 'country' => $country];
    }

    public static function isSaudiIBAN(string|int $v): bool
    {
        $result = self::validateIBAN($v);

        return $result['valid'] && $result['country'] === 'SA';
    }

    public static function isSaudiVAT(string|int $v): bool
    {
        $v = self::digitsOnly((string) $v);

        return preg_match('/^3\d{13}3$/', $v) === 1;
    }

    public static function isSaudiCR(string|int $v): bool
    {
        $v = self::digitsOnly((string) $v);

        return preg_match('/^\d{10}$/', $v) === 1;
    }

    /** @return array{valid:bool,type:?string} */
    public static function parseSaudiID(string|int $v): array
    {
        $invalid = ['valid' => false, 'type' => null];
        $v = self::digitsOnly((string) $v);
        if (preg_match('/^\d{10}$/', $v) !== 1) {
            return $invalid;
        }
        $type = match ($v[0]) {
            '1' => 'citizen',
            '2' => 'resident',
            default => null,
        };
        if ($type === null || !self::luhnPasses($v)) {
            return $invalid;
        }

        return ['valid' => true, 'type' => $type];
    }

    /**
     * Parses an Egyptian national ID. Validates structure, birth date and
     * governorate code only — the official check-digit algorithm is not
     * public, so no check-digit verification is claimed.
     *
     * @return array{valid:bool,birthDate:?string,gender:?string,governorate:?string,governorateCode:?string}
     */
    public static function parseEgyptNationalID(string|int $v): array
    {
        $invalid = ['valid' => false, 'birthDate' => null, 'gender' => null, 'governorate' => null, 'governorateCode' => null];
        $v = self::digitsOnly((string) $v);
        if (preg_match('/^\d{14}$/', $v) !== 1) {
            return $invalid;
        }

        $century = match ($v[0]) {
            '2' => 1900,
            '3' => 2000,
            default => null,
        };
        if ($century === null) {
            return $invalid;
        }

        $year = $century + (int) substr($v, 1, 2);
        $month = (int) substr($v, 3, 2);
        $day = (int) substr($v, 5, 2);
        if (!checkdate($month, $day, $year)) {
            return $invalid;
        }

        $governorateCode = substr($v, 7, 2);
        $governorate = self::EGYPT_GOVERNORATES[$governorateCode] ?? null;
        if ($governorate === null) {
            return $invalid;
        }

        $gender = ((int) $v[12]) % 2 === 1 ? 'male' : 'female';

        return [
            'valid' => true,
            'birthDate' => sprintf('%04d-%02d-%02d', $year, $month, $day),
            'gender' => $gender,
            'governorate' => $governorate,
            'governorateCode' => $governorateCode,
        ];
    }

    // ------------------------------------------------------------ formatters

    public static function toArabicDigits(string|int|float $v): string
    {
        return strtr((string) $v, [
            '0' => '٠', '1' => '١', '2' => '٢', '3' => '٣', '4' => '٤',
            '5' => '٥', '6' => '٦', '7' => '٧', '8' => '٨', '9' => '٩',
        ]);
    }

    public static function toEnglishDigits(string|int|float $v): string
    {
        return strtr((string) $v, [
            '٠' => '0', '١' => '1', '٢' => '2', '٣' => '3', '٤' => '4',
            '٥' => '5', '٦' => '6', '٧' => '7', '٨' => '8', '٩' => '9',
            '۰' => '0', '۱' => '1', '۲' => '2', '۳' => '3', '۴' => '4',
            '۵' => '5', '۶' => '6', '۷' => '7', '۸' => '8', '۹' => '9',
        ]);
    }

    /** @param string $style 'intl'|'local' */
    public static function formatPhone(string|int $v, string $style = 'intl'): string
    {
        $original = (string) $v;
        $result = self::validateArabPhone($original);
        if (!$result['valid']) {
            return $original;
        }

        $country = null;
        foreach (self::ARAB_COUNTRIES as $candidate) {
            if ($candidate['code'] === $result['country']) {
                $country = $candidate;
                break;
            }
        }
        // $country is always found for a valid result.
        $nsn = substr((string) $result['e164'], 1 + strlen($country['dial']));

        if ($style === 'local') {
            return self::groupLocal((string) $result['local']);
        }

        return '+' . $country['dial'] . ' ' . self::groupNsn($nsn);
    }

    public static function formatIBAN(string|int $v): string
    {
        $v = strtoupper((string) preg_replace('/\s+/', '', self::toEnglishDigits((string) $v)));

        return implode(' ', str_split($v, 4));
    }

    /**
     * @param array{digits?:string,decimals?:int} $options digits: 'western'|'arabic'
     */
    public static function formatNumber(int|float $n, array $options = []): string
    {
        $digits = $options['digits'] ?? 'western';
        $decimals = $options['decimals'] ?? 2;

        $formatted = number_format((float) $n, $decimals, '.', ',');
        if ($digits === 'arabic') {
            $formatted = strtr($formatted, [',' => '٬', '.' => '٫']);
            $formatted = self::toArabicDigits($formatted);
        }

        return $formatted;
    }

    /**
     * @param array{digits?:string,decimals?:int} $options
     * @throws InvalidArgumentException on unknown currency
     */
    public static function formatCurrency(int|float $amount, string $currency = 'SAR', array $options = []): string
    {
        $meta = self::CURRENCIES[$currency] ?? null;
        if ($meta === null) {
            throw new InvalidArgumentException("Unknown currency: {$currency}");
        }
        $options['decimals'] = $options['decimals'] ?? $meta['decimals'];

        return self::formatNumber($amount, $options) . ' ' . $meta['symbol'];
    }

    // ----------------------------------------------------------------- hijri

    /**
     * Tabular (civil) Hijri conversion; may differ ±1 day from Umm al-Qura.
     *
     * @return array{year:int,month:int,day:int,monthName:string,formatted:string}
     * @throws InvalidArgumentException on an invalid Gregorian date
     */
    public static function gregorianToHijri(string|DateTimeInterface $date): array
    {
        if ($date instanceof DateTimeInterface) {
            $year = (int) $date->format('Y');
            $month = (int) $date->format('m');
            $day = (int) $date->format('d');
        } else {
            if (preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', trim($date), $m) !== 1
                || !checkdate((int) $m[2], (int) $m[3], (int) $m[1])) {
                throw new InvalidArgumentException("Invalid Gregorian date: {$date}");
            }
            $year = (int) $m[1];
            $month = (int) $m[2];
            $day = (int) $m[3];
        }

        $hijri = self::jdnToHijri(self::gregorianToJdn($year, $month, $day));
        $monthName = self::HIJRI_MONTHS[$hijri['month'] - 1];

        return [
            'year' => $hijri['year'],
            'month' => $hijri['month'],
            'day' => $hijri['day'],
            'monthName' => $monthName,
            'formatted' => "{$hijri['day']} {$monthName} {$hijri['year']} هـ",
        ];
    }

    /**
     * @param array{year:int,month:int,day:int} $hijri
     * @throws InvalidArgumentException on an invalid Hijri date
     */
    public static function hijriToGregorian(array $hijri): string
    {
        $year = $hijri['year'] ?? null;
        $month = $hijri['month'] ?? null;
        $day = $hijri['day'] ?? null;
        if (!is_int($year) || !is_int($month) || !is_int($day) || $year < 1 || $month < 1 || $month > 12 || $day < 1) {
            throw new InvalidArgumentException('Invalid Hijri date');
        }
        $maxDay = $month % 2 === 1 ? 30 : 29;
        if ($month === 12 && self::isHijriLeapYear($year)) {
            $maxDay = 30;
        }
        if ($day > $maxDay) {
            throw new InvalidArgumentException('Invalid Hijri date');
        }

        $g = self::jdnToGregorian(self::hijriToJdn($year, $month, $day));

        return sprintf('%04d-%02d-%02d', $g['year'], $g['month'], $g['day']);
    }

    // --------------------------------------------------------------- tafqeet

    /**
     * @throws InvalidArgumentException outside 0..999,999,999,999 or non-integer
     */
    public static function numberToArabicWords(int|float $n): string
    {
        if (is_float($n) && floor($n) !== $n) {
            throw new InvalidArgumentException('numberToArabicWords expects an integer');
        }
        $n = (int) $n;
        if ($n < 0 || $n > 999999999999) {
            throw new InvalidArgumentException('numberToArabicWords range is 0..999999999999');
        }
        if ($n === 0) {
            return 'صفر';
        }

        $scales = [
            1 => ['ألف', 'ألفان', 'آلاف', 'ألفاً'],
            2 => ['مليون', 'مليونان', 'ملايين', 'مليوناً'],
            3 => ['مليار', 'ملياران', 'مليارات', 'ملياراً'],
        ];

        $parts = [];
        for ($scale = 3; $scale >= 1; $scale--) {
            $divisor = 1000 ** $scale;
            $group = intdiv($n, $divisor) % 1000;
            if ($group > 0) {
                $parts[] = self::scalePhrase($group, $scales[$scale]);
            }
        }
        $units = $n % 1000;
        if ($units > 0) {
            $parts[] = self::below1000($units);
        }

        return implode(' و', $parts);
    }

    /**
     * @throws InvalidArgumentException on negative amount or unknown currency
     */
    public static function tafqeet(int|float $amount, string $currency = 'SAR'): string
    {
        $meta = self::CURRENCIES[$currency] ?? null;
        if ($meta === null) {
            throw new InvalidArgumentException("Unknown currency: {$currency}");
        }
        if ($amount < 0) {
            throw new InvalidArgumentException('tafqeet does not accept negative amounts');
        }

        $factor = $meta['subunitFactor'];
        $total = (int) round((float) $amount * $factor);
        [$singularNom, $dual, $plural, $accusative] = $meta['nameForms'];

        if ($total === 0) {
            return "فقط صفر {$singularNom} لا غير";
        }

        $int = intdiv($total, $factor);
        $sub = $total % $factor;

        $parts = [];
        if ($int > 0) {
            if ($int === 1) {
                $parts[] = $singularNom . ' واحد';
            } elseif ($int === 2) {
                $parts[] = $dual;
            } else {
                $r = $int % 100;
                $form = ($r >= 3 && $r <= 10) ? $plural : (($r >= 11 && $r <= 99) ? $accusative : $singularNom);
                $parts[] = self::numberToArabicWords($int) . ' ' . $form;
            }
        }

        if ($sub > 0) {
            $sf = $meta['subunitForms'];
            if ($sub === 1) {
                $parts[] = $sf['one'];
            } elseif ($sub === 2) {
                $parts[] = $sf['dual'];
            } elseif ($sub <= 10) {
                $parts[] = self::numberToArabicWords($sub) . ' ' . $sf['plural'];
            } elseif ($sub <= 99) {
                $parts[] = self::numberToArabicWords($sub) . ' ' . $sf['accusative'];
            } else {
                $parts[] = self::numberToArabicWords($sub) . ' ' . $sf['singular'];
            }
        }

        return 'فقط ' . implode(' و', $parts) . ' لا غير';
    }

    // ----------------------------------------------------------------- zatca

    /**
     * @param array{sellerName:string,vatNumber:string,timestamp:string,total:string|int|float,vatTotal:string|int|float} $data
     * @throws InvalidArgumentException on missing fields or oversized values
     */
    public static function zatcaQR(array $data): string
    {
        $fields = [
            1 => $data['sellerName'] ?? null,
            2 => $data['vatNumber'] ?? null,
            3 => $data['timestamp'] ?? null,
            4 => $data['total'] ?? null,
            5 => $data['vatTotal'] ?? null,
        ];

        $tlv = '';
        foreach ($fields as $tag => $value) {
            if ($value === null) {
                throw new InvalidArgumentException("zatcaQR missing field for tag {$tag}");
            }
            $value = (string) $value;
            $length = strlen($value); // UTF-8 byte length
            if ($length > 255) {
                throw new InvalidArgumentException('zatcaQR field exceeds 255 bytes');
            }
            $tlv .= chr($tag) . chr($length) . $value;
        }

        return base64_encode($tlv);
    }

    /**
     * @return array{sellerName:string,vatNumber:string,timestamp:string,total:string,vatTotal:string}
     * @throws InvalidArgumentException on malformed input
     */
    public static function parseZatcaQR(string $base64): array
    {
        $binary = base64_decode(trim($base64), true);
        if ($binary === false || $binary === '') {
            throw new InvalidArgumentException('Invalid ZATCA QR payload');
        }

        $tags = [];
        $offset = 0;
        $total = strlen($binary);
        while ($offset < $total) {
            if ($offset + 2 > $total) {
                throw new InvalidArgumentException('Invalid ZATCA QR payload');
            }
            $tag = ord($binary[$offset]);
            $length = ord($binary[$offset + 1]);
            if ($offset + 2 + $length > $total) {
                throw new InvalidArgumentException('Invalid ZATCA QR payload');
            }
            $tags[$tag] = substr($binary, $offset + 2, $length);
            $offset += 2 + $length;
        }

        foreach ([1, 2, 3, 4, 5] as $required) {
            if (!array_key_exists($required, $tags)) {
                throw new InvalidArgumentException('Invalid ZATCA QR payload');
            }
        }

        return [
            'sellerName' => $tags[1],
            'vatNumber' => $tags[2],
            'timestamp' => $tags[3],
            'total' => $tags[4],
            'vatTotal' => $tags[5],
        ];
    }

    // ------------------------------------------------------------------ text

    public static function normalizeArabic(string $s): string
    {
        // Strip diacritics (U+064B–U+0652, U+0670) and tatweel (U+0640).
        $s = (string) preg_replace('/[\x{064B}-\x{0652}\x{0670}\x{0640}]/u', '', $s);
        $s = strtr($s, [
            'أ' => 'ا', 'إ' => 'ا', 'آ' => 'ا', 'ٱ' => 'ا',
            'ة' => 'ه', 'ى' => 'ي', 'ؤ' => 'و', 'ئ' => 'ي',
        ]);
        $s = self::toEnglishDigits($s);
        $s = (string) preg_replace('/\s+/u', ' ', $s);

        return trim($s);
    }

    public static function arabicSlug(string $s): string
    {
        $s = mb_strtolower(self::normalizeArabic($s), 'UTF-8');
        $s = (string) preg_replace('/[^a-z0-9\x{0600}-\x{06FF}]+/u', '-', $s);

        return trim($s, '-');
    }

    /**
     * @param array{digits?:string} $options digits: 'arabic' (default)|'western'
     * @throws InvalidArgumentException on unparseable dates
     */
    public static function relativeTimeArabic(
        string|int|DateTimeInterface $date,
        string|int|DateTimeInterface|null $now = null,
        array $options = []
    ): string {
        $digits = $options['digits'] ?? 'arabic';
        $diff = self::toTimestamp($now ?? time()) - self::toTimestamp($date);
        $abs = abs($diff);

        if ($abs < 10) {
            return 'الآن';
        }

        // [one, dualPast, plural 3-10, singular 11+, dualFuture]
        $forms = [
            'second' => ['ثانية', 'ثانيتان', 'ثوانٍ', 'ثانية', 'ثانيتين'],
            'minute' => ['دقيقة', 'دقيقتان', 'دقائق', 'دقيقة', 'دقيقتين'],
            'hour' => ['ساعة', 'ساعتان', 'ساعات', 'ساعة', 'ساعتين'],
            'day' => ['يوم', 'يومان', 'أيام', 'يوماً', 'يومين'],
            'week' => ['أسبوع', 'أسبوعان', 'أسابيع', 'أسبوعاً', 'أسبوعين'],
            'month' => ['شهر', 'شهران', 'أشهر', 'شهراً', 'شهرين'],
            'year' => ['سنة', 'سنتان', 'سنوات', 'سنة', 'سنتين'],
        ];
        $thresholds = [
            'year' => 31536000, 'month' => 2592000, 'week' => 604800,
            'day' => 86400, 'hour' => 3600, 'minute' => 60, 'second' => 1,
        ];

        $unit = 'second';
        $n = $abs;
        foreach ($thresholds as $name => $seconds) {
            if ($abs >= $seconds) {
                $unit = $name;
                $n = intdiv($abs, $seconds);
                break;
            }
        }

        [$one, $dualPast, $plural, $singular11, $dualFuture] = $forms[$unit];
        $num = $digits === 'western' ? (string) $n : self::toArabicDigits($n);

        if ($diff >= 0) {
            if ($n === 1) {
                return 'منذ ' . $one;
            }
            if ($n === 2) {
                return 'منذ ' . $dualPast;
            }

            return 'منذ ' . $num . ' ' . ($n <= 10 ? $plural : $singular11);
        }

        if ($n === 1) {
            return 'بعد ' . $one;
        }
        if ($n === 2) {
            return 'بعد ' . $dualFuture;
        }

        return 'بعد ' . $num . ' ' . ($n <= 10 ? $plural : $singular11);
    }

    // -------------------------------------------------------------- internal

    /**
     * Allows the Laravel Facade (which resolves an instance) to proxy the
     * static API. Direct static calls remain the primary usage.
     */
    public function __call(string $method, array $arguments): mixed
    {
        return self::{$method}(...$arguments);
    }

    private static function cleanPhone(string $v): string
    {
        $v = self::toEnglishDigits($v);

        return (string) preg_replace('/[\s\-()]+/', '', $v);
    }

    private static function digitsOnly(string $v): string
    {
        return (string) preg_replace('/\s+/', '', self::toEnglishDigits($v));
    }

    /** @param array{code:string,dial:string,lengths:int[],prefixes:string[],trunk:bool} $country */
    private static function nsnMatches(string $nsn, array $country): bool
    {
        if (!in_array(strlen($nsn), $country['lengths'], true)) {
            return false;
        }
        foreach ($country['prefixes'] as $prefix) {
            if (str_starts_with($nsn, $prefix)) {
                return true;
            }
        }

        return false;
    }

    /**
     * @param array{code:string,dial:string,trunk:bool} $country
     * @return array{valid:bool,country:string,e164:string,local:string}
     */
    private static function phoneResult(array $country, string $nsn): array
    {
        return [
            'valid' => true,
            'country' => $country['code'],
            'e164' => '+' . $country['dial'] . $nsn,
            'local' => ($country['trunk'] ? '0' : '') . $nsn,
        ];
    }

    private static function groupNsn(string $nsn): string
    {
        if (strlen($nsn) === 8) {
            return substr($nsn, 0, 4) . ' ' . substr($nsn, 4);
        }

        return self::chunk3($nsn);
    }

    private static function groupLocal(string $local): string
    {
        if (strlen($local) <= 4) {
            return $local;
        }

        return substr($local, 0, 4) . ' ' . self::chunk3(substr($local, 4));
    }

    private static function chunk3(string $s): string
    {
        $chunks = str_split($s, 3);
        $last = count($chunks) - 1;
        if ($last > 0 && strlen($chunks[$last]) === 1) {
            $chunks[$last - 1] .= $chunks[$last];
            array_pop($chunks);
        }

        return implode(' ', $chunks);
    }

    private static function ibanMod97(string $iban): int
    {
        $rearranged = substr($iban, 4) . substr($iban, 0, 4);
        $remainder = 0;
        foreach (str_split($rearranged) as $char) {
            if (ctype_digit($char)) {
                $remainder = ($remainder * 10 + (int) $char) % 97;
            } else {
                $value = ord($char) - 55; // A=10 .. Z=35
                $remainder = ($remainder * 10 + intdiv($value, 10)) % 97;
                $remainder = ($remainder * 10 + $value % 10) % 97;
            }
        }

        return $remainder;
    }

    private static function luhnPasses(string $digits): bool
    {
        $sum = 0;
        $length = strlen($digits);
        for ($i = 0; $i < $length; $i++) {
            $digit = (int) $digits[$length - 1 - $i];
            if ($i % 2 === 1) {
                $digit *= 2;
                if ($digit > 9) {
                    $digit -= 9;
                }
            }
            $sum += $digit;
        }

        return $sum % 10 === 0;
    }

    private static function gregorianToJdn(int $year, int $month, int $day): int
    {
        $a = intdiv(14 - $month, 12);
        $y = $year + 4800 - $a;
        $m = $month + 12 * $a - 3;

        return $day + intdiv(153 * $m + 2, 5) + 365 * $y
            + intdiv($y, 4) - intdiv($y, 100) + intdiv($y, 400) - 32045;
    }

    /** @return array{year:int,month:int,day:int} */
    private static function jdnToGregorian(int $jdn): array
    {
        $a = $jdn + 32044;
        $b = intdiv(4 * $a + 3, 146097);
        $c = $a - intdiv(146097 * $b, 4);
        $d = intdiv(4 * $c + 3, 1461);
        $e = $c - intdiv(1461 * $d, 4);
        $m = intdiv(5 * $e + 2, 153);

        return [
            'year' => 100 * $b + $d - 4800 + intdiv($m, 10),
            'month' => $m + 3 - 12 * intdiv($m, 10),
            'day' => $e - intdiv(153 * $m + 2, 5) + 1,
        ];
    }

    private static function hijriToJdn(int $year, int $month, int $day): int
    {
        // ceil(29.5 * (month - 1)) in integer arithmetic.
        $monthOffset = intdiv(59 * ($month - 1) + 1, 2);

        return $day + $monthOffset + ($year - 1) * 354
            + intdiv(3 + 11 * $year, 30) + 1948439;
    }

    /** @return array{year:int,month:int,day:int} */
    private static function jdnToHijri(int $jdn): array
    {
        $days = $jdn - 1948440; // days since 1 Muharram 1 AH (civil epoch)
        $year = intdiv(30 * $days, 10631) + 1;
        while (self::hijriToJdn($year + 1, 1, 1) <= $jdn) {
            $year++;
        }
        while (self::hijriToJdn($year, 1, 1) > $jdn) {
            $year--;
        }
        $month = 1;
        while ($month < 12 && self::hijriToJdn($year, $month + 1, 1) <= $jdn) {
            $month++;
        }

        return [
            'year' => $year,
            'month' => $month,
            'day' => $jdn - self::hijriToJdn($year, $month, 1) + 1,
        ];
    }

    private static function isHijriLeapYear(int $year): bool
    {
        return (11 * $year + 14) % 30 < 11;
    }

    /** @param string[] $forms [singular, dual, plural, accusative] */
    private static function scalePhrase(int $group, array $forms): string
    {
        if ($group === 1) {
            return $forms[0];
        }
        if ($group === 2) {
            return $forms[1];
        }
        if ($group <= 10) {
            return self::below1000($group) . ' ' . $forms[2];
        }
        if ($group <= 99) {
            return self::below1000($group) . ' ' . $forms[3];
        }
        $words = $group === 200 ? 'مئتا' : self::below1000($group);
        $r = $group % 100;
        $form = ($r >= 11 && $r <= 99) ? $forms[3] : $forms[0];

        return $words . ' ' . $form;
    }

    private static function below1000(int $n): string
    {
        $hundreds = [
            1 => 'مئة', 2 => 'مئتان', 3 => 'ثلاثمئة', 4 => 'أربعمئة', 5 => 'خمسمئة',
            6 => 'ستمئة', 7 => 'سبعمئة', 8 => 'ثمانمئة', 9 => 'تسعمئة',
        ];

        $parts = [];
        $h = intdiv($n, 100);
        $r = $n % 100;
        if ($h > 0) {
            $parts[] = $hundreds[$h];
        }
        if ($r > 0) {
            $parts[] = self::below100($r);
        }

        return implode(' و', $parts);
    }

    private static function below100(int $n): string
    {
        $ones = [
            1 => 'واحد', 2 => 'اثنان', 3 => 'ثلاثة', 4 => 'أربعة', 5 => 'خمسة',
            6 => 'ستة', 7 => 'سبعة', 8 => 'ثمانية', 9 => 'تسعة',
        ];
        $tens = [
            2 => 'عشرون', 3 => 'ثلاثون', 4 => 'أربعون', 5 => 'خمسون',
            6 => 'ستون', 7 => 'سبعون', 8 => 'ثمانون', 9 => 'تسعون',
        ];

        if ($n < 10) {
            return $ones[$n];
        }
        if ($n === 10) {
            return 'عشرة';
        }
        if ($n === 11) {
            return 'أحد عشر';
        }
        if ($n === 12) {
            return 'اثنا عشر';
        }
        if ($n < 20) {
            return $ones[$n - 10] . ' عشر';
        }

        $t = intdiv($n, 10);
        $o = $n % 10;

        return $o === 0 ? $tens[$t] : $ones[$o] . ' و' . $tens[$t];
    }

    private static function toTimestamp(string|int|DateTimeInterface $value): int
    {
        if ($value instanceof DateTimeInterface) {
            return $value->getTimestamp();
        }
        if (is_int($value)) {
            return $value;
        }
        $timestamp = strtotime($value);
        if ($timestamp === false) {
            throw new InvalidArgumentException("Unparseable date: {$value}");
        }

        return $timestamp;
    }
}
