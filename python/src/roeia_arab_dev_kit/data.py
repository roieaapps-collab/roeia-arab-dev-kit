"""Shared data tables for Roeia Arab Dev Kit.

These tables are identical across every port (JS, PHP, Python, Dart) and
are the single source of truth for phone, IBAN, currency, governorate,
and Hijri behaviour.
"""

from __future__ import annotations

# Arab mobile numbering plans.
# lengths/prefixes describe the national significant number (NSN),
# i.e. the number without dial code and without trunk 0.
# Order matters: local numbers are matched in this order.
ARAB_COUNTRIES = [
    {"code": "SA", "name_ar": "السعودية", "name_en": "Saudi Arabia", "dial": "966", "lengths": [9], "prefixes": ["5"], "trunk": True},
    {"code": "EG", "name_ar": "مصر", "name_en": "Egypt", "dial": "20", "lengths": [10], "prefixes": ["10", "11", "12", "15"], "trunk": True},
    {"code": "AE", "name_ar": "الإمارات", "name_en": "United Arab Emirates", "dial": "971", "lengths": [9], "prefixes": ["5"], "trunk": True},
    {"code": "KW", "name_ar": "الكويت", "name_en": "Kuwait", "dial": "965", "lengths": [8], "prefixes": ["5", "6", "9"], "trunk": False},
    {"code": "QA", "name_ar": "قطر", "name_en": "Qatar", "dial": "974", "lengths": [8], "prefixes": ["3", "5", "6", "7"], "trunk": False},
    {"code": "BH", "name_ar": "البحرين", "name_en": "Bahrain", "dial": "973", "lengths": [8], "prefixes": ["3", "6"], "trunk": False},
    {"code": "OM", "name_ar": "عمان", "name_en": "Oman", "dial": "968", "lengths": [8], "prefixes": ["7", "9"], "trunk": False},
    {"code": "JO", "name_ar": "الأردن", "name_en": "Jordan", "dial": "962", "lengths": [9], "prefixes": ["7"], "trunk": True},
    {"code": "MA", "name_ar": "المغرب", "name_en": "Morocco", "dial": "212", "lengths": [9], "prefixes": ["6", "7"], "trunk": True},
    {"code": "DZ", "name_ar": "الجزائر", "name_en": "Algeria", "dial": "213", "lengths": [9], "prefixes": ["5", "6", "7"], "trunk": True},
    {"code": "TN", "name_ar": "تونس", "name_en": "Tunisia", "dial": "216", "lengths": [8], "prefixes": ["2", "5", "9"], "trunk": False},
    {"code": "IQ", "name_ar": "العراق", "name_en": "Iraq", "dial": "964", "lengths": [10], "prefixes": ["7"], "trunk": True},
    {"code": "LB", "name_ar": "لبنان", "name_en": "Lebanon", "dial": "961", "lengths": [7, 8], "prefixes": ["3", "7", "8"], "trunk": False},
    {"code": "PS", "name_ar": "فلسطين", "name_en": "Palestine", "dial": "970", "lengths": [9], "prefixes": ["5"], "trunk": True},
    {"code": "SY", "name_ar": "سوريا", "name_en": "Syria", "dial": "963", "lengths": [9], "prefixes": ["9"], "trunk": True},
    {"code": "YE", "name_ar": "اليمن", "name_en": "Yemen", "dial": "967", "lengths": [9], "prefixes": ["7"], "trunk": True},
    {"code": "SD", "name_ar": "السودان", "name_en": "Sudan", "dial": "249", "lengths": [9], "prefixes": ["9"], "trunk": False},
    {"code": "LY", "name_ar": "ليبيا", "name_en": "Libya", "dial": "218", "lengths": [9], "prefixes": ["9"], "trunk": True},
]

COUNTRY_BY_CODE = {c["code"]: c for c in ARAB_COUNTRIES}

# Arab IBAN total lengths by country code.
IBAN_LENGTHS = {
    "SA": 24,
    "AE": 23,
    "KW": 30,
    "QA": 29,
    "BH": 22,
    "EG": 29,
    "JO": 30,
    "MA": 28,
    "DZ": 24,
    "TN": 24,
    "IQ": 23,
    "LB": 28,
    "PS": 29,
    "MR": 27,
    "SD": 18,
    "LY": 25,
}

# Currency name forms for tafqeet:
# [singular nominative, dual, plural (3-10), accusative (11-99)].
CURRENCIES = {
    "SAR": {
        "code": "SAR", "symbol": "ر.س", "decimals": 2,
        "subunit": "هللة", "subunit_factor": 100,
        "names": ["ريال سعودي", "ريالان سعوديان", "ريالات سعودية", "ريالاً سعودياً"],
    },
    "EGP": {
        "code": "EGP", "symbol": "ج.م", "decimals": 2,
        "subunit": "قرش", "subunit_factor": 100,
        "names": ["جنيه مصري", "جنيهان مصريان", "جنيهات مصرية", "جنيهاً مصرياً"],
    },
    "AED": {
        "code": "AED", "symbol": "د.إ", "decimals": 2,
        "subunit": "فلس", "subunit_factor": 100,
        "names": ["درهم إماراتي", "درهمان إماراتيان", "دراهم إماراتية", "درهماً إماراتياً"],
    },
    "KWD": {
        "code": "KWD", "symbol": "د.ك", "decimals": 3,
        "subunit": "فلس", "subunit_factor": 1000,
        "names": ["دينار كويتي", "ديناران كويتيان", "دنانير كويتية", "ديناراً كويتياً"],
    },
    "QAR": {
        "code": "QAR", "symbol": "ر.ق", "decimals": 2,
        "subunit": "درهم", "subunit_factor": 100,
        "names": ["ريال قطري", "ريالان قطريان", "ريالات قطرية", "ريالاً قطرياً"],
    },
    "BHD": {
        "code": "BHD", "symbol": "د.ب", "decimals": 3,
        "subunit": "فلس", "subunit_factor": 1000,
        "names": ["دينار بحريني", "ديناران بحرينيان", "دنانير بحرينية", "ديناراً بحرينياً"],
    },
    "OMR": {
        "code": "OMR", "symbol": "ر.ع", "decimals": 3,
        "subunit": "بيسة", "subunit_factor": 1000,
        "names": ["ريال عماني", "ريالان عمانيان", "ريالات عمانية", "ريالاً عمانياً"],
    },
    "JOD": {
        "code": "JOD", "symbol": "د.أ", "decimals": 3,
        "subunit": "قرش", "subunit_factor": 100,
        "names": ["دينار أردني", "ديناران أردنيان", "دنانير أردنية", "ديناراً أردنياً"],
    },
    "USD": {
        "code": "USD", "symbol": "$", "decimals": 2,
        "subunit": "سنت", "subunit_factor": 100,
        "names": ["دولار أمريكي", "دولاران أمريكيان", "دولارات أمريكية", "دولاراً أمريكياً"],
    },
}

# Subunit word forms for tafqeet, keyed by subunit kind.
# one/dual are full phrases ("قرش واحد"); the rest follow the number words.
SUBUNIT_FORMS = {
    "هللة": {"one": "هللة واحدة", "dual": "هللتان", "plural": "هللات", "accusative": "هللة", "singular": "هللة"},
    "قرش": {"one": "قرش واحد", "dual": "قرشان", "plural": "قروش", "accusative": "قرشاً", "singular": "قرش"},
    "فلس": {"one": "فلس واحد", "dual": "فلسان", "plural": "فلوس", "accusative": "فلساً", "singular": "فلس"},
    "درهم": {"one": "درهم واحد", "dual": "درهمان", "plural": "دراهم", "accusative": "درهماً", "singular": "درهم"},
    "بيسة": {"one": "بيسة واحدة", "dual": "بيستان", "plural": "بيسات", "accusative": "بيسة", "singular": "بيسة"},
    "سنت": {"one": "سنت واحد", "dual": "سنتان", "plural": "سنتات", "accusative": "سنتاً", "singular": "سنت"},
}

# Egyptian governorate codes as they appear in the national ID (digits 8-9).
EGYPT_GOVERNORATES = {
    "01": "القاهرة",
    "02": "الإسكندرية",
    "03": "بورسعيد",
    "04": "السويس",
    "11": "دمياط",
    "12": "الدقهلية",
    "13": "الشرقية",
    "14": "القليوبية",
    "15": "كفر الشيخ",
    "16": "الغربية",
    "17": "المنوفية",
    "18": "البحيرة",
    "19": "الإسماعيلية",
    "21": "الجيزة",
    "22": "بني سويف",
    "23": "الفيوم",
    "24": "المنيا",
    "25": "أسيوط",
    "26": "سوهاج",
    "27": "قنا",
    "28": "أسوان",
    "29": "الأقصر",
    "31": "البحر الأحمر",
    "32": "الوادي الجديد",
    "33": "مطروح",
    "34": "شمال سيناء",
    "35": "جنوب سيناء",
    "88": "خارج الجمهورية",
}

HIJRI_MONTHS = [
    "محرم",
    "صفر",
    "ربيع الأول",
    "ربيع الثاني",
    "جمادى الأولى",
    "جمادى الثانية",
    "رجب",
    "شعبان",
    "رمضان",
    "شوال",
    "ذو القعدة",
    "ذو الحجة",
]
