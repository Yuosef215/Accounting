import { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { Field, Input } from '../ui/Field';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { calcInvoiceTotal, calcRemaining, formatEGP } from '../../utils/calculations';

export default function RecordPaymentModal({ open, onClose, invoice }) {
  const { recordPayment } = useApp();
  const { showToast } = useToast();
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setAmount('');
      setError('');
    }
  }, [open]);

  if (!invoice) return null;
  const total = calcInvoiceTotal(invoice.items);
  const remaining = calcRemaining(total, invoice.paid);

  function handleSubmit(e) {
    e.preventDefault();
    const val = Number(amount);
    if (!val || val <= 0) {
      setError('أدخل مبلغًا صحيحًا');
      return;
    }
    if (val > remaining) {
      setError(`المبلغ المدفوع لا يمكن أن يتجاوز المتبقي (${formatEGP(remaining)} ج.م)`);
      return;
    }
    setSaving(true);
    setTimeout(() => {
      recordPayment(invoice.id, val);
      showToast('تم تسجيل الدفعة بنجاح');
      setSaving(false);
      onClose();
    }, 500);
  }

  return (
    <Modal open={open} onClose={onClose} title="تسجيل دفعة" description={`الفاتورة ${invoice.number}`} size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex justify-between text-sm bg-ink-50 rounded-lg px-4 py-3">
          <span className="text-ink-500">المتبقي حاليًا</span>
          <span className="tnum font-bold text-ink-800">{formatEGP(remaining)} ج.م</span>
        </div>
        <Field label="المبلغ المدفوع" required error={error}>
          <Input type="number" min="0" max={remaining} value={amount} onChange={(e) => { setAmount(e.target.value); setError(''); }} placeholder="0" autoFocus />
        </Field>
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>إلغاء</Button>
          <Button type="submit" loading={saving}>تسجيل الدفعة</Button>
        </div>
      </form>
    </Modal>
  );
}
