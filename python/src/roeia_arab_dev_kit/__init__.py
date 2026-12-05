"""Roeia Arab Dev Kit — Arabic developer utilities for Saudi/Egyptian apps.

Validators and parsers (phones, IBANs, Saudi VAT/CR/ID, Egyptian national
ID), formatters, Hijri conversion, tafqeet, ZATCA QR payloads, and Arabic
text helpers. Zero runtime dependencies; Python 3.9+.

Result dicts use snake_case keys (``birth_date``, ``governorate_code``,
``month_name``), mirroring the camelCase keys of the JS/Dart ports.
"""

from .data import ARAB_COUNTRIES, CURRENCIES, EGYPT_GOVERNORATES, HIJRI_MONTHS
from .formatters import (
    format_currency,
    format_iban,
    format_number,
    format_phone,
    to_arabic_digits,
    to_english_digits,
)
from .hijri import gregorian_to_hijri, hijri_to_gregorian
from .tafqeet import number_to_arabic_words, tafqeet
from .text import arabic_slug, normalize_arabic, relative_time_arabic
from .validators import (
    is_egypt_phone,
    is_saudi_cr,
    is_saudi_iban,
    is_saudi_phone,
    is_saudi_vat,
    parse_egypt_national_id,
    parse_saudi_id,
    validate_arab_phone,
    validate_iban,
)
from .zatca import parse_zatca_qr, zatca_qr

__version__ = "1.0.0"

__all__ = [
    "__version__",
    # Data
    "ARAB_COUNTRIES",
    "CURRENCIES",
    "EGYPT_GOVERNORATES",
    "HIJRI_MONTHS",
    # Validators
    "is_saudi_phone",
    "is_egypt_phone",
    "validate_arab_phone",
    "validate_iban",
    "is_saudi_iban",
    "is_saudi_vat",
    "is_saudi_cr",
    "parse_saudi_id",
    "parse_egypt_national_id",
    # Formatters
    "to_arabic_digits",
    "to_english_digits",
    "format_phone",
    "format_iban",
    "format_number",
    "format_currency",
    # Hijri
    "gregorian_to_hijri",
    "hijri_to_gregorian",
    # Tafqeet
    "number_to_arabic_words",
    "tafqeet",
    # ZATCA
    "zatca_qr",
    "parse_zatca_qr",
    # Text
    "normalize_arabic",
    "arabic_slug",
    "relative_time_arabic",
]
