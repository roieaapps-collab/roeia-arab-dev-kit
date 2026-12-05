/// ZATCA (Saudi e-invoicing) QR code payloads: TLV + base64.
///
/// The Phase-1 QR payload is five TLV fields — seller name, VAT number,
/// timestamp, invoice total, VAT total — each encoded as one tag byte,
/// one length byte (UTF-8 byte length), and the value bytes, then
/// base64.
library;

import 'dart:convert';
import 'dart:typed_data';

/// The five fields of a ZATCA QR payload, as strings.
class ZatcaQrData {
  const ZatcaQrData({
    required this.sellerName,
    required this.vatNumber,
    required this.timestamp,
    required this.total,
    required this.vatTotal,
  });

  final String sellerName;
  final String vatNumber;

  /// ISO-8601 timestamp, e.g. `2026-12-05T02:44:00+03:00`.
  final String timestamp;

  /// Invoice total including VAT, e.g. `115.00`.
  final String total;

  /// VAT total, e.g. `15.00`.
  final String vatTotal;

  @override
  bool operator ==(Object other) =>
      other is ZatcaQrData &&
      other.sellerName == sellerName &&
      other.vatNumber == vatNumber &&
      other.timestamp == timestamp &&
      other.total == total &&
      other.vatTotal == vatTotal;

  @override
  int get hashCode =>
      Object.hash(sellerName, vatNumber, timestamp, total, vatTotal);

  @override
  String toString() =>
      'ZatcaQrData(sellerName: $sellerName, vatNumber: $vatNumber, '
      'timestamp: $timestamp, total: $total, vatTotal: $vatTotal)';
}

/// Builds a ZATCA QR payload (base64 TLV) for an invoice.
///
/// Throws [ArgumentError] when a field's UTF-8 encoding exceeds
/// 255 bytes.
String zatcaQr({
  required String sellerName,
  required String vatNumber,
  required String timestamp,
  required String total,
  required String vatTotal,
}) {
  final values = [sellerName, vatNumber, timestamp, total, vatTotal];
  final buffer = BytesBuilder();
  for (var i = 0; i < values.length; i++) {
    final encoded = utf8.encode(values[i]);
    if (encoded.length > 255) {
      throw ArgumentError('ZATCA field ${i + 1} exceeds 255 UTF-8 bytes');
    }
    buffer.addByte(i + 1);
    buffer.addByte(encoded.length);
    buffer.add(encoded);
  }
  return base64Encode(buffer.toBytes());
}

/// Parses a ZATCA QR payload back into its five fields.
///
/// Throws [FormatException] for malformed base64 or TLV data.
ZatcaQrData parseZatcaQr(String payload) {
  final Uint8List raw;
  try {
    raw = base64Decode(payload.trim());
  } on FormatException {
    throw const FormatException('invalid base64 ZATCA payload');
  }

  final fields = <int, String>{};
  var offset = 0;
  while (offset < raw.length) {
    if (offset + 2 > raw.length) {
      throw const FormatException('truncated ZATCA TLV header');
    }
    final tag = raw[offset];
    final length = raw[offset + 1];
    final start = offset + 2;
    final end = start + length;
    if (end > raw.length) {
      throw const FormatException('truncated ZATCA TLV value');
    }
    if (tag < 1 || tag > 5) {
      throw FormatException('unexpected ZATCA tag: $tag');
    }
    if (fields.containsKey(tag)) {
      throw FormatException('duplicate ZATCA tag: $tag');
    }
    try {
      fields[tag] = utf8.decode(raw.sublist(start, end));
    } on FormatException {
      throw const FormatException('ZATCA field is not valid UTF-8');
    }
    offset = end;
  }
  if (fields.length != 5) {
    throw const FormatException('ZATCA payload must contain tags 1-5');
  }
  return ZatcaQrData(
    sellerName: fields[1]!,
    vatNumber: fields[2]!,
    timestamp: fields[3]!,
    total: fields[4]!,
    vatTotal: fields[5]!,
  );
}
