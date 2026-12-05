# Dart وFlutter

<div dir="rtl">

## التثبيت

```yaml
dependencies:
  roeia_arab_dev_kit: ^1.0.0
```

```bash
dart pub get
# أو
flutter pub get
```

الحزمة Dart نقية (من غير اعتماد على Flutter في النواة)، فبتشتغل في تطبيقات Flutter وأدوات Dart والسيرفرات.

## أمثلة سريعة

```dart
import 'package:roeia_arab_dev_kit/roeia_arab_dev_kit.dart';

isSaudiPhone('٠٥١٢٣٤٥٦٧٨'); // true

final phone = validateArabPhone('+201012345678');
// phone.valid == true, phone.country == 'EG', phone.e164 == '+201012345678'

final nid = parseEgyptNationalID('29005150112315');
// nid.birthDate == '1990-05-15', nid.governorate == 'القاهرة', nid.gender == 'male'

formatCurrency(1234.5, 'SAR', digits: 'arabic'); // '١٬٢٣٤٫٥٠ ر.س'

final hijri = gregorianToHijri('2024-03-11');
// hijri.formatted == '1 رمضان 1445 هـ'

tafqeet(1234.5, 'SAR');
// 'فقط ألف ومئتان وأربعة وثلاثون ريالاً سعودياً وخمسون هللة لا غير'
```

## مع نماذج Flutter

```dart
TextFormField(
  validator: (v) => isSaudiPhone(v ?? '') ? null : 'رقم جوال سعودي غير صحيح',
)
```

شوف مثال كامل في [`examples/flutter-form.dart`](../examples/flutter-form.dart)، والمرجع الكامل في [usage.md](usage.md).

</div>
