<?php

declare(strict_types=1);

namespace Roeia\ArabDevKit\Laravel\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Roeia\ArabDevKit\ArabDevKit;

/**
 * Validates the `egypt_phone` rule as a rule object.
 */
class EgyptPhone implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if ((!is_string($value) && !is_int($value)) || !ArabDevKit::isEgyptPhone((string) $value)) {
            $fail('حقل :attribute يجب أن يكون رقم هاتف مصري صحيح.');
        }
    }
}
