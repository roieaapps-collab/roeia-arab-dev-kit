# Vue

<div dir="rtl">

## التثبيت

```bash
npm install roeia-arab-dev-kit
```

Vue اعتماد اختياري (peer dependency) — النواة بتشتغل من غيره.

## الـ Composables

```vue
<script setup>
import { ref } from 'vue';
import {
  useSaudiPhone,
  useEgyptNationalId,
  useIban,
  useHijriDate,
  useTafqeet,
} from 'roeia-arab-dev-kit/vue';

const phone = ref('');
const saudiPhone = useSaudiPhone(phone);

const nid = ref('');
const nationalId = useEgyptNationalId(nid);

const hijri = useHijriDate('2024-03-11');
const words = useTafqeet(1234.5, 'SAR');
</script>

<template>
  <div>
    <input v-model="phone" dir="ltr" />
    <p v-if="phone && !saudiPhone.valid">رقم جوال سعودي غير صحيح</p>
    <p v-if="saudiPhone.valid">الصيغة الدولية: {{ saudiPhone.e164 }}</p>

    <input v-model="nid" dir="ltr" />
    <p v-if="nationalId.valid">
      الميلاد: {{ nationalId.birthDate }} — المحافظة: {{ nationalId.governorate }}
    </p>

    <p>{{ hijri.formatted }}</p>
    <p>{{ words }}</p>
  </div>
</template>
```

كل Composable بيقبل قيمة ثابتة أو `ref`، وبيرجع نتيجة تفاعلية بتتحدث مع التغيير.

المرجع الكامل في [usage.md](usage.md).

</div>
