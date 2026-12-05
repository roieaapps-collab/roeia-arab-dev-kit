<?php

declare(strict_types=1);

namespace Roeia\ArabDevKit\Laravel\Facades;

use Illuminate\Support\Facades\Facade;

/**
 * Facade proxying the Roeia\ArabDevKit\ArabDevKit static API.
 *
 * @method static bool isSaudiPhone(string|int $v)
 * @method static bool isEgyptPhone(string|int $v)
 * @method static array validateArabPhone(string|int $v)
 * @method static array validateIBAN(string|int $v)
 * @method static bool isSaudiIBAN(string|int $v)
 * @method static bool isSaudiVAT(string|int $v)
 * @method static bool isSaudiCR(string|int $v)
 * @method static array parseSaudiID(string|int $v)
 * @method static array parseEgyptNationalID(string|int $v)
 * @method static string toArabicDigits(string|int|float $v)
 * @method static string toEnglishDigits(string|int|float $v)
 * @method static string formatPhone(string|int $v, string $style = 'intl')
 * @method static string formatIBAN(string|int $v)
 * @method static string formatNumber(int|float $n, array $options = [])
 * @method static string formatCurrency(int|float $amount, string $currency = 'SAR', array $options = [])
 * @method static array gregorianToHijri(string|\DateTimeInterface $date)
 * @method static string hijriToGregorian(array $hijri)
 * @method static string numberToArabicWords(int|float $n)
 * @method static string tafqeet(int|float $amount, string $currency = 'SAR')
 * @method static string zatcaQR(array $data)
 * @method static array parseZatcaQR(string $base64)
 * @method static string normalizeArabic(string $s)
 * @method static string arabicSlug(string $s)
 * @method static string relativeTimeArabic(string|int|\DateTimeInterface $date, string|int|\DateTimeInterface|null $now = null, array $options = [])
 * @method static array arabCountries()
 * @method static array currencies()
 * @method static array egyptGovernorates()
 * @method static array hijriMonths()
 *
 * @see \Roeia\ArabDevKit\ArabDevKit
 */
class ArabDevKit extends Facade
{
    protected static function getFacadeAccessor(): string
    {
        return 'arab-dev-kit';
    }
}
