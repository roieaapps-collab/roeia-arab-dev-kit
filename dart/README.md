# Roeia Arab Dev Kit — Dart / Flutter

Arabic developer utilities for Saudi and Egyptian applications: phone, IBAN,
Saudi ID/VAT/CR and Egyptian national-ID validators, number/currency/phone
formatters, Hijri date conversion, tafqeet (amounts in Arabic words),
ZATCA QR codes, and Arabic text normalization. Pure Dart — no Flutter
dependency in the core, so it works in Dart CLI, server-side Dart, and Flutter.

Part of the [Roeia Arab Dev Kit](https://github.com/roieaapps-collab/roeia-arab-dev-kit)
monorepo — the same API and shared test vectors as the JavaScript, PHP/Laravel,
and Python ports.

## Install

```yaml
dependencies:
  roeia_arab_dev_kit: ^1.0.0
```

## Quick start

```dart
import 'package:roeia_arab_dev_kit/roeia_arab_dev_kit.dart';

void main() {
  print(isSaudiPhone('٠٥١٢٣٤٥٦٧٨')); // true (Arabic-Indic digits accepted)

  final phone = validateArabPhone('+201012345678');
  print(phone.e164); // +201012345678

  final id = parseEgyptNationalId('29005150112315');
  print(id.birthDate); // 1990-05-15
  print(id.governorate); // القاهرة

  print(gregorianToHijri('2024-03-11').formatted); // 1 رمضان 1445 هـ
  print(tafqeet(1234.5)); // فقط ألف ومئتان وأربعة وثلاثون ريالاً سعودياً وخمسون هللة لا غير

  final payload = zatcaQr(
    sellerName: 'شركة رؤية',
    vatNumber: '310122393500003',
    timestamp: '2026-12-05T02:44:00+03:00',
    total: '115.00',
    vatTotal: '15.00',
  );
}
```

## Notes

- Hijri conversion uses the tabular (civil) Islamic calendar and can differ
  by ±1 day from the official Umm al-Qura calendar on some dates.
- Egyptian national-ID parsing validates structure, birth date, and
  governorate; it does not verify the check digit (the algorithm is not public).

## Tests

```bash
cd dart
dart pub get
dart test
```

Without network access to pub.dev, the shared vectors can still be checked
with only the SDK installed:

```bash
cd dart
dart tool/check_vectors.dart
```

MIT © Roeia — https://roeia.com
