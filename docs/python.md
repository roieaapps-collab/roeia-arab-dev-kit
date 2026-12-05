# Python

<div dir="rtl">

## التثبيت

```bash
pip install roeia-arab-dev-kit
```

Python 3.9+، من غير أي مكتبات خارجية.

## أمثلة سريعة

```python
from roeia_arab_dev_kit import (
    is_saudi_phone,
    validate_arab_phone,
    parse_egypt_national_id,
    format_currency,
    gregorian_to_hijri,
    tafqeet,
)

is_saudi_phone("٠٥١٢٣٤٥٦٧٨")  # True

validate_arab_phone("+201012345678")
# {'valid': True, 'country': 'EG', 'e164': '+201012345678', 'local': '01012345678'}

parse_egypt_national_id("29005150112315")
# {'valid': True, 'birth_date': '1990-05-15', 'gender': 'male', 'governorate': 'القاهرة', 'governorate_code': '01'}

format_currency(1234.5, "SAR", digits="arabic")  # '١٬٢٣٤٫٥٠ ر.س'

gregorian_to_hijri("2024-03-11")
# {'year': 1445, 'month': 9, 'day': 1, 'month_name': 'رمضان', 'formatted': '1 رمضان 1445 هـ'}

tafqeet(1234.5, "SAR")
# 'فقط ألف ومئتان وأربعة وثلاثون ريالاً سعودياً وخمسون هللة لا غير'
```

شوف مثال FastAPI في [`examples/python-fastapi.py`](../examples/python-fastapi.py)، والمرجع الكامل في [usage.md](usage.md).

</div>
