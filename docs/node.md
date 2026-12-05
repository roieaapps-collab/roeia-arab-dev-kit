# Node.js / TypeScript

<div dir="rtl">

## التثبيت

```bash
npm install roeia-arab-dev-kit
```

الحزمة بتدعم ESM وCommonJS، ومعاها أنواع TypeScript كاملة. بتشتغل في Node 18+ والمتصفح وDeno وBun (النواة من غير أي واجهات خاصة بـ Node).

## أمثلة سريعة

```ts
import {
  isSaudiPhone,
  validateArabPhone,
  parseEgyptNationalID,
  formatCurrency,
  gregorianToHijri,
  tafqeet,
  zatcaQR,
} from 'roeia-arab-dev-kit';

isSaudiPhone('٠٥١٢٣٤٥٦٧٨'); // true — الأرقام العربية مقبولة

validateArabPhone('+201012345678');
// { valid: true, country: 'EG', e164: '+201012345678', local: '01012345678' }

parseEgyptNationalID('29005150112315');
// { valid: true, birthDate: '1990-05-15', gender: 'male', governorate: 'القاهرة', governorateCode: '01' }

formatCurrency(1234.5, 'SAR', { digits: 'arabic' }); // '١٬٢٣٤٫٥٠ ر.س'

gregorianToHijri('2024-03-11');
// { year: 1445, month: 9, day: 1, monthName: 'رمضان', formatted: '1 رمضان 1445 هـ' }

tafqeet(1234.5, 'SAR');
// 'فقط ألف ومئتان وأربعة وثلاثون ريالاً سعودياً وخمسون هللة لا غير'

zatcaQR({
  sellerName: 'شركة رؤية',
  vatNumber: '310122393500003',
  timestamp: '2026-12-05T02:44:00+03:00',
  total: '115.00',
  vatTotal: '15.00',
}); // Base64 جاهز يتحول لصورة QR
```

## CommonJS

```js
const { isSaudiPhone } = require('roeia-arab-dev-kit');
```

## Express

شوف مثال جاهز في [`examples/node-express.js`](../examples/node-express.js): وسيط تحقق (middleware) بيرفض الطلبات بأرقام جوال أو آيبان غير صالحة قبل ما توصل للمنطق بتاعك.

## React وVue

- React: `roeia-arab-dev-kit/react` — شوف [docs/react.md](react.md)
- Vue: `roeia-arab-dev-kit/vue` — شوف [docs/vue.md](vue.md)

المرجع الكامل لكل الدوال في [usage.md](usage.md).

</div>
