<?php

declare(strict_types=1);

namespace Roeia\ArabDevKit\Laravel;

use Illuminate\Support\Facades\Validator;
use Illuminate\Support\ServiceProvider;
use Roeia\ArabDevKit\ArabDevKit;

/**
 * Registers the Arab Dev Kit string validation rules and publishes config.
 *
 * String rules: saudi_phone, egypt_phone, arab_phone, saudi_iban, arab_iban,
 * saudi_vat, saudi_cr, saudi_id, egypt_national_id.
 */
class ArabDevKitServiceProvider extends ServiceProvider
{
    /** @var array<string, string> Rule name => Arabic error message. */
    public const MESSAGES = [
        'saudi_phone' => 'حقل :attribute يجب أن يكون رقم جوال سعودي صحيح.',
        'egypt_phone' => 'حقل :attribute يجب أن يكون رقم هاتف مصري صحيح.',
        'arab_phone' => 'حقل :attribute يجب أن يكون رقم هاتف عربي صحيح.',
        'saudi_iban' => 'حقل :attribute يجب أن يكون رقم آيبان سعودي صحيح.',
        'arab_iban' => 'حقل :attribute يجب أن يكون رقم آيبان صحيح.',
        'saudi_vat' => 'حقل :attribute يجب أن يكون رقماً ضريبياً سعودياً صحيحاً.',
        'saudi_cr' => 'حقل :attribute يجب أن يكون رقم سجل تجاري صحيح.',
        'saudi_id' => 'حقل :attribute يجب أن يكون رقم هوية سعودية صحيح.',
        'egypt_national_id' => 'حقل :attribute يجب أن يكون رقماً قومياً مصرياً صحيحاً.',
    ];

    public function register(): void
    {
        $this->mergeConfigFrom(__DIR__ . '/../../config/arab-dev-kit.php', 'arab-dev-kit');

        $this->app->singleton('arab-dev-kit', static fn (): ArabDevKit => new ArabDevKit());
    }

    public function boot(): void
    {
        $this->publishes([
            __DIR__ . '/../../config/arab-dev-kit.php' => config_path('arab-dev-kit.php'),
        ], 'arab-dev-kit-config');

        Validator::extend('saudi_phone', static fn (string $attribute, mixed $value): bool => self::passes($value, ArabDevKit::isSaudiPhone(...)), self::MESSAGES['saudi_phone']);
        Validator::extend('egypt_phone', static fn (string $attribute, mixed $value): bool => self::passes($value, ArabDevKit::isEgyptPhone(...)), self::MESSAGES['egypt_phone']);
        Validator::extend('arab_phone', static fn (string $attribute, mixed $value): bool => self::passes($value, static fn (string $v): bool => ArabDevKit::validateArabPhone($v)['valid']), self::MESSAGES['arab_phone']);
        Validator::extend('saudi_iban', static fn (string $attribute, mixed $value): bool => self::passes($value, ArabDevKit::isSaudiIBAN(...)), self::MESSAGES['saudi_iban']);
        Validator::extend('arab_iban', static fn (string $attribute, mixed $value): bool => self::passes($value, static fn (string $v): bool => ArabDevKit::validateIBAN($v)['valid']), self::MESSAGES['arab_iban']);
        Validator::extend('saudi_vat', static fn (string $attribute, mixed $value): bool => self::passes($value, ArabDevKit::isSaudiVAT(...)), self::MESSAGES['saudi_vat']);
        Validator::extend('saudi_cr', static fn (string $attribute, mixed $value): bool => self::passes($value, ArabDevKit::isSaudiCR(...)), self::MESSAGES['saudi_cr']);
        Validator::extend('saudi_id', static fn (string $attribute, mixed $value): bool => self::passes($value, static fn (string $v): bool => ArabDevKit::parseSaudiID($v)['valid']), self::MESSAGES['saudi_id']);
        Validator::extend('egypt_national_id', static fn (string $attribute, mixed $value): bool => self::passes($value, static fn (string $v): bool => ArabDevKit::parseEgyptNationalID($v)['valid']), self::MESSAGES['egypt_national_id']);
    }

    /** @param callable(string): bool $check */
    private static function passes(mixed $value, callable $check): bool
    {
        if (!is_string($value) && !is_int($value)) {
            return false;
        }

        return $check((string) $value);
    }
}
