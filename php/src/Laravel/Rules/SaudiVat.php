<?php

declare(strict_types=1);

namespace Roeia\ArabDevKit\Laravel\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Roeia\ArabDevKit\ArabDevKit;

/**
 * Validates the `saudi_vat` rule as a rule object.
 */
class SaudiVat implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if ((!is_string($value) && !is_int($value)) || !ArabDevKit::isSaudiVAT((string) $value)) {
            $fail('حقل :attribute يجب أن يكون رقماً ضريبياً سعودياً صحيحاً.');
        }
    }
}
