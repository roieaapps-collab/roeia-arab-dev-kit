<?php

declare(strict_types=1);

namespace Roeia\ArabDevKit\Laravel\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Roeia\ArabDevKit\ArabDevKit;

/**
 * Validates the `saudi_id` rule as a rule object.
 */
class SaudiId implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if ((!is_string($value) && !is_int($value)) || !ArabDevKit::parseSaudiID((string) $value)['valid']) {
            $fail('حقل :attribute يجب أن يكون رقم هوية سعودية صحيح.');
        }
    }
}
