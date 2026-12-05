/// Flutter form validation with Roeia Arab Dev Kit.
///
/// The kit core is pure Dart, so the same validators work in Flutter
/// forms, Dart CLI tools, and server-side Dart. Add the dependency:
///
/// ```yaml
/// dependencies:
///   roeia_arab_dev_kit: ^1.0.0
/// ```
///
/// This snippet shows TextFormField validators for a Saudi phone, an
/// Egyptian national ID, and an IBAN, plus a live tafqeet preview.
library;

import 'package:flutter/material.dart';
import 'package:roeia_arab_dev_kit/roeia_arab_dev_kit.dart';

class CheckoutForm extends StatefulWidget {
  const CheckoutForm({super.key});

  @override
  State<CheckoutForm> createState() => _CheckoutFormState();
}

class _CheckoutFormState extends State<CheckoutForm> {
  final _formKey = GlobalKey<FormState>();
  final _amountController = TextEditingController(text: '1234.5');
  String _amountInWords = tafqeet(1234.5);

  String? _validateSaudiPhone(String? value) {
    if (value == null || value.trim().isEmpty) return 'رقم الجوال مطلوب';
    if (!isSaudiPhone(value)) return 'أدخل رقم جوال سعودي صحيح (05xxxxxxxx)';
    return null;
  }

  String? _validateEgyptianId(String? value) {
    if (value == null || value.trim().isEmpty) return 'الرقم القومي مطلوب';
    final result = parseEgyptNationalId(value);
    if (!result.valid) return 'الرقم القومي غير صحيح';
    return null;
  }

  String? _validateIban(String? value) {
    if (value == null || value.trim().isEmpty) return 'رقم الآيبان مطلوب';
    if (!validateIban(value).valid) return 'رقم آيبان غير صحيح';
    return null;
  }

  void _refreshWords(String raw) {
    final amount = double.tryParse(raw.replaceAll(',', ''));
    setState(() {
      _amountInWords = (amount == null || amount < 0)
          ? 'أدخل مبلغاً صحيحاً'
          : tafqeet(amount);
    });
  }

  @override
  Widget build(BuildContext context) {
    return Directionality(
      textDirection: TextDirection.rtl,
      child: Form(
        key: _formKey,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            TextFormField(
              decoration: const InputDecoration(labelText: 'رقم الجوال'),
              keyboardType: TextInputType.phone,
              validator: _validateSaudiPhone,
            ),
            TextFormField(
              decoration: const InputDecoration(labelText: 'الرقم القومي'),
              keyboardType: TextInputType.number,
              validator: _validateEgyptianId,
            ),
            TextFormField(
              decoration: const InputDecoration(labelText: 'الآيبان'),
              textDirection: TextDirection.ltr,
              validator: _validateIban,
            ),
            TextFormField(
              controller: _amountController,
              decoration: const InputDecoration(labelText: 'المبلغ (ر.س)'),
              keyboardType: const TextInputType.numberWithOptions(decimal: true),
              onChanged: _refreshWords,
            ),
            const SizedBox(height: 12),
            Text(_amountInWords),
            const SizedBox(height: 16),
            ElevatedButton(
              onPressed: () {
                if (_formKey.currentState!.validate()) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('تم التحقق بنجاح')),
                  );
                }
              },
              child: const Text('إرسال'),
            ),
          ],
        ),
      ),
    );
  }
}
