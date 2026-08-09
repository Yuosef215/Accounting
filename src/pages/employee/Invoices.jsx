import { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Printer, FileText, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { Card } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import SearchInput from '../../components/ui/SearchInput';
import { Select } from '../../components/ui/Field';
import EmptyState from '../../components/ui/EmptyState';
import { TableSkeleton } from '../../components/ui/Skeleton';
import Pagination from '../../components/ui/Pagination';
import Button from '../../components/ui/Button';
import { usePagination } from '../../utils/usePagination';
import { formatEGP, calcInvoiceTotal, calcRemaining } from '../../utils/calculations';

export default function MyInvoices() {
  const { user } = useAuth();
  const { invoices, getClientById } = useApp();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  const myInvoices = useMemo(() => invoices.filter((inv) => inv.employeeId === user.id), [invoices, user.id]);

  const filtered = useMemo(() => {
    return myInvoices.filter((inv) => {
      const client = getClientById(inv.clientId)?.name || '';
      const matchesQuery = inv.number.toLowerCase().includes(query.toLowerCase()) || client.includes(query);
      const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [myInvoices, query, statusFilter, getClientById]);

  const { page, setPage, pageCount, pageItems, totalItems, pageSize } = usePagination(filtered, 8);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-ink-900">فواتيري</h2>
          <p className="text-sm text-ink-500 mt-0.5">{myInvoices.length} فاتورة مرتبطة بأعمالك</p>
        </div>
        <Button icon={Plus} onClick={() => navigate('/employee/invoices/new')}>إنشاء فاتورة</Button>
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row gap-3 p-4 sm:p-5 border-b border-ink-100">
          <SearchInput value={query} onChange={setQuery} placeholder="ابحث برقم الفاتورة أو العميل..." className="flex-1" />
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="sm:w-44">
            <option value="all">كل الحالات</option>
            <option value="draft">مسودة</option>
            <option value="issued">صادرة</option>
            <option value="partially_paid">مدفوعة جزئيًا</option>
            <option value="paid">مدفوعة</option>
            <option value="overdue">متأخرة</option>
            <option value="cancelled">ملغاة</option>
          </Select>
        </div>

        {loading ? (
          <TableSkeleton rows={6} cols={7} />
        ) : pageItems.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="لا توجد فواتير"
            description={query || statusFilter !== 'all' ? 'لا توجد نتائج تطابق البحث أو الفلتر المحدد.' : 'أنشئ أول فاتورة من أحد أعمالك المكتملة.'}
            action={!query && statusFilter === 'all' ? <Button icon={Plus} onClick={() => navigate('/employee/invoices/new')}>إنشاء فاتورة</Button> : undefined}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-ink-400 text-xs border-b border-ink-100">
                  <th className="text-right font-medium px-5 py-3">رقم الفاتورة</th>
                  <th className="text-right font-medium px-5 py-3">العميل</th>
                  <th className="text-right font-medium px-5 py-3">التاريخ</th>
                  <th className="text-right font-medium px-5 py-3">الإجمالي</th>
                  <th className="text-right font-medium px-5 py-3">المدفوع</th>
                  <th className="text-right font-medium px-5 py-3">المتبقي</th>
                  <th className="text-right font-medium px-5 py-3">الحالة</th>
                  <th className="text-right font-medium px-5 py-3">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((inv) => {
                  const total = calcInvoiceTotal(inv.items);
                  return (
                    <tr key={inv.id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/70 transition-colors">
                      <td className="px-5 py-3.5 font-bold text-ink-800 tnum">{inv.number}</td>
                      <td className="px-5 py-3.5 text-ink-600">{getClientById(inv.clientId)?.name}</td>
                      <td className="px-5 py-3.5 text-ink-500 tnum">{inv.date}</td>
                      <td className="px-5 py-3.5 tnum font-medium text-ink-700">{formatEGP(total)}</td>
                      <td className="px-5 py-3.5 tnum text-teal-700">{formatEGP(inv.paid)}</td>
                      <td className="px-5 py-3.5 tnum text-ink-500">{formatEGP(calcRemaining(total, inv.paid))}</td>
                      <td className="px-5 py-3.5"><Badge type="invoice" value={inv.status} /></td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1">
                          <button onClick={() => navigate(`/employee/invoices/${inv.id}`)} className="p-1.5 rounded-lg text-ink-400 hover:bg-ink-100 hover:text-brand-700" title="عرض">
                            <Eye size={16} />
                          </button>
                          <button onClick={() => navigate(`/employee/invoices/${inv.id}?print=1`)} className="p-1.5 rounded-lg text-ink-400 hover:bg-ink-100 hover:text-brand-700" title="طباعة">
                            <Printer size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <Pagination page={page} pageCount={pageCount} onChange={setPage} totalItems={totalItems} pageSize={pageSize} />
      </Card>
    </div>
  );
}
