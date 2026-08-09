import { useApp } from '../../context/AppContext';
import { Card, StatCard } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import RevenueChart from '../../components/dashboard/RevenueChart';
import { Wallet, CheckCircle2, Clock, TrendingUp } from 'lucide-react';
import { formatEGP, calcInvoiceTotal } from '../../utils/calculations';

const STATUS_LIST = ['draft', 'issued', 'partially_paid', 'paid', 'overdue', 'cancelled'];

export default function Reports() {
  const { invoices, stats } = useApp();

  const byStatus = STATUS_LIST.map((status) => {
    const list = invoices.filter((i) => i.status === status);
    const total = list.reduce((sum, i) => sum + calcInvoiceTotal(i.items), 0);
    return { status, count: list.length, total };
  }).filter((s) => s.count > 0);

  const collectionRate = stats.totalRevenue > 0 ? Math.round((stats.totalPaid / stats.totalRevenue) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-ink-900">التقارير</h2>
        <p className="text-sm text-ink-500 mt-0.5">نظرة شاملة على الأداء المالي للمكتب</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="إجمالي الإيرادات" value={formatEGP(stats.totalRevenue)} suffix="ج.م" icon={Wallet} accent="brand" />
        <StatCard label="إجمالي المحصّل" value={formatEGP(stats.totalPaid)} suffix="ج.م" icon={CheckCircle2} accent="teal" />
        <StatCard label="إجمالي المستحق" value={formatEGP(stats.totalDue)} suffix="ج.م" icon={Clock} accent="amber" />
        <StatCard label="نسبة التحصيل" value={collectionRate} suffix="%" icon={TrendingUp} accent="ink" />
      </div>

      <RevenueChart />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <h3 className="font-bold text-ink-900 mb-4">الفواتير حسب الحالة</h3>
          <div className="space-y-3">
            {byStatus.map((s) => (
              <div key={s.status} className="flex items-center justify-between">
                <Badge type="invoice" value={s.status} />
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-ink-400">{s.count} فاتورة</span>
                  <span className="tnum font-bold text-ink-800 w-24 text-left">{formatEGP(s.total)} ج.م</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="font-bold text-ink-900 mb-4">إيرادات الموظفين</h3>
          <div className="space-y-3">
            {[...stats.employeePerf].sort((a, b) => b.revenue - a.revenue).map((emp) => (
              <div key={emp.id} className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[11px] font-bold" style={{ backgroundColor: emp.avatarColor }}>
                    {emp.name.charAt(0)}
                  </div>
                  <span className="text-sm text-ink-700 font-medium">{emp.name}</span>
                </div>
                <span className="tnum font-bold text-ink-800">{formatEGP(emp.revenue)} ج.م</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
