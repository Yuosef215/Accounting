import { useEffect, useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { Field, Input, Select } from '../ui/Field';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';

const EMPTY = { name: '', email: '', phone: '', jobTitle: '', password: '', status: 'active' };

export default function EmployeeFormModal({ open, onClose, employee = null }) {
  const { addEmployee, updateEmployee } = useApp();
  const { showToast } = useToast();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const isEdit = Boolean(employee);

  useEffect(() => {
    if (open) {
      setForm(employee ? { ...EMPTY, ...employee, password: '' } : EMPTY);
      setErrors({});
    }
  }, [open, employee]);

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  }

  function validate() {
    const errs = {};
    if (!form.name.trim()) errs.name = 'الاسم مطلوب';
    if (!form.email.trim()) errs.email = 'البريد الإلكتروني مطلوب';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'صيغة البريد الإلكتروني غير صحيحة';
    if (!form.phone.trim()) errs.phone = 'رقم الهاتف مطلوب';
    if (!form.jobTitle.trim()) errs.jobTitle = 'المسمى الوظيفي مطلوب';
    if (!isEdit && !form.password.trim()) errs.password = 'كلمة المرور مطلوبة';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    setTimeout(() => {
      const { password, ...rest } = form;
      if (isEdit) {
        updateEmployee(employee.id, rest);
        showToast('تم تحديث بيانات الموظف بنجاح');
      } else {
        addEmployee(rest);
        showToast('تمت إضافة الموظف بنجاح');
      }
      setSaving(false);
      onClose();
    }, 500);
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'تعديل بيانات الموظف' : 'إضافة موظف جديد'}
      description={isEdit ? undefined : 'أدخل بيانات الموظف الجديد لإضافته إلى الفريق'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="الاسم الكامل" required error={errors.name}>
          <Input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="مثال: أحمد محمد" />
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="البريد الإلكتروني" required error={errors.email}>
            <Input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="name@office.com" />
          </Field>
          <Field label="رقم الهاتف" required error={errors.phone}>
            <Input value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="01xxxxxxxxx" />
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="المسمى الوظيفي" required error={errors.jobTitle}>
            <Input value={form.jobTitle} onChange={(e) => set('jobTitle', e.target.value)} placeholder="محاسب أول" />
          </Field>
          <Field label="الحالة">
            <Select value={form.status} onChange={(e) => set('status', e.target.value)}>
              <option value="active">نشط</option>
              <option value="inactive">غير نشط</option>
            </Select>
          </Field>
        </div>

        {!isEdit && (
          <Field label="كلمة المرور" required error={errors.password} hint="ستُستخدم لتسجيل الدخول (تجريبي)">
            <Input type="password" value={form.password} onChange={(e) => set('password', e.target.value)} placeholder="••••••••" />
          </Field>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
            إلغاء
          </Button>
          <Button type="submit" loading={saving}>
            {isEdit ? 'حفظ التعديلات' : 'إضافة الموظف'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
