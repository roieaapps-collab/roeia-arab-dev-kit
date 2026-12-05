"""Arabic number words and tafqeet (amounts written out in words)."""

from __future__ import annotations

import math
from decimal import Decimal

from .data import CURRENCIES, SUBUNIT_FORMS

_MAX_WORDS = 999_999_999_999

_ONES = {
    1: "واحد",
    2: "اثنان",
    3: "ثلاثة",
    4: "أربعة",
    5: "خمسة",
    6: "ستة",
    7: "سبعة",
    8: "ثمانية",
    9: "تسعة",
}

_TENS = {
    20: "عشرون",
    30: "ثلاثون",
    40: "أربعون",
    50: "خمسون",
    60: "ستون",
    70: "سبعون",
    80: "ثمانون",
    90: "تسعون",
}

_HUNDREDS = {
    1: "مئة",
    2: "مئتان",
    3: "ثلاثمئة",
    4: "أربعمئة",
    5: "خمسمئة",
    6: "ستمئة",
    7: "سبعمئة",
    8: "ثمانمئة",
    9: "تسعمئة",
}

# (value, singular, dual, plural 3-10, accusative 11-99)
_SCALES = [
    (1_000_000_000, "مليار", "ملياران", "مليارات", "ملياراً"),
    (1_000_000, "مليون", "مليونان", "ملايين", "مليوناً"),
    (1_000, "ألف", "ألفان", "آلاف", "ألفاً"),
]


def _under_100(n: int) -> str:
    if n < 10:
        return _ONES[n]
    if n == 10:
        return "عشرة"
    if n == 11:
        return "أحد عشر"
    if n == 12:
        return "اثنا عشر"
    if n < 20:
        return _ONES[n - 10] + " عشر"
    tens = (n // 10) * 10
    ones = n % 10
    if ones == 0:
        return _TENS[tens]
    return _ONES[ones] + " و" + _TENS[tens]


def _under_1000(n: int) -> str:
    parts = []
    hundreds = n // 100
    rest = n % 100
    if hundreds:
        parts.append(_HUNDREDS[hundreds])
    if rest:
        parts.append(_under_100(rest))
    return " و".join(parts)


def _scale_phrase(group: int, singular: str, dual: str, plural: str, accusative: str) -> str:
    if group == 1:
        return singular
    if group == 2:
        return dual
    if 3 <= group <= 10:
        return _under_1000(group) + " " + plural
    if 11 <= group <= 99:
        return _under_1000(group) + " " + accusative
    words = _under_1000(group)
    if group == 200:
        words = "مئتا"
    suffix = accusative if 11 <= group % 100 <= 99 else singular
    return words + " " + suffix


def number_to_arabic_words(n) -> str:
    """Write an integer in Arabic words: ``1234567`` -> ``مليون ومئتان...``.

    Supports 0..999,999,999,999. Raises ``ValueError`` for non-integers
    and out-of-range values.
    """
    if isinstance(n, bool):
        raise ValueError("n must be an integer")
    if isinstance(n, float):
        if not math.isfinite(n) or n != int(n):
            raise ValueError("n must be an integer")
        n = int(n)
    if isinstance(n, Decimal):
        if n != n.to_integral_value():
            raise ValueError("n must be an integer")
        n = int(n)
    if not isinstance(n, int):
        raise ValueError("n must be an integer")
    if n < 0 or n > _MAX_WORDS:
        raise ValueError("n must be between 0 and 999999999999")
    if n == 0:
        return "صفر"

    phrases = []
    remaining = n
    for value, singular, dual, plural, accusative in _SCALES:
        group = remaining // value
        if group:
            phrases.append(_scale_phrase(group, singular, dual, plural, accusative))
            remaining %= value
    if remaining:
        phrases.append(_under_1000(remaining))
    return " و".join(phrases)


def _currency_name_phrase(int_part: int, names: list) -> str:
    singular, dual, plural, accusative = names
    if int_part == 1:
        return singular + " واحد"
    if int_part == 2:
        return dual
    rest = int_part % 100
    if 3 <= rest <= 10:
        name = plural
    elif 11 <= rest <= 99:
        name = accusative
    else:
        name = singular
    return number_to_arabic_words(int_part) + " " + name


def _subunit_phrase(sub: int, forms: dict) -> str:
    if sub == 1:
        return forms["one"]
    if sub == 2:
        return forms["dual"]
    if 3 <= sub <= 10:
        return number_to_arabic_words(sub) + " " + forms["plural"]
    if 11 <= sub <= 99:
        return number_to_arabic_words(sub) + " " + forms["accusative"]
    return number_to_arabic_words(sub) + " " + forms["singular"]


def tafqeet(amount, currency: str = "SAR") -> str:
    """Write a money amount in Arabic words, cheque-style.

    ``tafqeet(1234.5, "SAR")`` ->
    ``"فقط ألف ومئتان وأربعة وثلاثون ريالاً سعودياً وخمسون هللة لا غير"``.

    The amount is rounded to the currency's subunit precision
    (100 هللة per riyal, 1000 فلس per Kuwaiti dinar, ...). Raises
    ``ValueError`` for negative amounts and unknown currencies.
    """
    code = str(currency).strip().upper()
    info = CURRENCIES.get(code)
    if info is None:
        raise ValueError("unknown currency: {!r}".format(currency))
    try:
        numeric = float(amount)
    except (TypeError, ValueError) as exc:
        raise ValueError("amount must be a number") from exc
    if not math.isfinite(numeric):
        raise ValueError("amount must be a finite number")
    if numeric < 0:
        raise ValueError("amount must not be negative")

    factor = info["subunit_factor"]
    # Float rounding mirrors JS Math.round(amount * factor) exactly.
    total_units = math.floor(numeric * factor + 0.5)
    int_part, sub = divmod(total_units, factor)

    if int_part == 0 and sub == 0:
        return "فقط صفر " + info["names"][0] + " لا غير"

    parts = []
    if int_part > 0:
        parts.append(_currency_name_phrase(int_part, info["names"]))
    if sub > 0:
        parts.append(_subunit_phrase(sub, SUBUNIT_FORMS[info["subunit"]]))
    return "فقط " + " و".join(parts) + " لا غير"
