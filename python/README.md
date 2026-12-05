# Roeia Arab Dev Kit — Python

Arabic developer utilities for Saudi and Egyptian applications: phone, IBAN,
Saudi ID/VAT/CR and Egyptian national-ID validators, number/currency/phone
formatters, Hijri date conversion, tafqeet (amounts in Arabic words),
ZATCA QR codes, and Arabic text normalization. Zero runtime dependencies,
Python 3.9+.

Part of the [Roeia Arab Dev Kit](https://github.com/roieaapps-collab/roeia-arab-dev-kit)
monorepo — the same API and shared test vectors as the JavaScript, PHP/Laravel,
and Dart ports.

## Install

```bash
pip install roeia-arab-dev-kit
```

## Quick start

```python
from roeia_arab_dev_kit import (
    is_saudi_phone,
    validate_arab_phone,
    parse_egypt_national_id,
    gregorian_to_hijri,
    tafqeet,
    zatca_qr,
)

is_saudi_phone("٠٥١٢٣٤٥٦٧٨")            # True (Arabic-Indic digits accepted)
validate_arab_phone("+201012345678")
# {'valid': True, 'country': 'EG', 'e164': '+201012345678', 'local': '01012345678'}

parse_egypt_national_id("29005150112315")
# {'valid': True, 'birth_date': '1990-05-15', 'gender': 'male',
#  'governorate': 'القاهرة', 'governorate_code': '01'}

gregorian_to_hijri("2024-03-11")
# {'year': 1445, 'month': 9, 'day': 1, 'month_name': 'رمضان', 'formatted': '1 رمضان 1445 هـ'}

tafqeet(1234.5, "SAR")
# 'فقط ألف ومئتان وأربعة وثلاثون ريالاً سعودياً وخمسون هللة لا غير'

zatca_qr(seller_name="شركة رؤية", vat_number="310122393500003",
         timestamp="2026-12-05T02:44:00+03:00", total="115.00", vat_total="15.00")
```

## Notes

- Result dicts use snake_case keys (`birth_date`, `governorate_code`,
  `month_name`, ...), mirroring the camelCase keys of the JS/Dart ports.
- Hijri conversion uses the tabular (civil) Islamic calendar and can differ
  by ±1 day from the official Umm al-Qura calendar on some dates.
- Egyptian national-ID parsing validates structure, birth date, and
  governorate; it does not verify the check digit (the algorithm is not public).

## Tests

```bash
cd python
python3 -m unittest discover -s tests -v
```

MIT © Roeia — https://roeia.com
