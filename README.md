# حقيبة المبرمج العربي — Roeia Arab Dev Kit

<div dir="rtl">

**كل اللي بيحتاجه مشروعك العربي، في مكتبة واحدة: تحقق، تنسيق، هجري، تفقيط، وZATCA — بست لغات وإطارات، ونتائج واحدة مضمونة باختبارات مشتركة.**

[![Version](https://img.shields.io/badge/version-1.0.0-green)](https://github.com/roieaapps-collab/roeia-arab-dev-kit/releases)
[![Tests](https://github.com/roieaapps-collab/roeia-arab-dev-kit/actions/workflows/tests.yml/badge.svg)](https://github.com/roieaapps-collab/roeia-arab-dev-kit/actions/workflows/tests.yml)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Demo](https://img.shields.io/badge/demo-live-B4003A)](https://roieaapps-collab.github.io/roeia-arab-dev-kit/)

> جرّب كل الأدوات بنفسك في [المعاينة الحية](https://roieaapps-collab.github.io/roeia-arab-dev-kit/) — تحقق فوري، تنسيق عملات، تحويل هجري، تفقيط، ورمز QR للفاتورة.

</div>

## اللغات والإطارات

| اللغة / الإطار | التثبيت | الدليل |
|---|---|---|
| Node.js / TypeScript | `npm install roeia-arab-dev-kit` | [docs/node.md](docs/node.md) |
| React | `npm install roeia-arab-dev-kit` ثم `roeia-arab-dev-kit/react` | [docs/react.md](docs/react.md) |
| Vue | `npm install roeia-arab-dev-kit` ثم `roeia-arab-dev-kit/vue` | [docs/vue.md](docs/vue.md) |
| Laravel / PHP | `composer require roeia/arab-dev-kit` | [docs/laravel.md](docs/laravel.md) |
| Python | `pip install roeia-arab-dev-kit` | [docs/python.md](docs/python.md) |
| Dart / Flutter | `roeia_arab_dev_kit: ^1.0.0` | [docs/flutter.md](docs/flutter.md) |

<div dir="rtl">

## ليه الحقيبة دي؟

| قبل الحقيبة | مع الحقيبة |
|---|---|
| كل مشروع بيعيد كتابة تحقق الجوال والآيبان | سطر واحد، مختبر |
| الرقم القومي المصري بيتفكك يدوياً كل مرة | تاريخ ميلاد ومحافظة ونوع جاهزين |
| التفقيط بيطلع غلط في الفواتير | قواعد عربية صحيحة بأمثلة مضمونة |
| كل لغة ليها مكتبة مختلفة النتائج | نفس الاختبارات بتحكم كل اللغات |

## اللي جواها

- **تحقق:** جوال سعودي ومصري و18 دولة عربية، آيبان عربي (mod-97)، رقم ضريبي وسجل تجاري سعودي، هوية سعودية (Luhn)، رقم قومي مصري كامل الفك.
- **تنسيق:** عملات عربية بخاناتها الصحيحة، أرقام عربية وإنجليزية، تنسيق جوال وآيبان.
- **هجري:** تحويل في الاتجاهين، مع تنبيه واضح لفرق أم القرى المحتمل بيوم واحد.
- **تفقيط:** أعداد ومبالغ بالحروف لحد المليارات، بعملات ووحدات فرعية صحيحة.
- **ZATCA:** توليد وفك رمز QR للفاتورة المبسطة.
- **نص عربي:** تطبيع بحث، روابط عربية، وقت نسبي («منذ ٥ دقائق»).

## بداية سريعة

### Node.js / TypeScript

```ts
import { isSaudiPhone, parseEgyptNationalID, tafqeet } from 'roeia-arab-dev-kit';

isSaudiPhone('٠٥١٢٣٤٥٦٧٨'); // true
parseEgyptNationalID('29005150112315').governorate; // 'القاهرة'
tafqeet(1234.5, 'SAR'); // 'فقط ألف ومئتان وأربعة وثلاثون ريالاً سعودياً وخمسون هللة لا غير'
```

### Laravel

```php
$request->validate([
    'phone' => ['required', 'saudi_phone'],
    'iban'  => ['required', 'saudi_iban'],
    'nid'   => ['required', 'egypt_national_id'],
]);
```

### Python

```python
from roeia_arab_dev_kit import is_saudi_phone, tafqeet

is_saudi_phone("0512345678")  # True
tafqeet(1234.5, "SAR")
```

### Dart / Flutter

```dart
import 'package:roeia_arab_dev_kit/roeia_arab_dev_kit.dart';

final ok = isSaudiPhone('0512345678'); // true
```

## الاختبارات والتطابق

كل اللغات بتعدي على نفس ملف الاختبارات [`test/vectors.json`](test/vectors.json) (154 حالة مشتركة) — أي اختلاف في نتيجة بين لغتين بيعتبر خطأ وبيفشل البناء. أعداد الاختبارات الحالية: JavaScript ‏58 مجموعة اختبار، PHP ‏170 فحصاً، Laravel (Testbench) ‏102 اختبار، Python ‏168 اختباراً، وDart عبر CI. شغل الاختبارات محلياً:

```bash
# JavaScript
cd packages/js && npm install && npm run build && npm test
# PHP (من غير Laravel)
php test/php/run.php
# Laravel (Testbench)
cd php && composer install && vendor/bin/phpunit
# Python
cd python && python -m unittest discover -s tests -v
# Dart
cd dart && dart pub get && dart test
```

## ملاحظات صريحة

- الرقم القومي المصري: بنتحقق من البنية والتاريخ والمحافظة؛ خوارزمية رقم التحقق الأخير غير منشورة رسمياً فمش بندّعي التحقق منه.
- التاريخ الهجري حسابي (tabular) في أغلب اللغات، ونسخة JavaScript بتستخدم أم القرى لما تكون متاحة؛ الفرق ممكن يوصل ليوم واحد في بعض الشهور.
- نسخة Dart/Flutter: الكود كامل وبيطابق نفس الاختبارات المشتركة، وإثباتها بيتم عبر CI على GitHub (`dart test`) — شوف شارة الاختبارات فوق لحالتها الحالية.

## المساهمة والترخيص

المساهمات مرحب بيها — شوف [CONTRIBUTING.md](CONTRIBUTING.md). الترخيص [MIT](LICENSE).

من [شركة رؤية](https://roeia.com) — بنبني منتجات عربية للمبرمجين والمصممين. شوف كمان [Roeia Pay](https://github.com/roieaapps-collab/roeia-pay) للمدفوعات الموحدة و[Roeia Figma-to-Code](https://github.com/roieaapps-collab/roeia-figma-to-code) لتحويل التصميم لكود عربي.

</div>

---

## English summary

**Roeia Arab Dev Kit** is a multi-language library for Arabic-first products: Saudi/Egyptian/Arab phone validation (18 countries), Arab IBAN (mod-97), Saudi VAT/CR/ID checks, Egyptian national ID parsing, Arabic currency/number formatting, Hijri conversion, Arabic number-to-words (tafqeet), ZATCA QR codes, and Arabic text utilities. One shared test-vector file drives every port — Node.js/TypeScript (ESM+CJS, React hooks, Vue composables), PHP with a full Laravel package (validation rules + Facade), Python, and Dart/Flutter — so results are identical everywhere. Live demo: https://roieaapps-collab.github.io/roeia-arab-dev-kit/ · MIT licensed · by [Roeia](https://roeia.com).
