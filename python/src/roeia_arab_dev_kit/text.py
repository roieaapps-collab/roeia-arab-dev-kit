"""Arabic text helpers: search normalization, slugs, relative time."""

from __future__ import annotations

import datetime
import re

from ._utils import to_arabic_digits_str, to_english_digits_str

# Diacritics U+064B..U+0652, superscript alef U+0670, tatweel U+0640.
_REMOVE = re.compile("[\u064b-\u0652\u0670\u0640]")
_REPLACEMENTS = {
    "أ": "ا",  # أ -> ا
    "إ": "ا",  # إ -> ا
    "آ": "ا",  # آ -> ا
    "ٱ": "ا",  # ٱ -> ا
    "ة": "ه",  # ة -> ه
    "ى": "ي",  # ى -> ي
    "ؤ": "و",  # ؤ -> و
    "ئ": "ي",  # ئ -> ي
}
_WHITESPACE = re.compile(r"\s+")
_NON_SLUG = re.compile("[^a-z0-9\u0600-\u06ff]+")


def normalize_arabic(value: str) -> str:
    """Normalize Arabic text for search and comparison.

    Strips diacritics and tatweel, unifies alef forms (أ إ آ ٱ -> ا),
    ة -> ه, ى -> ي, ؤ -> و, ئ -> ي, converts digits to western, and
    collapses whitespace. ``normalize_arabic("أَحْمَد")`` -> ``"احمد"``.
    """
    text = value if isinstance(value, str) else str(value)
    text = _REMOVE.sub("", text)
    text = "".join(_REPLACEMENTS.get(ch, ch) for ch in text)
    text = to_english_digits_str(text)
    return _WHITESPACE.sub(" ", text).strip()


def arabic_slug(value: str) -> str:
    """Build a URL slug that keeps Arabic letters.

    ``arabic_slug("أفضل 10 أدوات!")`` -> ``"افضل-10-ادوات"``.
    """
    slug = normalize_arabic(value).lower()
    slug = _NON_SLUG.sub("-", slug)
    return slug.strip("-")


# [one, dual past, plural 3-10, singular 11+, dual future]
_RELATIVE_UNITS = [
    (31_536_000, ("سنة", "سنتان", "سنوات", "سنة", "سنتين")),
    (2_592_000, ("شهر", "شهران", "أشهر", "شهراً", "شهرين")),
    (604_800, ("أسبوع", "أسبوعان", "أسابيع", "أسبوعاً", "أسبوعين")),
    (86_400, ("يوم", "يومان", "أيام", "يوماً", "يومين")),
    (3_600, ("ساعة", "ساعتان", "ساعات", "ساعة", "ساعتين")),
    (60, ("دقيقة", "دقيقتان", "دقائق", "دقيقة", "دقيقتين")),
    (1, ("ثانية", "ثانيتان", "ثوانٍ", "ثانية", "ثانيتين")),
]


def _coerce_datetime(value) -> datetime.datetime:
    if isinstance(value, datetime.datetime):
        result = value
    elif isinstance(value, datetime.date):
        result = datetime.datetime(value.year, value.month, value.day)
    elif isinstance(value, str):
        text = value.strip()
        if text.endswith(("Z", "z")):
            text = text[:-1] + "+00:00"
        result = datetime.datetime.fromisoformat(text)
    else:
        raise TypeError("expected a datetime or ISO-8601 string")
    if result.tzinfo is None:
        result = result.replace(tzinfo=datetime.timezone.utc)
    return result


def relative_time_arabic(date, now=None, digits: str = "arabic") -> str:
    """Describe a moment relative to ``now`` in Arabic: ``منذ ٥ دقائق``.

    ``date`` and ``now`` accept ``datetime`` objects or ISO-8601 strings;
    ``now`` defaults to the current UTC time. ``digits`` is ``"arabic"``
    (default, ٥) or ``"western"`` (5). Differences under 10 seconds
    return ``"الآن"``; future dates use ``بعد``.
    """
    moment = _coerce_datetime(date)
    reference = (
        datetime.datetime.now(datetime.timezone.utc)
        if now is None
        else _coerce_datetime(now)
    )
    diff_seconds = (reference - moment).total_seconds()
    absolute = abs(diff_seconds)
    if absolute < 10:
        return "الآن"

    count = int(absolute)
    forms = _RELATIVE_UNITS[-1][1]
    for threshold, unit_forms in _RELATIVE_UNITS:
        if absolute >= threshold:
            count = int(absolute // threshold)
            forms = unit_forms
            break

    one, dual_past, plural, singular, dual_future = forms
    number = to_arabic_digits_str(str(count)) if digits != "western" else str(count)
    if diff_seconds >= 0:
        if count == 1:
            return "منذ " + one
        if count == 2:
            return "منذ " + dual_past
        if count <= 10:
            return "منذ " + number + " " + plural
        return "منذ " + number + " " + singular
    if count == 1:
        return "بعد " + one
    if count == 2:
        return "بعد " + dual_future
    if count <= 10:
        return "بعد " + number + " " + plural
    return "بعد " + number + " " + singular
