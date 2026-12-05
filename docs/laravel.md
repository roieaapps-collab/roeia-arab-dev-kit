# Laravel وPHP

<div dir="rtl">

## التثبيت

```bash
composer require roeia/arab-dev-kit
```

الحزمة بتسجل نفسها تلقائياً في Laravel (auto-discovery). لنشر ملف الإعدادات اختيارياً:

```bash
php artisan vendor:publish --tag=arab-dev-kit-config
```

## قواعد التحقق الجاهزة

```php
$request->validate([
    'phone'   => ['required', 'saudi_phone'],
    'mobile'  => ['required', 'egypt_phone'],
    'contact' => ['required', 'arab_phone'],
    'iban'    => ['required', 'saudi_iban'],
    'payout'  => ['required', 'arab_iban'],
    'vat'     => ['required', 'saudi_vat'],
    'cr'      => ['required', 'saudi_cr'],
    'id'      => ['required', 'saudi_id'],
    'nid'     => ['required', 'egypt_national_id'],
]);
```

رسائل الخطأ بالعربي وجاهزة. ولو عاوز كلاسات صريحة:

```php
use Roeia\ArabDevKit\Laravel\Rules\SaudiPhone;
use Roeia\ArabDevKit\Laravel\Rules\EgyptNationalId;

$request->validate([
    'phone' => ['required', new SaudiPhone],
    'nid'   => ['required', new EgyptNationalId],
]);
```

## الواجهة الثابتة والـ Facade

```php
use Roeia\ArabDevKit\ArabDevKit;
use Roeia\ArabDevKit\Laravel\Facades\ArabDevKit as ArabDevKitFacade;

ArabDevKit::isSaudiPhone('0512345678'); // true
ArabDevKitFacade::tafqeet(1234.5, 'SAR');
// 'فقط ألف ومئتان وأربعة وثلاثون ريالاً سعودياً وخمسون هللة لا غير'

$parsed = ArabDevKit::parseEgyptNationalID('29005150112315');
// ['valid' => true, 'birthDate' => '1990-05-15', 'gender' => 'male', 'governorate' => 'القاهرة', 'governorateCode' => '01']
```

## PHP من غير Laravel

الكلاس `ArabDevKit` بيشتغل لوحده من غير أي اعتماد على Laravel — نفس الدوال بالضبط. شوف مثال FormRequest كامل في [`examples/laravel-form-request.php`](../examples/laravel-form-request.php)، والمرجع الكامل في [usage.md](usage.md).

</div>
