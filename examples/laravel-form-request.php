<?php

declare(strict_types=1);

/**
 * Example: Laravel FormRequest using Roeia Arab Dev Kit.
 *
 * Install: composer require roeia/arab-dev-kit
 * The service provider auto-registers the string rules below.
 */

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Roeia\ArabDevKit\Laravel\Rules\EgyptNationalId;
use Roeia\ArabDevKit\Laravel\Rules\SaudiIban;
use Roeia\ArabDevKit\Laravel\Rules\SaudiPhone;

class StoreCustomerRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],

            // String rules registered by ArabDevKitServiceProvider:
            'phone' => ['required', 'saudi_phone'],
            'backup_phone' => ['nullable', 'arab_phone'],
            'egypt_phone' => ['nullable', 'egypt_phone'],
            'vat_number' => ['nullable', 'saudi_vat'],
            'cr_number' => ['nullable', 'saudi_cr'],
            'iban' => ['nullable', 'arab_iban'],

            // Rule objects (same checks, object form):
            'mobile' => ['required', new SaudiPhone()],
            'payout_iban' => ['nullable', new SaudiIban()],
            'national_id' => ['nullable', new EgyptNationalId()],
        ];
    }

    /**
     * Arabic attribute names used inside the rules' error messages.
     *
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'phone' => 'رقم الجوال',
            'backup_phone' => 'رقم الهاتف الاحتياطي',
            'egypt_phone' => 'رقم الهاتف المصري',
            'vat_number' => 'الرقم الضريبي',
            'cr_number' => 'رقم السجل التجاري',
            'iban' => 'رقم الآيبان',
            'mobile' => 'رقم الجوال',
            'payout_iban' => 'آيبان التحويل',
            'national_id' => 'الرقم القومي',
        ];
    }
}
