import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, FileText, Wallet, CheckCircle2, Plus, ArrowLeft, ReceiptText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { StatCard, Card } from '../../components/ui/Card';
import { CardSkeleton, TableSkeleton } from '../../components/ui/Skeleton';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import JobFormModal from '../../components/jobs/JobFormModal';
import { formatEGP, calcInvoiceTotal, calcRemaining } from '../../utils/calculations';

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const { getEmployeeStats, getClientById } = useApp();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [jobModalOpen, setJobModalOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const stats = getEmployeeStats(user.id);
  const recentJobs = [...stats.jobs].slice(0, 5);
  const recentInvoices = [...stats.invoices].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-ink-900">أهلًا، {user.name.split(' ')[0]} 👋</h2>
        <p className="text-sm text-ink-500 mt-0.5">هذه نظرة سريعة على أعمالك وفواتيرك</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          <>
            <StatCard label="إجمالي أعمالي" value={stats.jobsCount} icon={Briefcase} accent="brand" />
            <StatCard label="عدد الفواتير" value={stats.invoicesCount} icon={FileText} accent="ink" />
            <StatCard label="إجمالي قيمة الأعمال" value={formatEGP(stats.totalValue)} suffix="ج.م" icon={Wallet} accent="amber" />
            <StatCard label="المبالغ المحصلة" value={formatEGP(stats.collected)} suffix="ج.م" icon={CheckCircle2} accent="teal" />
          </>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <Button icon={Plus} variant="secondary" onClick={() => setJobModalOpen(true)}>إضافة عمل</Button>
        <Button icon={ReceiptText} onClick={() => navigate('/employee/invoices/new')}>إنشاء فاتورة</Button>
      </div>

      <Card>
        <div className="flex items-center justify-between px-5 py-4 border-b border-ink-100">
          <h3 className="font-bold text-ink-900">أعمالي الأخيرة</h3>
          <button onClick={() => navigate('/employee/jobs')} className="text-sm font-bold text-brand-700 hover:underline flex items-center gap-1">
            عرض الكل <ArrowLeft size={14} />
          </button>
        </div>
        {loading ? (
          <TableSkeleton rows={4} cols={5} />
        ) : recentJobs.length === 0 ? (
          <EmptyState icon={Briefcase} title="لا توجد أعمال بعد" description="سجّل أول عمل قمت به لدى أحد العملاء." action={<Button icon={Plus} onClick={() => setJobModalOpen(true)}>إضافة عمل</Button>} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-ink-400 text-xs border-b border-ink-100">
                  <th className="text-right font-medium px-5 py-3">رقم العمل</th>
                  <th className="text-right font-medium px-5 py-3">العميل</th>
                  <th className="text-right font-medium px-5 py-3">الوصف</th>
                  <th className="text-right font-medium px-5 py-3">السعر</th>
                  <th className="text-right font-medium px-5 py-3">الحالة</th>
                </tr>
              </thead>
              <tbody>
                {recentJobs.map((job) => (
                  <tr key={job.id} className="border-b border-ink-50 last:border-0">
                    <td className="px-5 py-3.5 font-bold text-ink-800 tnum">{job.id}</td>
                    <td className="px-5 py-3.5 text-ink-600">{getClientById(job.clientId)?.name}</td>
                    <td className="px-5 py-3.5 text-ink-600 max-w-[220px] truncate">{job.description}</td>
                    <td className="px-5 py-3.5 tnum font-medium text-ink-700">{formatEGP(job.price)}</td>
                    <td className="px-5 py-3.5"><Badge type="job" value={job.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card>
        <div className="flex items-center justify-between px-5 py-4 border-b border-ink-100">
          <h3 className="font-bold text-ink-900">فواتيري الأخيرة</h3>
          <button onClick={() => navigate('/employee/invoices')} className="text-sm font-bold text-brand-700 hover:underline flex items-center gap-1">
            عرض الكل <ArrowLeft size={14} />
          </button>
        </div>
        {loading ? (
          <TableSkeleton rows={4} cols={6} />
        ) : recentInvoices.length === 0 ? (
          <EmptyState icon={FileText} title="لا توجد فواتير بعد" description="ستظهر هنا الفواتير المرتبطة بأعمالك." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-ink-400 text-xs border-b border-ink-100">
                  <th className="text-right font-medium px-5 py-3">رقم الفاتورة</th>
                  <th className="text-right font-medium px-5 py-3">العميل</th>
                  <th className="text-right font-medium px-5 py-3">الإجمالي</th>
                  <th className="text-right font-medium px-5 py-3">المدفوع</th>
                  <th className="text-right font-medium px-5 py-3">المتبقي</th>
                  <th className="text-right font-medium px-5 py-3">الحالة</th>
                </tr>
              </thead>
              <tbody>
                {recentInvoices.map((inv) => (
                  <tr key={inv.id} onClick={() => navigate(`/employee/invoices/${inv.id}`)} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/70 cursor-pointer transition-colors">
                    <td className="px-5 py-3.5 font-bold text-ink-800 tnum">{inv.number}</td>
                    <td className="px-5 py-3.5 text-ink-600">{getClientById(inv.clientId)?.name}</td>
                    <td className="px-5 py-3.5 tnum font-medium text-ink-700">{formatEGP(inv.total)}</td>
                    <td className="px-5 py-3.5 tnum text-teal-700">{formatEGP(inv.paid)}</td>
                    <td className="px-5 py-3.5 tnum text-ink-500">{formatEGP(calcRemaining(inv.total, inv.paid))}</td>
                    <td className="px-5 py-3.5"><Badge type="invoice" value={inv.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <JobFormModal open={jobModalOpen} onClose={() => setJobModalOpen(false)} lockedEmployeeId={user.id} />
    </div>
  );
}
