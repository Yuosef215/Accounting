import { useEffect, useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { Field, Input, Select, Textarea } from '../ui/Field';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';

const EMPTY = {
  employeeId: '',
  clientId: '',
  description: '',
  startDate: '',
  endDate: '',
  price: '',
  notes: '',
  status: 'pending',
};

export default function JobFormModal({ open, onClose, job = null, lockedEmployeeId = null }) {
  const { addJob, updateJob, employees, clients } = useApp();
  const { showToast } = useToast();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const isEdit = Boolean(job);

  useEffect(() => {
    if (open) {
      setForm(
        job
          ? { ...EMPTY, ...job }
          : { ...EMPTY, employeeId: lockedEmployeeId || '' }
      );
      setErrors({});
    }
  }, [open, job, lockedEmployeeId]);

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  }

  function validate() {
    const errs = {};
    if (!form.employeeId) errs.employeeId = 'اختر الموظف';
    if (!form.clientId) errs.clientId = 'اختر العميل';
    if (!form.description.trim()) errs.description = 'وصف العمل مطلوب';
    if (!form.startDate) errs.startDate = 'تاريخ البدء مطلوب';
    if (!form.endDate) errs.endDate = 'تاريخ الانتهاء مطلوب';
    if (form.startDate && form.endDate && form.endDate < form.startDate)
      errs.endDate = 'تاريخ الانتهاء يجب أن يكون بعد تاريخ البدء';
    if (!form.price || Number(form.price) <= 0) errs.price = 'أدخل سعرًا صحيحًا';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    setTimeout(() => {
      const payload = { ...form, price: Number(form.price) };
      if (isEdit) {
        updateJob(job.id, payload);
        showToast('تم تحديث العمل بنجاح');
      } else {
        addJob(payload);
        showToast('تمت إضافة العمل بنجاح');
      }
      setSaving(false);
      onClose();
    }, 500);
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'تعديل العمل' : 'إضافة عمل جديد'}
      description={isEdit ? undefined : 'سجّل عملًا تم تنفيذه لدى أحد العملاء'}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="الموظف" required error={errors.employeeId}>
            <Select
              value={form.employeeId}
              onChange={(e) => set('employeeId', e.target.value)}
              disabled={Boolean(lockedEmployeeId)}
            >
              <option value="">اختر الموظف</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="العميل" required error={errors.clientId}>
            <Select value={form.clientId} onChange={(e) => set('clientId', e.target.value)}>
              <option value="">اختر العميل</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field label="وصف العمل" required error={errors.description}>
          <Input
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            placeholder="مثال: مراجعة حسابات الربع الرابع"
          />
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="تاريخ البدء" required error={errors.startDate}>
            <Input type="date" value={form.startDate} onChange={(e) => set('startDate', e.target.value)} />
          </Field>
          <Field label="تاريخ الانتهاء" required error={errors.endDate}>
            <Input type="date" value={form.endDate} onChange={(e) => set('endDate', e.target.value)} />
          </Field>
          <Field label="السعر (ج.م)" required error={errors.price}>
            <Input type="number" min="0" value={form.price} onChange={(e) => set('price', e.target.value)} placeholder="0" />
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="الحالة">
            <Select value={form.status} onChange={(e) => set('status', e.target.value)}>
              <option value="pending">قيد الانتظار</option>
              <option value="in_progress">جارٍ التنفيذ</option>
              <option value="completed">مكتمل</option>
              <option value="cancelled">ملغي</option>
            </Select>
          </Field>
        </div>

        <Field label="ملاحظات">
          <Textarea value={form.notes} onChange={(e) => set('notes', e.target.value)} placeholder="أي تفاصيل إضافية..." />
        </Field>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
            إلغاء
          </Button>
          <Button type="submit" loading={saving}>
            {isEdit ? 'حفظ التعديلات' : 'إضافة العمل'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
