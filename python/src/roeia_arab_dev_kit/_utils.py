"""Internal helpers shared by the Roeia Arab Dev Kit modules."""

from __future__ import annotations

import math

# Arabic-Indic digits U+0660..U+0669 and Persian digits U+06F0..U+06F9.
_TO_ENGLISH = {}
for _i in range(10):
    _TO_ENGLISH[chr(0x0660 + _i)] = str(_i)
    _TO_ENGLISH[chr(0x06F0 + _i)] = str(_i)

_TO_ARABIC = {str(_i): chr(0x0660 + _i) for _i in range(10)}

_PHONE_STRIP = {ord(c): None for c in " \t\r\n-()"}
_WHITESPACE_STRIP = {ord(c): None for c in " \t\r\n"}


def to_english_digits_str(value: str) -> str:
    """Convert Arabic-Indic and Persian digits in ``value`` to western 0-9."""
    return "".join(_TO_ENGLISH.get(ch, ch) for ch in value)


def to_arabic_digits_str(value: str) -> str:
    """Convert western 0-9 digits in ``value`` to Arabic-Indic ٠-٩."""
    return "".join(_TO_ARABIC.get(ch, ch) for ch in value)


def clean_phone_input(value: str) -> str:
    """Normalize digits and strip spaces, dashes, and parentheses."""
    return to_english_digits_str(value).translate(_PHONE_STRIP)


def clean_numeric_input(value: str) -> str:
    """Normalize digits and strip spaces, dashes, and parentheses."""
    return to_english_digits_str(value).translate(_PHONE_STRIP)


def strip_whitespace(value: str) -> str:
    return value.translate(_WHITESPACE_STRIP)


def coerce_to_str(value) -> str | None:
    """Best-effort string coercion for validator inputs.

    Returns ``None`` for ``None`` so validators can report "invalid"
    instead of raising.
    """
    if value is None:
        return None
    if isinstance(value, str):
        return value
    return str(value)


def js_number_to_string(value) -> str:
    """Stringify a number the way JavaScript ``String(n)`` would.

    Integral floats print without a trailing ``.0`` (``115.0`` -> ``"115"``).
    Used for ZATCA field values and digit conversion.
    """
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, int):
        return str(value)
    if isinstance(value, float):
        if math.isnan(value):
            return "NaN"
        if math.isinf(value):
            return "Infinity" if value > 0 else "-Infinity"
        if value == int(value) and abs(value) < 1e21:
            return str(int(value))
        return repr(value)
    return str(value)
