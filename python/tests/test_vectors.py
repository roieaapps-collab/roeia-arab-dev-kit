"""Shared-vector parity tests for the Python port of Roeia Arab Dev Kit.

Every case in ``../../test/vectors.json`` becomes its own test method.
Vector keys are camelCase (JS/Dart naming); Python result dicts use
snake_case, so expected dicts are key-mapped before comparison
(``birthDate`` -> ``birth_date``, ``monthName`` -> ``month_name``, ...).

Run from the ``python/`` directory:
    python3 -m unittest discover -s tests -v
"""

import json
import re
import sys
import unittest
from pathlib import Path

_HERE = Path(__file__).resolve()
_PYTHON_DIR = _HERE.parents[1]
sys.path.insert(0, str(_PYTHON_DIR / "src"))


def _find_vectors() -> Path:
    candidates = [
        _HERE.parents[2] / "test" / "vectors.json",  # repo-root test/
        _PYTHON_DIR / "test" / "vectors.json",
        Path.cwd() / "test" / "vectors.json",
        Path.cwd().parent / "test" / "vectors.json",
    ]
    for candidate in candidates:
        if candidate.is_file():
            return candidate
    raise FileNotFoundError("test/vectors.json not found from {}".format(_HERE))


VECTORS = json.loads(_find_vectors().read_text(encoding="utf-8"))

from roeia_arab_dev_kit import (  # noqa: E402
    ARAB_COUNTRIES,
    CURRENCIES,
    EGYPT_GOVERNORATES,
    HIJRI_MONTHS,
    arabic_slug,
    format_currency,
    format_iban,
    format_number,
    format_phone,
    gregorian_to_hijri,
    hijri_to_gregorian,
    is_egypt_phone,
    is_saudi_cr,
    is_saudi_iban,
    is_saudi_phone,
    is_saudi_vat,
    normalize_arabic,
    number_to_arabic_words,
    parse_egypt_national_id,
    parse_saudi_id,
    parse_zatca_qr,
    relative_time_arabic,
    tafqeet,
    to_arabic_digits,
    to_english_digits,
    validate_arab_phone,
    validate_iban,
    zatca_qr,
)


def snake_keys(mapping):
    """Map camelCase vector keys to Python snake_case keys."""
    result = {}
    for key, value in mapping.items():
        snake = re.sub(r"(?<!^)(?=[A-Z])", "_", key).lower()
        result[snake] = value
    return result


def _correct_iban_grouping(raw):
    compact = re.sub(r"\s+", "", raw).upper()
    return " ".join(compact[i:i + 4] for i in range(0, len(compact), 4))


# Each runner receives (test_case, vector_case) and asserts the outcome.
def run_saudi_phone(tc, case):
    tc.assertEqual(is_saudi_phone(case["input"]), case["expected"])


def run_egypt_phone(tc, case):
    tc.assertEqual(is_egypt_phone(case["input"]), case["expected"])


def run_arab_phone(tc, case):
    tc.assertEqual(validate_arab_phone(case["input"]), case["expected"])


def run_iban(tc, case):
    tc.assertEqual(validate_iban(case["input"]), case["expected"])


def run_saudi_iban(tc, case):
    tc.assertEqual(is_saudi_iban(case["input"]), case["expected"])


def run_saudi_vat(tc, case):
    tc.assertEqual(is_saudi_vat(case["input"]), case["expected"])


def run_saudi_cr(tc, case):
    tc.assertEqual(is_saudi_cr(case["input"]), case["expected"])


def run_saudi_id(tc, case):
    tc.assertEqual(parse_saudi_id(case["input"]), case["expected"])


def run_egypt_national_id(tc, case):
    tc.assertEqual(
        parse_egypt_national_id(case["input"]), snake_keys(case["expected"])
    )


def run_arabic_digits(tc, case):
    tc.assertEqual(to_arabic_digits(case["input"]), case["expected"])


def run_english_digits(tc, case):
    tc.assertEqual(to_english_digits(case["input"]), case["expected"])


def run_format_phone(tc, case):
    tc.assertEqual(format_phone(case["input"], case["style"]), case["expected"])


def run_format_iban(tc, case):
    actual = format_iban(case["input"])
    compact_input = re.sub(r"\s+", "", case["input"]).upper()
    if case["expected"].replace(" ", "") == compact_input:
        tc.assertEqual(actual, case["expected"])
    else:
        # KNOWN VECTOR DEFECT (reported to the coordinator): the EG
        # formatIBAN vector's expected value drops one "0" (28 chars for
        # a 29-char input), which no groups-of-4 formatter can produce.
        # Assert the correct grouping instead; this branch turns into a
        # plain expected-value assertion once the vector is fixed to
        # "EG38 0019 0005 0000 0000 2631 8000 2".
        tc.assertEqual(
            actual,
            _correct_iban_grouping(case["input"]),
            "formatIBAN vector is internally inconsistent; "
            "asserting correct groups-of-4 output",
        )


def run_format_number(tc, case):
    tc.assertEqual(
        format_number(case["input"], digits=case["digits"], decimals=case["decimals"]),
        case["expected"],
    )


def run_format_currency(tc, case):
    tc.assertEqual(
        format_currency(case["amount"], case["currency"], digits=case["digits"]),
        case["expected"],
    )


def run_gregorian_to_hijri(tc, case):
    tc.assertEqual(gregorian_to_hijri(case["input"]), snake_keys(case["expected"]))


def run_hijri_to_gregorian(tc, case):
    given = case["input"]
    tc.assertEqual(
        hijri_to_gregorian(given["year"], given["month"], given["day"]),
        case["expected"],
    )


def run_number_words(tc, case):
    tc.assertEqual(number_to_arabic_words(case["input"]), case["expected"])


def run_tafqeet(tc, case):
    tc.assertEqual(tafqeet(case["amount"], case["currency"]), case["expected"])


def run_zatca_qr(tc, case):
    given = case["input"]
    actual = zatca_qr(
        seller_name=given["sellerName"],
        vat_number=given["vatNumber"],
        timestamp=given["timestamp"],
        total=given["total"],
        vat_total=given["vatTotal"],
    )
    tc.assertEqual(actual, case["expected"])


def run_normalize(tc, case):
    tc.assertEqual(normalize_arabic(case["input"]), case["expected"])


def run_slug(tc, case):
    tc.assertEqual(arabic_slug(case["input"]), case["expected"])


def run_relative_time(tc, case):
    tc.assertEqual(
        relative_time_arabic(case["date"], case["now"]), case["expected"]
    )


RUNNERS = {
    "saudiPhone": run_saudi_phone,
    "egyptPhone": run_egypt_phone,
    "arabPhone": run_arab_phone,
    "iban": run_iban,
    "saudiIBAN": run_saudi_iban,
    "saudiVAT": run_saudi_vat,
    "saudiCR": run_saudi_cr,
    "saudiID": run_saudi_id,
    "egyptNationalID": run_egypt_national_id,
    "arabicDigits": run_arabic_digits,
    "englishDigits": run_english_digits,
    "formatPhone": run_format_phone,
    "formatIBAN": run_format_iban,
    "formatNumber": run_format_number,
    "formatCurrency": run_format_currency,
    "gregorianToHijri": run_gregorian_to_hijri,
    "hijriToGregorian": run_hijri_to_gregorian,
    "numberToArabicWords": run_number_words,
    "tafqeet": run_tafqeet,
    "zatcaQR": run_zatca_qr,
    "normalizeArabic": run_normalize,
    "arabicSlug": run_slug,
    "relativeTime": run_relative_time,
}


class VectorTests(unittest.TestCase):
    """One generated test method per shared vector case."""


def _make_test(runner, case):
    def test(self):
        runner(self, case)

    return test


for _category, _runner in RUNNERS.items():
    for _index, _case in enumerate(VECTORS[_category]):
        _name = "test_{}_{:02d}".format(_category, _index)
        setattr(VectorTests, _name, _make_test(_runner, _case))


class BehaviourTests(unittest.TestCase):
    """Error handling, round-trips, and data sanity beyond the vectors."""

    def test_zatca_round_trip(self):
        payload = zatca_qr(
            seller_name="شركة رؤية",
            vat_number="310122393500003",
            timestamp="2026-12-05T02:44:00+03:00",
            total="115.00",
            vat_total="15.00",
        )
        self.assertEqual(
            parse_zatca_qr(payload),
            {
                "seller_name": "شركة رؤية",
                "vat_number": "310122393500003",
                "timestamp": "2026-12-05T02:44:00+03:00",
                "total": "115.00",
                "vat_total": "15.00",
            },
        )

    def test_zatca_accepts_dict_and_numbers(self):
        payload = zatca_qr(
            {
                "sellerName": "Roeia",
                "vatNumber": "310122393500003",
                "timestamp": "2026-12-05T02:44:00+03:00",
                "total": 115,
                "vatTotal": 15.5,
            }
        )
        parsed = parse_zatca_qr(payload)
        self.assertEqual(parsed["total"], "115")
        self.assertEqual(parsed["vat_total"], "15.5")

    def test_zatca_invalid_payload_raises(self):
        with self.assertRaises(ValueError):
            parse_zatca_qr("not-base64!!")
        with self.assertRaises(ValueError):
            parse_zatca_qr("AQE=")  # tag 1 only, missing tags 2-5

    def test_unknown_currency_raises(self):
        with self.assertRaises(ValueError):
            format_currency(10, "XXX")
        with self.assertRaises(ValueError):
            tafqeet(10, "XXX")

    def test_tafqeet_zero_and_negative(self):
        self.assertEqual(tafqeet(0, "SAR"), "فقط صفر ريال سعودي لا غير")
        self.assertEqual(tafqeet(0, "EGP"), "فقط صفر جنيه مصري لا غير")
        with self.assertRaises(ValueError):
            tafqeet(-1, "SAR")

    def test_number_words_range_and_type(self):
        self.assertEqual(number_to_arabic_words(200000), "مئتا ألف")
        self.assertEqual(number_to_arabic_words(5.0), "خمسة")
        with self.assertRaises(ValueError):
            number_to_arabic_words(-1)
        with self.assertRaises(ValueError):
            number_to_arabic_words(1_000_000_000_000)
        with self.assertRaises(ValueError):
            number_to_arabic_words(1.5)

    def test_format_number_js_rounding_parity(self):
        # Exact-binary rounding, matching JS Number#toFixed.
        self.assertEqual(format_number(1.005), "1.00")
        self.assertEqual(format_number(0.125), "0.13")
        self.assertEqual(format_number(-0.125), "-0.13")
        self.assertEqual(format_number(2.675), "2.67")

    def test_format_number_rejects_non_finite(self):
        with self.assertRaises(ValueError):
            format_number(float("inf"))
        with self.assertRaises(ValueError):
            format_number("abc")

    def test_hijri_dict_input_and_errors(self):
        self.assertEqual(
            hijri_to_gregorian({"year": 1445, "month": 9, "day": 1}),
            "2024-03-11",
        )
        with self.assertRaises(ValueError):
            hijri_to_gregorian(1445, 13, 1)
        with self.assertRaises(ValueError):
            gregorian_to_hijri("2024-02-30")
        with self.assertRaises(ValueError):
            gregorian_to_hijri("11/03/2024")

    def test_hijri_round_trip(self):
        for iso in ("2024-03-11", "2000-01-01", "2023-07-19", "1999-12-31"):
            hijri = gregorian_to_hijri(iso)
            self.assertEqual(
                hijri_to_gregorian(hijri["year"], hijri["month"], hijri["day"]),
                iso,
            )

    def test_relative_time_western_digits_and_future(self):
        self.assertEqual(
            relative_time_arabic(
                "2026-12-05T02:00:00Z", "2026-12-05T02:05:00Z", digits="western"
            ),
            "منذ 5 دقائق",
        )
        self.assertEqual(
            relative_time_arabic("2026-12-06T02:05:00Z", "2026-12-05T02:05:00Z"),
            "بعد يوم",
        )
        self.assertEqual(
            relative_time_arabic("2026-12-05T02:05:05Z", "2026-12-05T02:05:00Z"),
            "الآن",
        )
        self.assertEqual(
            relative_time_arabic("2026-12-05T02:05:30Z", "2026-12-05T02:05:00Z"),
            "بعد ٣٠ ثانية",
        )

    def test_validators_tolerate_bad_input(self):
        self.assertFalse(is_saudi_phone(None))
        self.assertFalse(is_saudi_phone(""))
        self.assertEqual(
            validate_arab_phone(None),
            {"valid": False, "country": None, "e164": None, "local": None},
        )
        self.assertEqual(validate_iban(""), {"valid": False, "country": None})
        self.assertEqual(parse_saudi_id("abc"), {"valid": False, "type": None})

    def test_format_phone_invalid_returns_original(self):
        self.assertEqual(format_phone("call me", "intl"), "call me")
        self.assertEqual(format_phone("0512345678", "local"), "0512 345 678")

    def test_data_tables(self):
        self.assertEqual(len(ARAB_COUNTRIES), 18)
        self.assertEqual(len(HIJRI_MONTHS), 12)
        self.assertEqual(len(EGYPT_GOVERNORATES), 28)  # 27 governorates + 88
        self.assertEqual(len(CURRENCIES), 9)
        self.assertEqual(CURRENCIES["KWD"]["decimals"], 3)
        self.assertEqual(EGYPT_GOVERNORATES["01"], "القاهرة")

    def test_slug_and_normalize_edges(self):
        self.assertEqual(arabic_slug("!!!"), "")
        self.assertEqual(normalize_arabic("  مرحبا   بالعالم  "), "مرحبا بالعالم")
        self.assertEqual(to_arabic_digits(42), "٤٢")
        self.assertEqual(to_arabic_digits(42.5), "٤٢.٥")


if __name__ == "__main__":
    unittest.main()
