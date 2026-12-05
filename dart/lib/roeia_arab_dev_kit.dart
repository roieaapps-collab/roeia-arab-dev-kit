/// Roeia Arab Dev Kit — Arabic developer utilities for Saudi/Egyptian apps.
///
/// Validators and parsers (phones, IBANs, Saudi VAT/CR/ID, Egyptian
/// national ID), formatters, Hijri conversion, tafqeet, ZATCA QR
/// payloads, and Arabic text helpers. Pure Dart: works in Dart CLI,
/// server-side Dart, and Flutter.
///
/// ```dart
/// import 'package:roeia_arab_dev_kit/roeia_arab_dev_kit.dart';
///
/// final result = validateArabPhone('+201012345678');
/// print(result.e164); // +201012345678
/// print(tafqeet(1234.5)); // فقط ألف ومئتان وأربعة وثلاثون ريالاً سعودياً وخمسون هللة لا غير
/// ```
library;

export 'src/data.dart';
export 'src/formatters.dart';
export 'src/hijri.dart';
export 'src/tafqeet.dart';
export 'src/text.dart';
export 'src/validators.dart';
export 'src/zatca.dart';
