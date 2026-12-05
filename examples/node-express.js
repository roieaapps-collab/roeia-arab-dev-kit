// Roeia Arab Dev Kit — Express validation middleware example.
//
// Express is NOT a dependency of the kit; this file only shows the shape
// of a real integration. To run it:
//
//   npm install express roeia-arab-dev-kit
//   node examples/node-express.js
//
// (When working inside this monorepo before publishing, point the import
// at the local source instead: "../../packages/js/src/index.js".)
import express from 'express';
import {
  isSaudiPhone,
  validateArabPhone,
  isSaudiIBAN,
  isSaudiVAT,
  parseEgyptNationalID,
  formatPhone,
  tafqeet,
  zatcaQR,
} from 'roeia-arab-dev-kit';

const app = express();
app.use(express.json());

/**
 * Build a validation middleware from a map of field name → rule.
 * A rule is a function (value) => true | "error message".
 * On failure the request stops with 422 and a per-field error map;
 * on success the parsed values are attached as req.validated.
 */
function validate(rules) {
  return (req, res, next) => {
    const errors = {};
    const validated = {};
    for (const [field, rule] of Object.entries(rules)) {
      const value = req.body?.[field];
      const result = rule(value);
      if (result === true) {
        validated[field] = value;
      } else {
        errors[field] = typeof result === 'string' ? result : 'قيمة غير صحيحة';
      }
    }
    if (Object.keys(errors).length > 0) {
      return res.status(422).json({ ok: false, errors });
    }
    req.validated = validated;
    return next();
  };
}

// --- Reusable rules -------------------------------------------------------

const saudiPhoneRule = (value) =>
  isSaudiPhone(value ?? '') || 'رقم الجوال السعودي غير صحيح';

const arabPhoneRule = (value) =>
  validateArabPhone(value ?? '').valid || 'رقم الجوال غير صحيح';

const saudiIbanRule = (value) =>
  isSaudiIBAN(value ?? '') || 'رقم الآيبان السعودي غير صحيح';

const saudiVatRule = (value) =>
  isSaudiVAT(value ?? '') || 'الرقم الضريبي غير صحيح (١٥ رقماً يبدأ وينتهي بـ ٣)';

const egyptNationalIdRule = (value) =>
  parseEgyptNationalID(value ?? '').valid || 'الرقم القومي المصري غير صحيح';

// --- Routes ---------------------------------------------------------------

// POST /register  { "phone": "0512345678", "nationalId": "29005150112315" }
app.post(
  '/register',
  validate({ phone: saudiPhoneRule, nationalId: egyptNationalIdRule }),
  (req, res) => {
    const { phone, nationalId } = req.validated;
    const parsedId = parseEgyptNationalID(nationalId);
    res.status(201).json({
      ok: true,
      phone: formatPhone(phone, 'intl'),
      e164: validateArabPhone(phone).e164,
      birthDate: parsedId.birthDate,
      governorate: parsedId.governorate,
    });
  },
);

// POST /checkout  { "phone": "+201012345678", "iban": "SA03...", "vatNumber": "3101..." }
app.post(
  '/checkout',
  validate({ phone: arabPhoneRule, iban: saudiIbanRule, vatNumber: saudiVatRule }),
  (req, res) => {
    const { phone, vatNumber } = req.validated;
    const total = 115.0;
    const vatTotal = 15.0;
    res.json({
      ok: true,
      phoneCountry: validateArabPhone(phone).country,
      // Amount in words for the printed invoice.
      amountInWords: tafqeet(total, 'SAR'),
      // ZATCA QR payload (base64 TLV) to render as a QR code on the invoice.
      zatcaQr: zatcaQR({
        sellerName: 'شركة رؤية',
        vatNumber,
        timestamp: new Date().toISOString(),
        total: total.toFixed(2),
        vatTotal: vatTotal.toFixed(2),
      }),
    });
  },
);

app.get('/health', (req, res) => res.json({ ok: true }));

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`roeia-arab-dev-kit express example listening on http://localhost:${port}`);
});
