import { useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Printer, ScrollText, Wallet, FileText } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import RecordPaymentModal from '../components/invoices/RecordPaymentModal';
import { calcInvoiceTotal, calcItemTotal, calcRemaining, formatEGP, formatDate } from '../utils/calculations';

export default function InvoiceDetails() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { invoices, getEmployeeById, getClientById } = useApp();
  const [paymentModalOpen, setPaymentModalOpen] = useState(Boolean(params.get('edit')));

  const invoice = invoices.find((inv) => inv.id === id);
  const basePath = user?.role === 'admin' ? '/admin/invoices' : '/employee/invoices';

  if (!invoice) {
    return (
      <EmptyState
        icon={FileText}
        title="الفاتورة غير موجودة"
        description="لم يتم العثور على هذه الفاتورة."
        action={<Button onClick={() => navigate(basePath)}>العودة للفواتير</Button>}
      />
    );
  }

  const employee = getEmployeeById(invoice.employeeId);
  const client = getClientById(invoice.clientId);
  const total = calcInvoiceTotal(invoice.items);
  const remaining = calcRemaining(total, invoice.paid);
  const canRecordPayment = user?.role === 'admin' && invoice.status !== 'paid' && invoice.status !== 'cancelled';

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <div className="flex items-center justify-between no-print">
        <button onClick={() => navigate(basePath)} className="flex items-center gap-1.5 text-sm font-bold text-ink-500 hover:text-brand-700">
          <ArrowRight size={15} /> العودة للفواتير
        </button>
        <div className="flex items-center gap-2.5">
          {canRecordPayment && (
            <Button variant="secondary" icon={Wallet} onClick={() => setPaymentModalOpen(true)}>
              تسجيل دفعة
            </Button>
          )}
          <Button icon={Printer} onClick={() => window.print()}>
            طباعة الفاتورة
          </Button>
        </div>
      </div>

      <Card className="print-area p-6 sm:p-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-6 border-b border-ink-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 flex items-center justify-center shrink-0">
              <ScrollText size={22} className="text-white" />
            </div>
            <div>
              <p className="font-bold text-ink-900 text-lg">ميزان لخدمات المحاسبة</p>
              <p className="text-xs text-ink-500 mt-0.5">١٢ شارع التحرير، الدقي، الجيزة</p>
              <p className="text-xs text-ink-500">info@mizan-office.com · 0223456789</p>
            </div>
          </div>
          <div className="text-right sm:text-left">
            <p className="text-xs text-ink-400 font-bold uppercase tracking-wide">فاتورة</p>
            <p className="tnum text-xl font-bold text-ink-900 mt-1">{invoice.number}</p>
            <div className="mt-2"><Badge type="invoice" value={invoice.status} /></div>
          </div>
        </div>

        {/* Meta */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-b border-ink-100 text-sm">
          <div>
            <p className="text-xs text-ink-400 mb-1">العميل</p>
            <p className="font-bold text-ink-800">{client?.name}</p>
          </div>
          <div>
            <p className="text-xs text-ink-400 mb-1">الموظف المسؤول</p>
            <p className="font-bold text-ink-800">{employee?.name}</p>
          </div>
          <div>
            <p className="text-xs text-ink-400 mb-1">تاريخ الفاتورة</p>
            <p className="font-medium text-ink-700 tnum">{formatDate(invoice.date)}</p>
          </div>
          <div>
            <p className="text-xs text-ink-400 mb-1">تاريخ الاستحقاق</p>
            <p className="font-medium text-ink-700 tnum">{invoice.dueDate ? formatDate(invoice.dueDate) : '—'}</p>
          </div>
        </div>

        {/* Items */}
        <div className="py-6">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-ink-400 text-xs border-b border-ink-200">
                <th className="text-right font-bold px-2 py-2.5">الوصف</th>
                <th className="text-center font-bold px-2 py-2.5 w-20">الكمية</th>
                <th className="text-left font-bold px-2 py-2.5 w-28">السعر</th>
                <th className="text-left font-bold px-2 py-2.5 w-28">الإجمالي</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item) => (
                <tr key={item.id} className="border-b border-ink-50">
                  <td className="px-2 py-3 text-ink-700">{item.description}</td>
                  <td className="px-2 py-3 text-center tnum text-ink-600">{item.quantity}</td>
                  <td className="px-2 py-3 text-left tnum text-ink-600">{formatEGP(item.price)}</td>
                  <td className="px-2 py-3 text-left tnum font-medium text-ink-800">{formatEGP(calcItemTotal(item))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-end">
          <div className="w-full sm:w-72 space-y-2 text-sm">
            <div className="flex justify-between text-ink-500">
              <span>الإجمالي الفرعي</span>
              <span className="tnum font-medium text-ink-700">{formatEGP(total)} ج.م</span>
            </div>
            <div className="flex justify-between text-ink-500">
              <span>المدفوع</span>
              <span className="tnum font-medium text-teal-700">{formatEGP(invoice.paid)} ج.م</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-ink-200 text-base font-bold text-ink-900">
              <span>المتبقي</span>
              <span className="tnum">{formatEGP(remaining)} ج.م</span>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-ink-100 text-center text-xs text-ink-400">
          شكرًا لتعاملكم مع مكتب ميزان لخدمات المحاسبة
        </div>
      </Card>

      <RecordPaymentModal open={paymentModalOpen} onClose={() => setPaymentModalOpen(false)} invoice={invoice} />
    </div>
  );
}
