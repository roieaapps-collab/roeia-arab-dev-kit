"""ZATCA (Saudi e-invoicing) QR code payloads: TLV + base64.

The Phase-1 QR payload is five TLV fields — seller name, VAT number,
timestamp, invoice total, VAT total — each encoded as one tag byte, one
length byte (UTF-8 byte length), and the value bytes, then base64.
"""

from __future__ import annotations

import base64
import binascii

from ._utils import js_number_to_string

_FIELDS = ("seller_name", "vat_number", "timestamp", "total", "vat_total")
_CAMEL_FIELDS = {
    "sellerName": "seller_name",
    "vatNumber": "vat_number",
    "timestamp": "timestamp",
    "total": "total",
    "vatTotal": "vat_total",
}


def _stringify(value) -> str:
    if isinstance(value, str):
        return value
    return js_number_to_string(value)


def zatca_qr(seller_name=None, vat_number=None, timestamp=None, total=None, vat_total=None) -> str:
    """Build a ZATCA QR payload (base64 TLV) for an invoice.

    Call with keyword arguments, or pass a single dict (snake_case or
    camelCase keys)::

        zatca_qr(seller_name="شركة رؤية", vat_number="310122393500003",
                 timestamp="2026-12-05T02:44:00+03:00",
                 total="115.00", vat_total="15.00")

    Values are stringified as given. Raises ``ValueError`` when a field
    is missing or its UTF-8 encoding exceeds 255 bytes.
    """
    if isinstance(seller_name, dict):
        payload = seller_name
        values = {}
        for key, val in payload.items():
            values[_CAMEL_FIELDS.get(key, key)] = val
        seller_name = values.get("seller_name")
        vat_number = values.get("vat_number")
        timestamp = values.get("timestamp")
        total = values.get("total")
        vat_total = values.get("vat_total")

    raw_values = (seller_name, vat_number, timestamp, total, vat_total)
    buffer = bytearray()
    for tag, value in enumerate(raw_values, start=1):
        if value is None:
            raise ValueError("missing ZATCA field: {}".format(_FIELDS[tag - 1]))
        encoded = _stringify(value).encode("utf-8")
        if len(encoded) > 255:
            raise ValueError(
                "ZATCA field {} exceeds 255 UTF-8 bytes".format(_FIELDS[tag - 1])
            )
        buffer.append(tag)
        buffer.append(len(encoded))
        buffer.extend(encoded)
    return base64.b64encode(bytes(buffer)).decode("ascii")


def parse_zatca_qr(payload: str) -> dict:
    """Parse a ZATCA QR payload back into its five fields.

    Returns ``{"seller_name", "vat_number", "timestamp", "total",
    "vat_total"}`` (all strings). Raises ``ValueError`` for malformed
    base64 or TLV data.
    """
    if not isinstance(payload, str):
        raise ValueError("ZATCA payload must be a base64 string")
    try:
        raw = base64.b64decode(payload.strip(), validate=True)
    except (binascii.Error, ValueError) as exc:
        raise ValueError("invalid base64 ZATCA payload") from exc

    fields = {}
    offset = 0
    while offset < len(raw):
        if offset + 2 > len(raw):
            raise ValueError("truncated ZATCA TLV header")
        tag = raw[offset]
        length = raw[offset + 1]
        start = offset + 2
        end = start + length
        if end > len(raw):
            raise ValueError("truncated ZATCA TLV value")
        if tag < 1 or tag > 5:
            raise ValueError("unexpected ZATCA tag: {}".format(tag))
        if tag in fields:
            raise ValueError("duplicate ZATCA tag: {}".format(tag))
        try:
            fields[tag] = raw[start:end].decode("utf-8")
        except UnicodeDecodeError as exc:
            raise ValueError("ZATCA field is not valid UTF-8") from exc
        offset = end

    if set(fields) != {1, 2, 3, 4, 5}:
        raise ValueError("ZATCA payload must contain tags 1-5")
    return {_FIELDS[tag - 1]: fields[tag] for tag in range(1, 6)}
