"""Hijri (Islamic) date conversion using the tabular civil calendar.

The tabular algorithm is fully arithmetic and identical in every port.
It can differ by ±1 day from the official Umm al-Qura calendar on some
dates; the shared test vectors pin dates where both agree.
"""

from __future__ import annotations

import datetime
import re

from .data import HIJRI_MONTHS

_ISO_DATE = re.compile(r"^(\d{4})-(\d{2})-(\d{2})$")
_HIJRI_EPOCH_JDN = 1948440  # JDN of 1 Muharram 1 AH (civil epoch)


def _gregorian_to_jdn(year: int, month: int, day: int) -> int:
    a = (14 - month) // 12
    y = year + 4800 - a
    m = month + 12 * a - 3
    return (
        day
        + (153 * m + 2) // 5
        + 365 * y
        + y // 4
        - y // 100
        + y // 400
        - 32045
    )


def _jdn_to_gregorian(jdn: int) -> tuple[int, int, int]:
    l = jdn + 68569
    n = (4 * l) // 146097
    l = l - (146097 * n + 3) // 4
    i = (4000 * (l + 1)) // 1461001
    l = l - (1461 * i) // 4 + 31
    j = (80 * l) // 2447
    day = l - (2447 * j) // 80
    l = j // 11
    month = j + 2 - 12 * l
    year = 100 * (n - 49) + i + l
    return year, month, day


def _hijri_to_jdn(year: int, month: int, day: int) -> int:
    return (
        day
        + (59 * (month - 1) + 1) // 2  # ceil(29.5 * (month - 1))
        + (year - 1) * 354
        + (3 + 11 * year) // 30
        + 1948439
    )


def _jdn_to_hijri(jdn: int) -> tuple[int, int, int]:
    days = jdn - _HIJRI_EPOCH_JDN
    year = days // 354 + 1
    while _hijri_to_jdn(year + 1, 1, 1) <= jdn:
        year += 1
    while _hijri_to_jdn(year, 1, 1) > jdn:
        year -= 1
    month = 1
    while month < 12 and _hijri_to_jdn(year, month + 1, 1) <= jdn:
        month += 1
    day = jdn - _hijri_to_jdn(year, month, 1) + 1
    return year, month, day


def _coerce_gregorian(value) -> datetime.date:
    if isinstance(value, datetime.datetime):
        return value.date()
    if isinstance(value, datetime.date):
        return value
    if isinstance(value, str):
        match = _ISO_DATE.match(value.strip())
        if not match:
            raise ValueError("expected an ISO date string 'YYYY-MM-DD'")
        year, month, day = (int(part) for part in match.groups())
        return datetime.date(year, month, day)  # raises ValueError if unreal
    raise TypeError("expected a 'YYYY-MM-DD' string or datetime.date")


def gregorian_to_hijri(value) -> dict:
    """Convert a Gregorian date to Hijri (tabular civil calendar).

    Accepts a ``"YYYY-MM-DD"`` string or a ``datetime.date``. Returns
    ``{"year", "month", "day", "month_name", "formatted"}`` where
    ``formatted`` looks like ``"1 رمضان 1445 هـ"`` (western digits).
    """
    date = _coerce_gregorian(value)
    jdn = _gregorian_to_jdn(date.year, date.month, date.day)
    year, month, day = _jdn_to_hijri(jdn)
    month_name = HIJRI_MONTHS[month - 1]
    return {
        "year": year,
        "month": month,
        "day": day,
        "month_name": month_name,
        "formatted": "{} {} {} هـ".format(day, month_name, year),
    }


def hijri_to_gregorian(year, month=None, day=None) -> str:
    """Convert a Hijri date to a Gregorian ``"YYYY-MM-DD"`` string.

    Call as ``hijri_to_gregorian(1445, 9, 1)`` or with a dict:
    ``hijri_to_gregorian({"year": 1445, "month": 9, "day": 1})``.
    Raises ``ValueError`` for out-of-range components.
    """
    if isinstance(year, dict):
        parts = year
        year = parts.get("year")
        month = parts.get("month")
        day = parts.get("day")
    if (
        not isinstance(year, int) or isinstance(year, bool)
        or not isinstance(month, int) or isinstance(month, bool)
        or not isinstance(day, int) or isinstance(day, bool)
    ):
        raise ValueError("year, month, and day must be integers")
    if year < 1:
        raise ValueError("Hijri year must be >= 1")
    if not 1 <= month <= 12:
        raise ValueError("Hijri month must be between 1 and 12")
    if not 1 <= day <= 30:
        raise ValueError("Hijri day must be between 1 and 30")
    jdn = _hijri_to_jdn(year, month, day)
    gy, gm, gd = _jdn_to_gregorian(jdn)
    return "{:04d}-{:02d}-{:02d}".format(gy, gm, gd)
