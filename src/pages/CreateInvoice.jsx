import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Trash2, ArrowRight, ReceiptText } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Card } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Field, Input, Select } from '../components/ui/Field';
import { calcItemTotal, calcInvoiceTotal, calcRemaining, clampPaidAmount, formatEGP } from '../utils/calculations';
import { emptyInvoiceItem } from '../utils/invoice';

let itemSeq = 0;

export default function CreateInvoice() {
  const { employees, clients, jobs, createInvoice, updateJob, getEmployeeById } = useApp();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const isEmployee = user.role === 'employee';
  const basePath = isEmployee ? '/employee/invoices' : '/admin/invoices';
  const lockedEmployeeId = isEmployee ? user.id : null;

  const jobId = searchParams.get('jobId');
  const sourceJob = jobId ? jobs.find((j) => j.id === jobId) : null;

  const [employeeId, setEmployeeId] = useState(lockedEmployeeId || sourceJob?.employeeId || '');
  const [clientId, setClientId] = useState(sourceJob?.clientId || '');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState('');
  const [items, setItems] = useState(() =>
    sourceJob
      ? [{ id: `itm-${++itemSeq}`, description: sourceJob.description, quantity: 1, price: sourceJob.price }]
      : [emptyInvoiceItem(`itm-${++itemSeq}`)]
  );
  const [paid, setPaid] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (sourceJob) {
      showToast(`تم تجهيز الفاتورة من العمل "${sourceJob.description}"`, 'info');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const total = calcInvoiceTotal(items);
  const paidNum = clampPaidAmount(paid, total);
  const remaining = calcRemaining(total, paidNum);

  function updateItem(id, field, value) {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, [field]: value } : it)));
  }

  function addItem() {
    setItems((prev) => [...prev, emptyInvoiceItem(`itm-${++itemSeq}`)]);
  }

  function removeItem(id) {
    setItems((prev) => (prev.length > 1 ? prev.filter((it) => it.id !== id) : prev));
  }

  function validate() {
    const errs = {};
    if (!employeeId) errs.employeeId = 'اختر الموظف';
    if (!clientId) errs.clientId = 'اختر العميل';
    if (!date) errs.date = 'تاريخ الفاتورة مطلوب';
    const hasValidItem = items.some((it) => it.description.trim() && Number(it.quantity) > 0 && Number(it.price) >= 0);
    if (!hasValidItem) errs.items = 'أضف بندًا واحدًا على الأقل ببيانات صحيحة';
    if (Number(paid) > total) errs.paid = 'المبلغ المدفوع لا يمكن أن يتجاوز إجمالي الفاتورة';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    setTimeout(() => {
      const validItems = items.filter((it) => it.description.trim());
      const invoice = createInvoice({
        employeeId,
        clientId,
        date,
        dueDate: dueDate || undefined,
        items: validItems,
        paid: paidNum,
        status: 'issued',
      });
      if (sourceJob) {
        updateJob(sourceJob.id, { invoiceId: invoice.id });
      }
      showToast('تم إنشاء الفاتورة بنجاح');
      setSaving(false);
      navigate(`${basePath}/${invoice.id}`);
    }, 600);
  }

  return (
    <div className="space-y-5 max-w-4xl">
      <button onClick={() => navigate(basePath)} className="flex items-center gap-1.5 text-sm font-bold text-ink-500 hover:text-brand-700">
        <ArrowRight size={15} /> العودة للفواتير
      </button>

      {sourceJob && (
        <div className="rounded-xl bg-brand-50 ring-1 ring-brand-100 px-4 py-3 text-sm text-brand-800">
          تم تجهيز بنود الفاتورة تلقائيًا من العمل <span className="font-bold">{sourceJob.id}</span> — يمكنك تعديلها قبل الإنشاء.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <Card className="p-6">
          <h3 className="font-bold text-ink-900 mb-4">بيانات الفاتورة</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="الموظف" required error={errors.employeeId}>
              {lockedEmployeeId ? (
                <Input value={getEmployeeById(lockedEmployeeId)?.name || user.name} disabled />
              ) : (
                <Select value={employeeId} onChange={(e) => setEmployeeId(e.target.value)}>
                  <option value="">اختر الموظف</option>
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>{e.name}</option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="العميل" required error={errors.clientId}>
              <Select value={clientId} onChange={(e) => setClientId(e.target.value)}>
                <option value="">اختر العميل</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
            </Field>
            <Field label="تاريخ الفاتورة" required error={errors.date}>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </Field>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
            <Field label="تاريخ الاستحقاق" hint="اختياري">
              <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </Field>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-ink-900">بنود الفاتورة</h3>
            <Button type="button" size="sm" variant="secondary" icon={Plus} onClick={addItem}>
              إضافة بند
            </Button>
          </div>

          {errors.items && <p className="text-xs text-rose-600 font-medium mb-3">{errors.items}</p>}

          <div className="hidden sm:grid grid-cols-[1fr_100px_120px_120px_40px] gap-3 text-xs font-bold text-ink-400 px-1 mb-2">
            <span>الوصف</span>
            <span>الكمية</span>
            <span>السعر</span>
            <span>الإجمالي</span>
            <span></span>
          </div>

          <div className="space-y-2.5">
            {items.map((item) => (
              <div key={item.id} className="grid grid-cols-2 sm:grid-cols-[1fr_100px_120px_120px_40px] gap-2.5 items-center">
                <Input
                  value={item.description}
                  onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                  placeholder="وصف الخدمة"
                  className="col-span-2 sm:col-span-1"
                />
                <Input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(e) => updateItem(item.id, 'quantity', e.target.value)}
                />
                <Input
                  type="number"
                  min="0"
                  value={item.price}
                  onChange={(e) => updateItem(item.id, 'price', e.target.value)}
                />
                <div className="tnum text-sm font-bold text-ink-700 px-1">{formatEGP(calcItemTotal(item))}</div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  disabled={items.length === 1}
                  className="p-2 rounded-lg text-ink-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30 disabled:hover:bg-transparent justify-self-end"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
            <div className="w-full sm:w-64">
              <Field label="المبلغ المدفوع" error={errors.paid} hint="اتركه فارغًا إذا لم يتم الدفع بعد">
                <Input type="number" min="0" max={total} value={paid} onChange={(e) => setPaid(e.target.value)} placeholder="0" />
              </Field>
            </div>
            <div className="w-full sm:w-64 space-y-2 text-sm">
              <div className="flex justify-between text-ink-500">
                <span>الإجمالي الفرعي</span>
                <span className="tnum font-medium text-ink-700">{formatEGP(total)} ج.م</span>
              </div>
              <div className="flex justify-between text-ink-500">
                <span>المدفوع</span>
                <span className="tnum font-medium text-teal-700">{formatEGP(paidNum)} ج.م</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-ink-100 font-bold text-ink-900">
                <span>المتبقي</span>
                <span className="tnum">{formatEGP(remaining)} ج.م</span>
              </div>
            </div>
          </div>
        </Card>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={() => navigate(basePath)}>إلغاء</Button>
          <Button type="submit" icon={ReceiptText} loading={saving}>إنشاء الفاتورة</Button>
        </div>
      </form>
    </div>
  );
}
