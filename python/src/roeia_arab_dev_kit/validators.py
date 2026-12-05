"""Validators and parsers: phones, IBANs, Saudi VAT/CR/ID, Egyptian ID.

Every function normalizes Arabic-Indic and Persian digits to western
digits first, so inputs like ``٠٥١٢٣٤٥٦٧٨`` work everywhere.
Validators never raise on bad input — they return ``False`` or a result
dict with ``valid`` set to ``False``.
"""

from __future__ import annotations

import datetime
import re

from ._utils import clean_numeric_input, clean_phone_input, coerce_to_str
from .data import ARAB_COUNTRIES, EGYPT_GOVERNORATES, IBAN_LENGTHS

_IBAN_FORMAT = re.compile(r"^[A-Z]{2}[0-9]{2}[A-Z0-9]+$")


def _nsn_matches(country: dict, nsn: str) -> bool:
    return (
        nsn.isdigit()
        and len(nsn) in country["lengths"]
        and any(nsn.startswith(prefix) for prefix in country["prefixes"])
    )


def _parse_arab_phone(value) -> dict | None:
    """Parse an Arab mobile number.

    Returns ``{"country": <country dict>, "nsn": str}`` or ``None``.
    International form (``+`` or ``00``) uses the longest dial-code match;
    local form strips one leading trunk ``0`` and matches countries in
    ``ARAB_COUNTRIES`` order by NSN length and prefix.
    """
    text = coerce_to_str(value)
    if text is None:
        return None
    cleaned = clean_phone_input(text)
    if not cleaned:
        return None

    digits = None
    if cleaned.startswith("+"):
        digits = cleaned[1:]
    elif cleaned.startswith("00"):
        digits = cleaned[2:]

    if digits is not None:
        if not digits.isdigit():
            return None
        # Longest dial-code match first (e.g. 966 before 96-family peers).
        for country in sorted(ARAB_COUNTRIES, key=lambda c: -len(c["dial"])):
            dial = country["dial"]
            if digits.startswith(dial):
                nsn = digits[len(dial):]
                if _nsn_matches(country, nsn):
                    return {"country": country, "nsn": nsn}
                return None
        return None

    # Local form.
    if not cleaned.isdigit():
        return None
    nsn = cleaned[1:] if cleaned.startswith("0") else cleaned
    for country in ARAB_COUNTRIES:
        if _nsn_matches(country, nsn):
            return {"country": country, "nsn": nsn}
    return None


def validate_arab_phone(value) -> dict:
    """Validate an Arab mobile number against the 18 supported countries.

    Returns ``{"valid", "country", "e164", "local"}``. On failure the
    three detail fields are ``None``. ``local`` includes the trunk ``0``
    for countries that use one.
    """
    parsed = _parse_arab_phone(value)
    if parsed is None:
        return {"valid": False, "country": None, "e164": None, "local": None}
    country = parsed["country"]
    nsn = parsed["nsn"]
    return {
        "valid": True,
        "country": country["code"],
        "e164": "+" + country["dial"] + nsn,
        "local": ("0" if country["trunk"] else "") + nsn,
    }


def _extract_nsn(value, dial: str) -> str | None:
    """Extract the NSN for one dial code from any accepted phone form."""
    text = coerce_to_str(value)
    if text is None:
        return None
    cleaned = clean_phone_input(text)
    if not cleaned:
        return None
    if cleaned.startswith("+" + dial):
        return cleaned[1 + len(dial):]
    if cleaned.startswith("00" + dial):
        return cleaned[2 + len(dial):]
    if cleaned.startswith(dial) and len(cleaned) > len(dial) and not cleaned.startswith("0"):
        # Bare international form, e.g. 9665... / 2010...
        candidate = cleaned[len(dial):]
        if candidate.isdigit() and len(candidate) in (9, 10):
            return candidate
    if cleaned.startswith("0"):
        return cleaned[1:]
    return cleaned


def is_saudi_phone(value) -> bool:
    """True for Saudi mobiles: 9-digit NSN starting with 5.

    Accepts ``05...``, ``5...``, ``9665...``, ``+966...``, ``00966...``
    and Arabic-Indic digits, with spaces/dashes/parentheses ignored.
    """
    nsn = _extract_nsn(value, "966")
    return (
        nsn is not None
        and len(nsn) == 9
        and nsn.isdigit()
        and nsn.startswith("5")
    )


def is_egypt_phone(value) -> bool:
    """True for Egyptian mobiles: 10-digit NSN starting 10/11/12/15.

    Accepts ``01...``, ``+20...``, ``0020...`` and Arabic-Indic digits.
    """
    nsn = _extract_nsn(value, "20")
    return (
        nsn is not None
        and len(nsn) == 10
        and nsn.isdigit()
        and nsn[:2] in ("10", "11", "12", "15")
    )


def _iban_mod97(iban: str) -> int:
    rearranged = iban[4:] + iban[:4]
    remainder = 0
    for ch in rearranged:
        if ch.isdigit():
            remainder = (remainder * 10 + (ord(ch) - 48)) % 97
        else:
            # A=10 ... Z=35, fed digit by digit.
            value = ord(ch) - 55
            remainder = (remainder * 10 + value // 10) % 97
            remainder = (remainder * 10 + value % 10) % 97
    return remainder


def validate_iban(value) -> dict:
    """Validate an Arab IBAN (mod-97, country length, and format).

    Returns ``{"valid", "country"}`` where ``country`` is the two-letter
    code when it is a known Arab IBAN country, else ``None`` — even if
    the IBAN itself is invalid (e.g. wrong length).
    """
    text = coerce_to_str(value)
    if text is None:
        return {"valid": False, "country": None}
    iban = re.sub(r"\s+", "", text).upper()
    country = iban[:2] if iban[:2] in IBAN_LENGTHS else None
    valid = (
        country is not None
        and len(iban) == IBAN_LENGTHS[country]
        and bool(_IBAN_FORMAT.match(iban))
        and _iban_mod97(iban) == 1
    )
    return {"valid": valid, "country": country}


def is_saudi_iban(value) -> bool:
    """True when ``value`` is a valid Saudi (SA) IBAN."""
    result = validate_iban(value)
    return result["valid"] and result["country"] == "SA"


def is_saudi_vat(value) -> bool:
    """True for a Saudi VAT number: 15 digits, first and last digit 3."""
    text = coerce_to_str(value)
    if text is None:
        return False
    digits = clean_numeric_input(text)
    return (
        len(digits) == 15
        and digits.isdigit()
        and digits[0] == "3"
        and digits[-1] == "3"
    )


def is_saudi_cr(value) -> bool:
    """True for a Saudi commercial registration number: exactly 10 digits."""
    text = coerce_to_str(value)
    if text is None:
        return False
    digits = clean_numeric_input(text)
    return len(digits) == 10 and digits.isdigit()


def _luhn_passes(digits: str) -> bool:
    total = 0
    for index_from_right, ch in enumerate(reversed(digits)):
        digit = ord(ch) - 48
        if index_from_right % 2 == 1:
            digit *= 2
            if digit > 9:
                digit -= 9
        total += digit
    return total % 10 == 0


def parse_saudi_id(value) -> dict:
    """Parse a Saudi national ID / Iqama number.

    Returns ``{"valid", "type"}`` where ``type`` is ``"citizen"`` (starts
    with 1) or ``"resident"`` (starts with 2) when the 10-digit number
    passes the Luhn check; otherwise ``{"valid": False, "type": None}``.
    """
    invalid = {"valid": False, "type": None}
    text = coerce_to_str(value)
    if text is None:
        return invalid
    digits = clean_numeric_input(text)
    if len(digits) != 10 or not digits.isdigit():
        return invalid
    if digits[0] not in ("1", "2"):
        return invalid
    if not _luhn_passes(digits):
        return invalid
    return {"valid": True, "type": "citizen" if digits[0] == "1" else "resident"}


def parse_egypt_national_id(value) -> dict:
    """Parse an Egyptian national ID (14 digits).

    Returns ``{"valid", "birth_date", "gender", "governorate",
    "governorate_code"}``. The century digit must be 2 (1900s) or 3
    (2000s), the birth date must be a real calendar date, and the
    governorate code must be known. Gender comes from digit 13
    (odd = male, even = female).

    Note: this validates structure, date, and governorate only. It does
    not verify the check digit — that algorithm is not public.
    """
    invalid = {
        "valid": False,
        "birth_date": None,
        "gender": None,
        "governorate": None,
        "governorate_code": None,
    }
    text = coerce_to_str(value)
    if text is None:
        return invalid
    digits = clean_numeric_input(text)
    if len(digits) != 14 or not digits.isdigit():
        return invalid

    century = digits[0]
    if century == "2":
        year = 1900 + int(digits[1:3])
    elif century == "3":
        year = 2000 + int(digits[1:3])
    else:
        return invalid
    month = int(digits[3:5])
    day = int(digits[5:7])
    try:
        birth = datetime.date(year, month, day)
    except ValueError:
        return invalid

    governorate_code = digits[7:9]
    governorate = EGYPT_GOVERNORATES.get(governorate_code)
    if governorate is None:
        return invalid

    gender = "male" if int(digits[12]) % 2 == 1 else "female"
    return {
        "valid": True,
        "birth_date": birth.isoformat(),
        "gender": gender,
        "governorate": governorate,
        "governorate_code": governorate_code,
    }
