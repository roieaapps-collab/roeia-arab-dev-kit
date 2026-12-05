<?php

declare(strict_types=1);

namespace Roeia\ArabDevKit\Laravel\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Roeia\ArabDevKit\ArabDevKit;

/**
 * Validates the `saudi_phone` rule as a rule object.
 */
class SaudiPhone implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if ((!is_string($value) && !is_int($value)) || !ArabDevKit::isSaudiPhone((string) $value)) {
            $fail('حقل :attribute يجب أن يكون رقم جوال سعودي صحيح.');
        }
    }
}
