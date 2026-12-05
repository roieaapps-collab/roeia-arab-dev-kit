// Roeia Arab Dev Kit — ZATCA (Saudi e-invoicing) QR payload encode/decode.
//
// The payload is a TLV sequence with tags 1..5 (seller name, VAT number,
// timestamp, invoice total, VAT total), each value UTF-8 encoded with a
// single length byte, the whole sequence base64-encoded. UTF-8 and base64
// are implemented by hand so the core runs in browsers without Buffer.

const BASE64_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function utf8Encode(str) {
  const bytes = [];
  for (let i = 0; i < str.length; i++) {
    let codePoint = str.charCodeAt(i);
    if (codePoint >= 0xd800 && codePoint <= 0xdbff && i + 1 < str.length) {
      const next = str.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        codePoint = 0x10000 + ((codePoint - 0xd800) << 10) + (next - 0xdc00);
        i++;
      }
    }
    if (codePoint < 0x80) {
      bytes.push(codePoint);
    } else if (codePoint < 0x800) {
      bytes.push(0xc0 | (codePoint >> 6), 0x80 | (codePoint & 0x3f));
    } else if (codePoint < 0x10000) {
      bytes.push(
        0xe0 | (codePoint >> 12),
        0x80 | ((codePoint >> 6) & 0x3f),
        0x80 | (codePoint & 0x3f),
      );
    } else {
      bytes.push(
        0xf0 | (codePoint >> 18),
        0x80 | ((codePoint >> 12) & 0x3f),
        0x80 | ((codePoint >> 6) & 0x3f),
        0x80 | (codePoint & 0x3f),
      );
    }
  }
  return bytes;
}

function utf8Decode(bytes) {
  let result = '';
  let i = 0;
  while (i < bytes.length) {
    const first = bytes[i];
    let codePoint;
    let extra;
    if (first < 0x80) {
      codePoint = first;
      extra = 0;
    } else if ((first & 0xe0) === 0xc0) {
      codePoint = first & 0x1f;
      extra = 1;
    } else if ((first & 0xf0) === 0xe0) {
      codePoint = first & 0x0f;
      extra = 2;
    } else if ((first & 0xf8) === 0xf0) {
      codePoint = first & 0x07;
      extra = 3;
    } else {
      throw new Error('parseZatcaQR: invalid UTF-8 in payload');
    }
    if (i + extra >= bytes.length) throw new Error('parseZatcaQR: truncated UTF-8 in payload');
    for (let j = 1; j <= extra; j++) {
      const cont = bytes[i + j];
      if ((cont & 0xc0) !== 0x80) throw new Error('parseZatcaQR: invalid UTF-8 in payload');
      codePoint = (codePoint << 6) | (cont & 0x3f);
    }
    i += extra + 1;
    if (codePoint <= 0xffff) {
      result += String.fromCharCode(codePoint);
    } else {
      const adjusted = codePoint - 0x10000;
      result += String.fromCharCode(0xd800 + (adjusted >> 10), 0xdc00 + (adjusted & 0x3ff));
    }
  }
  return result;
}

function base64Encode(bytes) {
  let result = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i];
    const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0;
    result += BASE64_ALPHABET[b0 >> 2];
    result += BASE64_ALPHABET[((b0 & 0x03) << 4) | (b1 >> 4)];
    result += i + 1 < bytes.length ? BASE64_ALPHABET[((b1 & 0x0f) << 2) | (b2 >> 6)] : '=';
    result += i + 2 < bytes.length ? BASE64_ALPHABET[b2 & 0x3f] : '=';
  }
  return result;
}

function base64Decode(text) {
  const cleaned = String(text ?? '').replace(/\s/g, '');
  if (cleaned.length === 0 || cleaned.length % 4 !== 0) {
    throw new Error('parseZatcaQR: invalid base64 payload');
  }
  const bytes = [];
  for (let i = 0; i < cleaned.length; i += 4) {
    const chunk = cleaned.slice(i, i + 4);
    const values = [];
    let padding = 0;
    for (const ch of chunk) {
      if (ch === '=') {
        padding++;
        values.push(0);
      } else {
        const index = BASE64_ALPHABET.indexOf(ch);
        if (index === -1 || padding > 0) throw new Error('parseZatcaQR: invalid base64 payload');
        values.push(index);
      }
    }
    if (padding > 2) throw new Error('parseZatcaQR: invalid base64 payload');
    if (padding > 0 && i + 4 !== cleaned.length) {
      throw new Error('parseZatcaQR: invalid base64 payload');
    }
    bytes.push((values[0] << 2) | (values[1] >> 4));
    if (padding < 2) bytes.push(((values[1] & 0x0f) << 4) | (values[2] >> 2));
    if (padding < 1) bytes.push(((values[2] & 0x03) << 6) | values[3]);
  }
  return bytes;
}

const FIELD_TAGS = [
  [1, 'sellerName'],
  [2, 'vatNumber'],
  [3, 'timestamp'],
  [4, 'total'],
  [5, 'vatTotal'],
];

/**
 * Build a ZATCA QR payload (base64 TLV) for a simplified tax invoice.
 * Values are stringified exactly as given.
 */
export function zatcaQR(input) {
  const { sellerName, vatNumber, timestamp, total, vatTotal } = input ?? {};
  const values = { sellerName, vatNumber, timestamp, total, vatTotal };
  const bytes = [];
  for (const [tag, field] of FIELD_TAGS) {
    const value = values[field];
    if (value === null || value === undefined) {
      throw new TypeError('zatcaQR: missing field "' + field + '"');
    }
    const valueBytes = utf8Encode(String(value));
    if (valueBytes.length > 255) {
      throw new RangeError('zatcaQR: field "' + field + '" exceeds 255 UTF-8 bytes');
    }
    bytes.push(tag, valueBytes.length, ...valueBytes);
  }
  return base64Encode(bytes);
}

/**
 * Parse a ZATCA QR payload back into its fields (all strings).
 * Throws on malformed base64, truncated TLV data or missing tags.
 */
export function parseZatcaQR(base64) {
  const bytes = base64Decode(base64);
  const fields = {};
  let offset = 0;
  while (offset < bytes.length) {
    if (offset + 1 >= bytes.length) throw new Error('parseZatcaQR: truncated TLV header');
    const tag = bytes[offset];
    const length = bytes[offset + 1];
    const start = offset + 2;
    const end = start + length;
    if (end > bytes.length) throw new Error('parseZatcaQR: truncated TLV value');
    const entry = FIELD_TAGS.find(([t]) => t === tag);
    if (!entry) throw new Error('parseZatcaQR: unknown tag ' + tag);
    if (fields[entry[1]] !== undefined) throw new Error('parseZatcaQR: duplicate tag ' + tag);
    fields[entry[1]] = utf8Decode(bytes.slice(start, end));
    offset = end;
  }
  for (const [, field] of FIELD_TAGS) {
    if (fields[field] === undefined) throw new Error('parseZatcaQR: missing tag for "' + field + '"');
  }
  return {
    sellerName: fields.sellerName,
    vatNumber: fields.vatNumber,
    timestamp: fields.timestamp,
    total: fields.total,
    vatTotal: fields.vatTotal,
  };
}
