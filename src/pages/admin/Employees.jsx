import { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Eye, Pencil, Trash2, UserX, MoreVertical } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { Card } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import SearchInput from '../../components/ui/SearchInput';
import { Select } from '../../components/ui/Field';
import EmptyState from '../../components/ui/EmptyState';
import { TableSkeleton } from '../../components/ui/Skeleton';
import Pagination from '../../components/ui/Pagination';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import EmployeeFormModal from '../../components/employees/EmployeeFormModal';
import { usePagination } from '../../utils/usePagination';
import { formatEGP } from '../../utils/calculations';

export default function Employees() {
  const { stats, deleteEmployee } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  const filtered = useMemo(() => {
    return stats.employeePerf.filter((emp) => {
      const matchesQuery =
        emp.name.includes(query) || emp.email.toLowerCase().includes(query.toLowerCase());
      const matchesStatus = statusFilter === 'all' || emp.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [stats.employeePerf, query, statusFilter]);

  const { page, setPage, pageCount, pageItems, totalItems, pageSize } = usePagination(filtered, 6);

  function openAdd() {
    setEditingEmployee(null);
    setModalOpen(true);
  }

  function openEdit(emp) {
    setEditingEmployee(emp);
    setModalOpen(true);
    setOpenMenuId(null);
  }

  function confirmDelete() {
    setDeleting(true);
    setTimeout(() => {
      deleteEmployee(deleteTarget.id);
      showToast('تم حذف الموظف بنجاح', 'success');
      setDeleting(false);
      setDeleteTarget(null);
    }, 500);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-ink-900">الموظفون</h2>
          <p className="text-sm text-ink-500 mt-0.5">{stats.employeesCount} موظف مسجل في النظام</p>
        </div>
        <Button icon={Plus} onClick={openAdd}>
          إضافة موظف
        </Button>
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row gap-3 p-4 sm:p-5 border-b border-ink-100">
          <SearchInput value={query} onChange={setQuery} placeholder="ابحث بالاسم أو البريد الإلكتروني..." className="flex-1" />
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="sm:w-48">
            <option value="all">كل الحالات</option>
            <option value="active">نشط</option>
            <option value="inactive">غير نشط</option>
          </Select>
        </div>

        {loading ? (
          <TableSkeleton rows={6} cols={8} />
        ) : pageItems.length === 0 ? (
          <EmptyState
            icon={UserX}
            title="لا يوجد موظفون"
            description={query || statusFilter !== 'all' ? 'لا توجد نتائج تطابق البحث أو الفلتر المحدد.' : 'ابدأ بإضافة أول موظف إلى المكتب.'}
            action={<Button icon={Plus} onClick={openAdd}>إضافة موظف</Button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-ink-400 text-xs border-b border-ink-100">
                  <th className="text-right font-medium px-5 py-3">الموظف</th>
                  <th className="text-right font-medium px-5 py-3">الهاتف</th>
                  <th className="text-right font-medium px-5 py-3">المسمى الوظيفي</th>
                  <th className="text-right font-medium px-5 py-3">الأعمال</th>
                  <th className="text-right font-medium px-5 py-3">الفواتير</th>
                  <th className="text-right font-medium px-5 py-3">الإيرادات</th>
                  <th className="text-right font-medium px-5 py-3">الحالة</th>
                  <th className="text-right font-medium px-5 py-3">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((emp) => (
                  <tr key={emp.id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/70 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                          style={{ backgroundColor: emp.avatarColor }}
                        >
                          {emp.name.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-ink-800 truncate">{emp.name}</p>
                          <p className="text-xs text-ink-400 truncate">{emp.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-ink-600 tnum">{emp.phone}</td>
                    <td className="px-5 py-3.5 text-ink-600">{emp.jobTitle}</td>
                    <td className="px-5 py-3.5 tnum text-ink-600">{emp.jobsCount}</td>
                    <td className="px-5 py-3.5 tnum text-ink-600">{emp.invoicesCount}</td>
                    <td className="px-5 py-3.5 tnum font-bold text-ink-800">{formatEGP(emp.revenue)}</td>
                    <td className="px-5 py-3.5">
                      <Badge type="employee" value={emp.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1 relative">
                        <button
                          onClick={() => navigate(`/admin/employees/${emp.id}`)}
                          className="p-1.5 rounded-lg text-ink-400 hover:bg-ink-100 hover:text-brand-700"
                          title="عرض"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => openEdit(emp)}
                          className="p-1.5 rounded-lg text-ink-400 hover:bg-ink-100 hover:text-brand-700"
                          title="تعديل"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(emp)}
                          className="p-1.5 rounded-lg text-ink-400 hover:bg-rose-50 hover:text-rose-600"
                          title="حذف"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination page={page} pageCount={pageCount} onChange={setPage} totalItems={totalItems} pageSize={pageSize} />
      </Card>

      <EmployeeFormModal open={modalOpen} onClose={() => setModalOpen(false)} employee={editingEmployee} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="حذف الموظف"
        message={`هل أنت متأكد من حذف "${deleteTarget?.name}"؟ لا يمكن التراجع عن هذا الإجراء.`}
      />
    </div>
  );
}
