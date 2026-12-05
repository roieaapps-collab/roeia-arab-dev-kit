<?php

declare(strict_types=1);

namespace Roeia\ArabDevKit\Laravel\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Roeia\ArabDevKit\ArabDevKit;

/**
 * Validates the `saudi_cr` rule as a rule object.
 */
class SaudiCr implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if ((!is_string($value) && !is_int($value)) || !ArabDevKit::isSaudiCR((string) $value)) {
            $fail('حقل :attribute يجب أن يكون رقم سجل تجاري صحيح.');
        }
    }
}
