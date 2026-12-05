<?php

declare(strict_types=1);

/**
 * Plain-PHP parity suite for Roeia Arab Dev Kit.
 * Consumes the shared ../vectors.json — no Laravel, no Composer needed.
 * Usage: php test/php/run.php   (exit code non-zero on any failure)
 */

require __DIR__ . '/../../php/src/ArabDevKit.php';

use Roeia\ArabDevKit\ArabDevKit;

$vectorsPath = __DIR__ . '/../vectors.json';
$vectors = json_decode((string) file_get_contents($vectorsPath), true, 512, JSON_THROW_ON_ERROR);

$passed = 0;
$failed = 0;
$failures = [];

function record(bool $ok, string $label, mixed $actual, mixed $expected): void
{
    global $passed, $failed, $failures;
    if ($ok) {
        $passed++;
    } else {
        $failed++;
        $failures[] = $label
            . "\n    expected: " . json_encode($expected, JSON_UNESCAPED_UNICODE)
            . "\n    actual:   " . json_encode($actual, JSON_UNESCAPED_UNICODE);
    }
}

function check(string $label, mixed $actual, mixed $expected): void
{
    // Arrays compare order-insensitively by key/value; scalars strictly.
    $ok = is_array($expected) ? ($actual == $expected) : ($actual === $expected);
    record($ok, $label, $actual, $expected);
}

function checkThrows(string $label, callable $fn): void
{
    try {
        $fn();
        record(false, $label, 'no exception', 'InvalidArgumentException');
    } catch (InvalidArgumentException) {
        record(true, $label, 'InvalidArgumentException', 'InvalidArgumentException');
    }
}

// -------------------------------------------------------------- validators
foreach ($vectors['saudiPhone'] as $i => $case) {
    check("saudiPhone[$i] {$case['input']}", ArabDevKit::isSaudiPhone($case['input']), $case['expected']);
}
foreach ($vectors['egyptPhone'] as $i => $case) {
    check("egyptPhone[$i] {$case['input']}", ArabDevKit::isEgyptPhone($case['input']), $case['expected']);
}
foreach ($vectors['arabPhone'] as $i => $case) {
    check("arabPhone[$i] {$case['input']}", ArabDevKit::validateArabPhone($case['input']), $case['expected']);
}
foreach ($vectors['iban'] as $i => $case) {
    check("iban[$i] {$case['input']}", ArabDevKit::validateIBAN($case['input']), $case['expected']);
}
foreach ($vectors['saudiIBAN'] as $i => $case) {
    check("saudiIBAN[$i] {$case['input']}", ArabDevKit::isSaudiIBAN($case['input']), $case['expected']);
}
foreach ($vectors['saudiVAT'] as $i => $case) {
    check("saudiVAT[$i] {$case['input']}", ArabDevKit::isSaudiVAT($case['input']), $case['expected']);
}
foreach ($vectors['saudiCR'] as $i => $case) {
    check("saudiCR[$i] {$case['input']}", ArabDevKit::isSaudiCR($case['input']), $case['expected']);
}
foreach ($vectors['saudiID'] as $i => $case) {
    check("saudiID[$i] {$case['input']}", ArabDevKit::parseSaudiID($case['input']), $case['expected']);
}
foreach ($vectors['egyptNationalID'] as $i => $case) {
    check("egyptNationalID[$i] {$case['input']}", ArabDevKit::parseEgyptNationalID($case['input']), $case['expected']);
}

// -------------------------------------------------------------- formatters
foreach ($vectors['arabicDigits'] as $i => $case) {
    check("arabicDigits[$i]", ArabDevKit::toArabicDigits($case['input']), $case['expected']);
}
foreach ($vectors['englishDigits'] as $i => $case) {
    check("englishDigits[$i]", ArabDevKit::toEnglishDigits($case['input']), $case['expected']);
}
foreach ($vectors['formatPhone'] as $i => $case) {
    check("formatPhone[$i] {$case['input']} ({$case['style']})", ArabDevKit::formatPhone($case['input'], $case['style']), $case['expected']);
}
foreach ($vectors['formatIBAN'] as $i => $case) {
    check("formatIBAN[$i]", ArabDevKit::formatIBAN($case['input']), $case['expected']);
}
foreach ($vectors['formatNumber'] as $i => $case) {
    check(
        "formatNumber[$i]",
        ArabDevKit::formatNumber($case['input'], ['digits' => $case['digits'], 'decimals' => $case['decimals']]),
        $case['expected']
    );
}
foreach ($vectors['formatCurrency'] as $i => $case) {
    check(
        "formatCurrency[$i]",
        ArabDevKit::formatCurrency($case['amount'], $case['currency'], ['digits' => $case['digits']]),
        $case['expected']
    );
}

// ------------------------------------------------------------------- hijri
foreach ($vectors['gregorianToHijri'] as $i => $case) {
    check("gregorianToHijri[$i] {$case['input']}", ArabDevKit::gregorianToHijri($case['input']), $case['expected']);
}
foreach ($vectors['hijriToGregorian'] as $i => $case) {
    check("hijriToGregorian[$i]", ArabDevKit::hijriToGregorian($case['input']), $case['expected']);
}

// ----------------------------------------------------------------- tafqeet
foreach ($vectors['numberToArabicWords'] as $i => $case) {
    check("numberToArabicWords[$i] {$case['input']}", ArabDevKit::numberToArabicWords($case['input']), $case['expected']);
}
foreach ($vectors['tafqeet'] as $i => $case) {
    check("tafqeet[$i] {$case['amount']} {$case['currency']}", ArabDevKit::tafqeet($case['amount'], $case['currency']), $case['expected']);
}

// ------------------------------------------------------------------- zatca
foreach ($vectors['zatcaQR'] as $i => $case) {
    check("zatcaQR[$i]", ArabDevKit::zatcaQR($case['input']), $case['expected']);
    check("parseZatcaQR round-trip[$i]", ArabDevKit::parseZatcaQR($case['expected']), $case['input']);
}

// -------------------------------------------------------------------- text
foreach ($vectors['normalizeArabic'] as $i => $case) {
    check("normalizeArabic[$i]", ArabDevKit::normalizeArabic($case['input']), $case['expected']);
}
foreach ($vectors['arabicSlug'] as $i => $case) {
    check("arabicSlug[$i]", ArabDevKit::arabicSlug($case['input']), $case['expected']);
}
foreach ($vectors['relativeTime'] as $i => $case) {
    check("relativeTime[$i]", ArabDevKit::relativeTimeArabic($case['date'], $case['now']), $case['expected']);
}

// ------------------------------------------------------- contract edge cases
checkThrows('formatCurrency unknown currency throws', fn () => ArabDevKit::formatCurrency(10, 'XXX'));
checkThrows('tafqeet negative throws', fn () => ArabDevKit::tafqeet(-5));
checkThrows('tafqeet unknown currency throws', fn () => ArabDevKit::tafqeet(5, 'XXX'));
checkThrows('numberToArabicWords above max throws', fn () => ArabDevKit::numberToArabicWords(1000000000000));
checkThrows('numberToArabicWords negative throws', fn () => ArabDevKit::numberToArabicWords(-1));
checkThrows('numberToArabicWords non-integer throws', fn () => ArabDevKit::numberToArabicWords(1.5));
checkThrows('parseZatcaQR garbage throws', fn () => ArabDevKit::parseZatcaQR('!!!not-base64!!!'));
checkThrows('gregorianToHijri invalid date throws', fn () => ArabDevKit::gregorianToHijri('2024-02-30'));
checkThrows('hijriToGregorian invalid month throws', fn () => ArabDevKit::hijriToGregorian(['year' => 1445, 'month' => 13, 'day' => 1]));
check('tafqeet zero', ArabDevKit::tafqeet(0), 'فقط صفر ريال سعودي لا غير');
check('relativeTime western digits', ArabDevKit::relativeTimeArabic('2026-12-05T02:00:00Z', '2026-12-05T02:05:00Z', ['digits' => 'western']), 'منذ 5 دقائق');
check('data: 18 arab countries', count(ArabDevKit::arabCountries()), 18);
check('data: 9 currencies', count(ArabDevKit::currencies()), 9);
check('data: 12 hijri months', count(ArabDevKit::hijriMonths()), 12);
check('data: 28 governorates', count(ArabDevKit::egyptGovernorates()), 28);

$total = $passed + $failed;
echo "Roeia Arab Dev Kit — PHP plain suite\n";
echo "Vectors: {$vectorsPath}\n";
if ($failures !== []) {
    echo "\nFAILURES:\n";
    foreach ($failures as $failure) {
        echo "  ✗ {$failure}\n";
    }
}
echo "\n{$passed} passed, {$failed} failed, {$total} total\n";

exit($failed === 0 ? 0 : 1);
