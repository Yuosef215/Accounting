import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowRight, Mail, Phone, Briefcase, Calendar } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Card, StatCard } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import Button from '../../components/ui/Button';
import { formatEGP, formatDate, calcInvoiceTotal } from '../../utils/calculations';
import { Briefcase as BriefcaseIcon, FileText, Wallet } from 'lucide-react';

export default function EmployeeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getEmployeeById, getEmployeeStats, getClientById } = useApp();

  const employee = getEmployeeById(id);
  const empStats = getEmployeeStats(id);

  if (!employee) {
    return (
      <EmptyState
        title="الموظف غير موجود"
        description="لم يتم العثور على بيانات هذا الموظف."
        action={<Button onClick={() => navigate('/admin/employees')}>العودة للموظفين</Button>}
      />
    );
  }

  return (
    <div className="space-y-5">
      <button
        onClick={() => navigate('/admin/employees')}
        className="flex items-center gap-1.5 text-sm font-bold text-ink-500 hover:text-brand-700"
      >
        <ArrowRight size={15} /> العودة للموظفين
      </button>

      <Card className="p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shrink-0"
          style={{ backgroundColor: employee.avatarColor }}
        >
          {employee.name.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-lg font-bold text-ink-900">{employee.name}</h2>
            <Badge type="employee" value={employee.status} />
          </div>
          <p className="text-sm text-ink-500 mt-0.5">{employee.jobTitle}</p>
          <div className="flex flex-wrap gap-x-5 gap-y-1.5 mt-3 text-sm text-ink-500">
            <span className="flex items-center gap-1.5"><Mail size={14} /> {employee.email}</span>
            <span className="flex items-center gap-1.5 tnum"><Phone size={14} /> {employee.phone}</span>
            <span className="flex items-center gap-1.5 tnum"><Calendar size={14} /> انضم في {formatDate(employee.joinDate)}</span>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="عدد الأعمال" value={empStats.jobsCount} icon={BriefcaseIcon} accent="brand" />
        <StatCard label="عدد الفواتير" value={empStats.invoicesCount} icon={FileText} accent="ink" />
        <StatCard label="إجمالي قيمة الأعمال" value={formatEGP(empStats.totalValue)} suffix="ج.م" icon={Wallet} accent="teal" />
        <StatCard label="المبالغ المحصلة" value={formatEGP(empStats.collected)} suffix="ج.م" icon={Wallet} accent="amber" />
      </div>

      <Card>
        <div className="px-5 py-4 border-b border-ink-100">
          <h3 className="font-bold text-ink-900">أعمال الموظف</h3>
        </div>
        {empStats.jobs.length === 0 ? (
          <EmptyState icon={Briefcase} title="لا توجد أعمال" description="لم يسجل هذا الموظف أي أعمال بعد." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-ink-400 text-xs border-b border-ink-100">
                  <th className="text-right font-medium px-5 py-3">العمل</th>
                  <th className="text-right font-medium px-5 py-3">العميل</th>
                  <th className="text-right font-medium px-5 py-3">السعر</th>
                  <th className="text-right font-medium px-5 py-3">الحالة</th>
                </tr>
              </thead>
              <tbody>
                {empStats.jobs.map((j) => (
                  <tr key={j.id} className="border-b border-ink-50 last:border-0">
                    <td className="px-5 py-3.5 text-ink-700">{j.description}</td>
                    <td className="px-5 py-3.5 text-ink-500">{getClientById(j.clientId)?.name}</td>
                    <td className="px-5 py-3.5 tnum font-medium text-ink-700">{formatEGP(j.price)}</td>
                    <td className="px-5 py-3.5"><Badge type="job" value={j.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
