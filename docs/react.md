# React

<div dir="rtl">

## التثبيت

```bash
npm install roeia-arab-dev-kit
```

React اعتماد اختياري (peer dependency) — النواة بتشتغل من غيره.

## الـ Hooks

```tsx
import {
  useSaudiPhone,
  useEgyptNationalId,
  useIban,
  useHijriDate,
  useTafqeet,
} from 'roeia-arab-dev-kit/react';

function PhoneField() {
  const [value, setValue] = useState('');
  const phone = useSaudiPhone(value);
  return (
    <div>
      <input value={value} onChange={(e) => setValue(e.target.value)} dir="ltr" />
      {value && !phone.valid && <p>رقم جوال سعودي غير صحيح</p>}
      {phone.valid && <p>الصيغة الدولية: {phone.e164}</p>}
    </div>
  );
}

function NationalIdField() {
  const [value, setValue] = useState('');
  const nid = useEgyptNationalId(value);
  return (
    <div>
      <input value={value} onChange={(e) => setValue(e.target.value)} dir="ltr" />
      {nid.valid && (
        <p>الميلاد: {nid.birthDate} — المحافظة: {nid.governorate}</p>
      )}
    </div>
  );
}

const hijri = useHijriDate('2024-03-11'); // { year: 1445, monthName: 'رمضان', ... }
const words = useTafqeet(1234.5, 'SAR'); // 'فقط ألف ومئتان...'
```

كل Hook بيرجع نتيجة التحقق والبيانات المفككة جاهزة للعرض، وبيتحدث مع كل تغيير في القيمة.

المرجع الكامل في [usage.md](usage.md).

</div>
