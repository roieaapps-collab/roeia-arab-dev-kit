"""Formatters: digits, phone numbers, IBANs, numbers, and currencies."""

from __future__ import annotations

import re
from decimal import ROUND_HALF_UP, Decimal, InvalidOperation, localcontext

from ._utils import js_number_to_string, to_arabic_digits_str, to_english_digits_str
from .data import COUNTRY_BY_CODE, CURRENCIES
from .validators import validate_arab_phone

_ARABIC_THOUSANDS = "٬"  # U+066C
_ARABIC_DECIMAL = "٫"  # U+066B


def to_arabic_digits(value) -> str:
    """Convert western digits to Arabic-Indic digits (٠١٢٣٤٥٦٧٨٩).

    Accepts a string or a number; other characters pass through.
    """
    if value is None:
        raise TypeError("to_arabic_digits() requires a string or number")
    if isinstance(value, str):
        return to_arabic_digits_str(value)
    return to_arabic_digits_str(js_number_to_string(value))


def to_english_digits(value) -> str:
    """Convert Arabic-Indic (٠-٩) and Persian (۰-۹) digits to western 0-9."""
    if value is None:
        raise TypeError("to_english_digits() requires a string or number")
    if isinstance(value, str):
        return to_english_digits_str(value)
    return to_english_digits_str(js_number_to_string(value))


def _group_nsn(nsn: str) -> str:
    """Group an NSN for international display: 4-4 for 8 digits, else 3s."""
    if len(nsn) == 8:
        return nsn[:4] + " " + nsn[4:]
    chunks = [nsn[i:i + 3] for i in range(0, len(nsn), 3)]
    if len(chunks) > 1 and len(chunks[-1]) == 1:
        last = chunks.pop()
        chunks[-1] += last
    return " ".join(chunks)


def _group_local(local: str) -> str:
    """Group a local number: first group of 4, then chunks of 3."""
    if len(local) <= 4:
        return local
    head, rest = local[:4], local[4:]
    chunks = [rest[i:i + 3] for i in range(0, len(rest), 3)]
    if len(chunks) > 1 and len(chunks[-1]) == 1:
        last = chunks.pop()
        chunks[-1] += last
    return head + " " + " ".join(chunks)


def format_phone(value, style: str = "intl") -> str:
    """Format an Arab phone number for display.

    ``style="intl"`` gives ``+966 512 345 678``; ``style="local"`` gives
    ``0512 345 678``. Invalid numbers are returned unchanged.
    """
    original = value if isinstance(value, str) else js_number_to_string(value)
    result = validate_arab_phone(value)
    if not result["valid"]:
        return original
    if style == "local":
        return _group_local(result["local"])
    country = COUNTRY_BY_CODE[result["country"]]
    nsn = result["e164"][1 + len(country["dial"]):]
    return "+" + country["dial"] + " " + _group_nsn(nsn)


def format_iban(value) -> str:
    """Format an IBAN in groups of 4: ``SA03 8000 0000 6080 1016 7519``."""
    text = value if isinstance(value, str) else js_number_to_string(value)
    compact = re.sub(r"\s+", "", text).upper()
    return " ".join(compact[i:i + 4] for i in range(0, len(compact), 4))


def _to_decimal(value) -> Decimal:
    if isinstance(value, Decimal):
        return value
    if isinstance(value, bool):
        return Decimal(int(value))
    if isinstance(value, int):
        return Decimal(value)
    if isinstance(value, float):
        # Exact binary value, matching JS Number#toFixed rounding.
        return Decimal(value)
    if isinstance(value, str):
        return Decimal(value.strip())
    return Decimal(str(value))


def format_number(value, digits: str = "western", decimals: int = 2) -> str:
    """Format a number with thousands grouping and fixed decimals.

    Rounds half away from zero (matching JS ``toFixed``). With
    ``digits="arabic"`` the digits and separators become Arabic-Indic
    (``١٬٢٣٤٫٥٠``). Raises ``ValueError`` for non-finite or non-numeric
    input.
    """
    if not isinstance(decimals, int) or isinstance(decimals, bool) or decimals < 0:
        raise ValueError("decimals must be a non-negative integer")
    try:
        number = _to_decimal(value)
    except (InvalidOperation, ValueError, TypeError) as exc:
        raise ValueError("value must be a finite number") from exc
    if not number.is_finite():
        raise ValueError("value must be a finite number")

    quantum = Decimal(1).scaleb(-decimals)
    with localcontext() as ctx:
        ctx.prec = 80
        rounded = number.quantize(quantum, rounding=ROUND_HALF_UP)
        if rounded == 0 and number == 0:
            rounded = abs(rounded)
        formatted = format(rounded, ",.{}f".format(decimals))

    if digits == "arabic":
        formatted = (
            to_arabic_digits_str(formatted)
            .replace(",", _ARABIC_THOUSANDS)
            .replace(".", _ARABIC_DECIMAL)
        )
    return formatted


def format_currency(amount, currency: str = "SAR", digits: str = "western", decimals: int | None = None) -> str:
    """Format an amount with its currency symbol: ``1,234.50 ر.س``.

    ``decimals`` defaults to the currency's own decimal places
    (KWD/BHD/OMR/JOD use 3). Raises ``ValueError`` for an unknown
    currency code.
    """
    code = str(currency).strip().upper()
    info = CURRENCIES.get(code)
    if info is None:
        raise ValueError("unknown currency: {!r}".format(currency))
    places = info["decimals"] if decimals is None else decimals
    return format_number(amount, digits=digits, decimals=places) + " " + info["symbol"]
