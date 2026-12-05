<?php

declare(strict_types=1);

namespace Roeia\ArabDevKit\Tests;

use Illuminate\Support\Facades\Validator;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * Proves every string rule behaves inside a real Laravel Validator,
 * driven by the shared parity vectors where applicable.
 */
class StringRulesTest extends TestCase
{
    /** @return iterable<string, array{string, mixed, bool}> */
    public static function vectorCases(): iterable
    {
        $vectors = self::vectors();

        $map = [
            'saudi_phone' => 'saudiPhone',
            'egypt_phone' => 'egyptPhone',
            'saudi_iban' => 'saudiIBAN',
            'saudi_vat' => 'saudiVAT',
            'saudi_cr' => 'saudiCR',
        ];
        foreach ($map as $rule => $key) {
            foreach ($vectors[$key] as $i => $case) {
                yield "{$rule}[{$i}] {$case['input']}" => [$rule, $case['input'], $case['expected']];
            }
        }

        foreach ($vectors['arabPhone'] as $i => $case) {
            yield "arab_phone[{$i}] {$case['input']}" => ['arab_phone', $case['input'], $case['expected']['valid']];
        }
        foreach ($vectors['iban'] as $i => $case) {
            yield "arab_iban[{$i}] {$case['input']}" => ['arab_iban', $case['input'], $case['expected']['valid']];
        }
        foreach ($vectors['saudiID'] as $i => $case) {
            yield "saudi_id[{$i}] {$case['input']}" => ['saudi_id', $case['input'], $case['expected']['valid']];
        }
        foreach ($vectors['egyptNationalID'] as $i => $case) {
            yield "egypt_national_id[{$i}] {$case['input']}" => ['egypt_national_id', $case['input'], $case['expected']['valid']];
        }
    }

    #[DataProvider('vectorCases')]
    public function test_string_rule_matches_vectors(string $rule, mixed $input, bool $expected): void
    {
        $validator = Validator::make(['field' => $input], ['field' => $rule]);

        if ($input === '') {
            // Laravel skips non-implicit rules for empty-string values;
            // presence is governed by 'required'. The pure function still
            // rejects '' (covered by the plain suite), and with 'required'
            // the combination must fail.
            $this->assertTrue($validator->passes(), "Rule {$rule} alone is skipped for empty string");
            $withRequired = Validator::make(['field' => $input], ['field' => ['required', $rule]]);
            $this->assertTrue($withRequired->fails(), "Rule {$rule} with required must fail for empty string");

            return;
        }

        $this->assertSame($expected, $validator->passes(), "Rule {$rule} with input " . var_export($input, true));
    }

    public function test_non_string_values_fail_gracefully(): void
    {
        foreach (['saudi_phone', 'egypt_phone', 'arab_phone', 'saudi_iban', 'arab_iban', 'saudi_vat', 'saudi_cr', 'saudi_id', 'egypt_national_id'] as $rule) {
            $validator = Validator::make(['field' => ['array']], ['field' => $rule]);
            $this->assertTrue($validator->fails(), "Rule {$rule} should fail for array input");
        }
    }

    public function test_error_messages_are_arabic(): void
    {
        $validator = Validator::make(['phone' => '123'], ['phone' => 'saudi_phone']);

        $this->assertTrue($validator->fails());
        $this->assertStringContainsString('رقم جوال سعودي', $validator->errors()->first('phone'));
    }

    public function test_rules_combine_with_builtin_rules(): void
    {
        $validator = Validator::make(
            ['phone' => '0512345678', 'vat' => '310122393500003'],
            ['phone' => ['required', 'saudi_phone'], 'vat' => ['required', 'saudi_vat']]
        );

        $this->assertTrue($validator->passes());
    }
}
