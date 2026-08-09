import { useState } from 'react';
import { Building2, Bell, ShieldCheck, Save } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Field, Input, Textarea } from '../../components/ui/Field';
import Button from '../../components/ui/Button';
import { useToast } from '../../context/ToastContext';

export default function Settings() {
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [office, setOffice] = useState({
    name: 'ميزان لخدمات المحاسبة',
    email: 'info@mizan-office.com',
    phone: '0223456789',
    address: '١٢ شارع التحرير، الدقي، الجيزة',
  });
  const [notifications, setNotifications] = useState({
    newInvoice: true,
    overdue: true,
    weeklyReport: false,
  });

  function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      showToast('تم حفظ الإعدادات بنجاح');
    }, 600);
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-xl font-bold text-ink-900">الإعدادات</h2>
        <p className="text-sm text-ink-500 mt-0.5">إدارة بيانات المكتب والتفضيلات العامة</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <Card className="p-6">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-9 h-9 rounded-lg bg-brand-100 text-brand-700 flex items-center justify-center">
              <Building2 size={17} />
            </div>
            <h3 className="font-bold text-ink-900">بيانات المكتب</h3>
          </div>
          <div className="space-y-4">
            <Field label="اسم المكتب">
              <Input value={office.name} onChange={(e) => setOffice((o) => ({ ...o, name: e.target.value }))} />
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="البريد الإلكتروني">
                <Input type="email" value={office.email} onChange={(e) => setOffice((o) => ({ ...o, email: e.target.value }))} />
              </Field>
              <Field label="رقم الهاتف">
                <Input value={office.phone} onChange={(e) => setOffice((o) => ({ ...o, phone: e.target.value }))} />
              </Field>
            </div>
            <Field label="العنوان">
              <Textarea value={office.address} onChange={(e) => setOffice((o) => ({ ...o, address: e.target.value }))} />
            </Field>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-9 h-9 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center">
              <Bell size={17} />
            </div>
            <h3 className="font-bold text-ink-900">التنبيهات</h3>
          </div>
          <div className="space-y-3.5">
            {[
              { key: 'newInvoice', label: 'إشعار عند إنشاء فاتورة جديدة' },
              { key: 'overdue', label: 'تنبيه عند تأخر سداد فاتورة' },
              { key: 'weeklyReport', label: 'ملخص أسبوعي بالبريد الإلكتروني' },
            ].map((item) => (
              <label key={item.key} className="flex items-center justify-between cursor-pointer">
                <span className="text-sm text-ink-700">{item.label}</span>
                <button
                  type="button"
                  onClick={() => setNotifications((n) => ({ ...n, [item.key]: !n[item.key] }))}
                  className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${
                    notifications[item.key] ? 'bg-brand-600' : 'bg-ink-200'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      notifications[item.key] ? 'translate-x-[-22px]' : 'translate-x-[-2px]'
                    } right-0`}
                  />
                </button>
              </label>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
              <ShieldCheck size={17} />
            </div>
            <h3 className="font-bold text-ink-900">الأمان</h3>
          </div>
          <p className="text-sm text-ink-500 mb-4">هذه نسخة تجريبية — إعدادات الأمان وكلمة المرور ستكون متاحة بعد ربط النظام بالخادم.</p>
          <Button type="button" variant="secondary" disabled>تغيير كلمة المرور</Button>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" icon={Save} loading={saving}>حفظ التغييرات</Button>
        </div>
      </form>
    </div>
  );
}
