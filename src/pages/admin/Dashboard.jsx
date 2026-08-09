import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Wallet,
  CheckCircle2,
  Clock,
  FileText,
  Briefcase,
  Users,
  UserPlus,
  FilePlus2,
  ReceiptText,
  ArrowLeft,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatCard, Card } from '../../components/ui/Card';
import { CardSkeleton, TableSkeleton } from '../../components/ui/Skeleton';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import RevenueChart from '../../components/dashboard/RevenueChart';
import { formatEGP, formatDate, calcInvoiceTotal, calcRemaining } from '../../utils/calculations';
import EmployeeFormModal from '../../components/employees/EmployeeFormModal';
import JobFormModal from '../../components/jobs/JobFormModal';

export default function Dashboard() {
  const { stats, invoices, getEmployeeById, getClientById } = useApp();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [empModalOpen, setEmpModalOpen] = useState(false);
  const [jobModalOpen, setJobModalOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const recentInvoices = [...invoices]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  const topEmployees = [...stats.employeePerf].sort((a, b) => b.revenue - a.revenue);

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          <>
            <StatCard label="إجمالي الإيرادات" value={formatEGP(stats.totalRevenue)} suffix="ج.م" icon={Wallet} accent="brand" />
            <StatCard label="إجمالي المدفوع" value={formatEGP(stats.totalPaid)} suffix="ج.م" icon={CheckCircle2} accent="teal" />
            <StatCard label="إجمالي المستحق" value={formatEGP(stats.totalDue)} suffix="ج.م" icon={Clock} accent="amber" />
            <StatCard label="عدد الفواتير" value={stats.invoicesCount} icon={FileText} accent="ink" />
            <StatCard label="عدد الأعمال" value={stats.jobsCount} icon={Briefcase} accent="brand" />
            <StatCard label="عدد الموظفين" value={stats.employeesCount} icon={Users} accent="teal" />
          </>
        )}
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-3">
        <Button icon={UserPlus} variant="secondary" onClick={() => setEmpModalOpen(true)}>
          إضافة موظف
        </Button>
        <Button icon={FilePlus2} variant="secondary" onClick={() => setJobModalOpen(true)}>
          إضافة عمل
        </Button>
        <Button icon={ReceiptText} onClick={() => navigate('/admin/invoices/new')}>
          إنشاء فاتورة
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <div className="xl:col-span-3">
          <RevenueChart />
        </div>

        {/* Employees performance */}
        <Card className="xl:col-span-2 p-5">
          <h3 className="font-bold text-ink-900 mb-4">أداء الموظفين</h3>
          {loading ? (
            <TableSkeleton rows={4} cols={3} />
          ) : (
            <div className="space-y-3">
              {topEmployees.map((emp) => (
                <div key={emp.id} className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                    style={{ backgroundColor: emp.avatarColor }}
                  >
                    {emp.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-ink-800 truncate">{emp.name}</p>
                    <p className="text-xs text-ink-400">
                      {emp.jobsCount} عمل · {emp.invoicesCount} فاتورة
                    </p>
                  </div>
                  <p className="tnum text-sm font-bold text-ink-700 shrink-0">{formatEGP(emp.revenue)} ج.م</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Recent invoices */}
      <Card>
        <div className="flex items-center justify-between px-5 py-4 border-b border-ink-100">
          <h3 className="font-bold text-ink-900">آخر الفواتير</h3>
          <button
            onClick={() => navigate('/admin/invoices')}
            className="text-sm font-bold text-brand-700 hover:underline flex items-center gap-1"
          >
            عرض الكل <ArrowLeft size={14} />
          </button>
        </div>

        {loading ? (
          <TableSkeleton rows={5} cols={7} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-ink-400 text-xs border-b border-ink-100">
                  <th className="text-right font-medium px-5 py-3">رقم الفاتورة</th>
                  <th className="text-right font-medium px-5 py-3">الموظف</th>
                  <th className="text-right font-medium px-5 py-3">العميل</th>
                  <th className="text-right font-medium px-5 py-3">الإجمالي</th>
                  <th className="text-right font-medium px-5 py-3">المدفوع</th>
                  <th className="text-right font-medium px-5 py-3">المتبقي</th>
                  <th className="text-right font-medium px-5 py-3">الحالة</th>
                </tr>
              </thead>
              <tbody>
                {recentInvoices.map((inv) => {
                  const total = calcInvoiceTotal(inv.items);
                  return (
                    <tr
                      key={inv.id}
                      onClick={() => navigate(`/admin/invoices/${inv.id}`)}
                      className="border-b border-ink-50 last:border-0 hover:bg-ink-50/70 cursor-pointer transition-colors"
                    >
                      <td className="px-5 py-3.5 font-bold text-ink-800 tnum">{inv.number}</td>
                      <td className="px-5 py-3.5 text-ink-600">{getEmployeeById(inv.employeeId)?.name}</td>
                      <td className="px-5 py-3.5 text-ink-600">{getClientById(inv.clientId)?.name}</td>
                      <td className="px-5 py-3.5 tnum font-medium text-ink-700">{formatEGP(total)}</td>
                      <td className="px-5 py-3.5 tnum text-teal-700">{formatEGP(inv.paid)}</td>
                      <td className="px-5 py-3.5 tnum text-ink-500">{formatEGP(calcRemaining(total, inv.paid))}</td>
                      <td className="px-5 py-3.5">
                        <Badge type="invoice" value={inv.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <EmployeeFormModal open={empModalOpen} onClose={() => setEmpModalOpen(false)} />
      <JobFormModal open={jobModalOpen} onClose={() => setJobModalOpen(false)} />
    </div>
  );
}
