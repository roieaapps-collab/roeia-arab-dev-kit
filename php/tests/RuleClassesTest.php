<?php

declare(strict_types=1);

namespace Roeia\ArabDevKit\Tests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Support\Facades\Validator;
use PHPUnit\Framework\Attributes\DataProvider;
use Roeia\ArabDevKit\Laravel\Rules\ArabIban;
use Roeia\ArabDevKit\Laravel\Rules\ArabPhone;
use Roeia\ArabDevKit\Laravel\Rules\EgyptNationalId;
use Roeia\ArabDevKit\Laravel\Rules\EgyptPhone;
use Roeia\ArabDevKit\Laravel\Rules\SaudiCr;
use Roeia\ArabDevKit\Laravel\Rules\SaudiIban;
use Roeia\ArabDevKit\Laravel\Rules\SaudiId;
use Roeia\ArabDevKit\Laravel\Rules\SaudiPhone;
use Roeia\ArabDevKit\Laravel\Rules\SaudiVat;

/**
 * Proves every rule-object class passes/fails inside Validator::make.
 */
class RuleClassesTest extends TestCase
{
    /** @return iterable<string, array{ValidationRule, mixed, bool}> */
    public static function ruleCases(): iterable
    {
        yield 'SaudiPhone valid' => [new SaudiPhone(), '0512345678', true];
        yield 'SaudiPhone invalid' => [new SaudiPhone(), '0412345678', false];
        yield 'EgyptPhone valid' => [new EgyptPhone(), '01012345678', true];
        yield 'EgyptPhone invalid' => [new EgyptPhone(), '01312345678', false];
        yield 'ArabPhone valid' => [new ArabPhone(), '+96551234567', true];
        yield 'ArabPhone invalid' => [new ArabPhone(), '12345', false];
        yield 'SaudiIban valid' => [new SaudiIban(), 'SA0380000000608010167519', true];
        yield 'SaudiIban invalid' => [new SaudiIban(), 'EG380019000500000000263180002', false];
        yield 'ArabIban valid' => [new ArabIban(), 'EG380019000500000000263180002', true];
        yield 'ArabIban invalid' => [new ArabIban(), 'SA0380000000608010167518', false];
        yield 'SaudiVat valid' => [new SaudiVat(), '310122393500003', true];
        yield 'SaudiVat invalid' => [new SaudiVat(), '310122393500004', false];
        yield 'SaudiCr valid' => [new SaudiCr(), '1010123456', true];
        yield 'SaudiCr invalid' => [new SaudiCr(), '101012345', false];
        yield 'SaudiId valid' => [new SaudiId(), '1234567897', true];
        yield 'SaudiId invalid' => [new SaudiId(), '1234567890', false];
        yield 'EgyptNationalId valid' => [new EgyptNationalId(), '29005150112315', true];
        yield 'EgyptNationalId invalid' => [new EgyptNationalId(), '49005150112315', false];
    }

    #[DataProvider('ruleCases')]
    public function test_rule_class(ValidationRule $rule, mixed $input, bool $expected): void
    {
        $validator = Validator::make(['field' => $input], ['field' => $rule]);

        $this->assertSame($expected, $validator->passes(), $rule::class . ' with input ' . var_export($input, true));
    }

    public function test_rule_class_error_message_is_arabic(): void
    {
        $validator = Validator::make(['national_id' => '123'], ['national_id' => new EgyptNationalId()]);

        $this->assertTrue($validator->fails());
        $this->assertStringContainsString('رقماً قومياً مصرياً', $validator->errors()->first('national_id'));
    }

    /** @return iterable<string, array{mixed, bool}> */
    public static function egyptNationalIdVectorCases(): iterable
    {
        foreach (self::vectors()['egyptNationalID'] as $i => $case) {
            yield "egyptNationalID[{$i}]" => [$case['input'], $case['expected']['valid']];
        }
    }

    #[DataProvider('egyptNationalIdVectorCases')]
    public function test_egypt_national_id_rule_matches_vectors(mixed $input, bool $expected): void
    {
        $validator = Validator::make(['field' => $input], ['field' => new EgyptNationalId()]);

        $this->assertSame($expected, $validator->passes());
    }
}
