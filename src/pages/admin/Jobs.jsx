import { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Eye, Pencil, Trash2, Briefcase, ReceiptText, FileCheck2 } from 'lucide-react';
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
import Modal from '../../components/ui/Modal';
import JobFormModal from '../../components/jobs/JobFormModal';
import { usePagination } from '../../utils/usePagination';
import { formatEGP, formatDate } from '../../utils/calculations';

export default function Jobs() {
  const { jobs, deleteJob, getEmployeeById, getClientById } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [empFilter, setEmpFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [viewingJob, setViewingJob] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { employees } = useApp();

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  const filtered = useMemo(() => {
    return jobs.filter((job) => {
      const client = getClientById(job.clientId)?.name || '';
      const matchesQuery = job.description.includes(query) || client.includes(query) || job.id.includes(query);
      const matchesStatus = statusFilter === 'all' || job.status === statusFilter;
      const matchesEmp = empFilter === 'all' || job.employeeId === empFilter;
      return matchesQuery && matchesStatus && matchesEmp;
    });
  }, [jobs, query, statusFilter, empFilter, getClientById]);

  const { page, setPage, pageCount, pageItems, totalItems, pageSize } = usePagination(filtered, 7);

  function openAdd() {
    setEditingJob(null);
    setModalOpen(true);
  }
  function openEdit(job) {
    setEditingJob(job);
    setModalOpen(true);
  }
  function confirmDelete() {
    setDeleting(true);
    setTimeout(() => {
      deleteJob(deleteTarget.id);
      showToast('تم حذف العمل بنجاح');
      setDeleting(false);
      setDeleteTarget(null);
    }, 500);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-ink-900">الأعمال</h2>
          <p className="text-sm text-ink-500 mt-0.5">{jobs.length} عمل مسجل</p>
        </div>
        <Button icon={Plus} onClick={openAdd}>إضافة عمل</Button>
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row gap-3 p-4 sm:p-5 border-b border-ink-100">
          <SearchInput value={query} onChange={setQuery} placeholder="ابحث بالوصف أو العميل أو رقم العمل..." className="flex-1" />
          <Select value={empFilter} onChange={(e) => setEmpFilter(e.target.value)} className="sm:w-44">
            <option value="all">كل الموظفين</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </Select>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="sm:w-44">
            <option value="all">كل الحالات</option>
            <option value="pending">قيد الانتظار</option>
            <option value="in_progress">جارٍ التنفيذ</option>
            <option value="completed">مكتمل</option>
            <option value="cancelled">ملغي</option>
          </Select>
        </div>

        {loading ? (
          <TableSkeleton rows={7} cols={7} />
        ) : pageItems.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="لا توجد أعمال"
            description={query || statusFilter !== 'all' || empFilter !== 'all' ? 'لا توجد نتائج تطابق البحث أو الفلاتر المحددة.' : 'ابدأ بتسجيل أول عمل للمكتب.'}
            action={<Button icon={Plus} onClick={openAdd}>إضافة عمل</Button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-ink-400 text-xs border-b border-ink-100">
                  <th className="text-right font-medium px-5 py-3">رقم العمل</th>
                  <th className="text-right font-medium px-5 py-3">الموظف</th>
                  <th className="text-right font-medium px-5 py-3">العميل</th>
                  <th className="text-right font-medium px-5 py-3">الوصف</th>
                  <th className="text-right font-medium px-5 py-3">السعر</th>
                  <th className="text-right font-medium px-5 py-3">الحالة</th>
                  <th className="text-right font-medium px-5 py-3">الفوترة</th>
                  <th className="text-right font-medium px-5 py-3">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((job) => (
                  <tr key={job.id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/70 transition-colors">
                    <td className="px-5 py-3.5 font-bold text-ink-800 tnum">{job.id}</td>
                    <td className="px-5 py-3.5 text-ink-600">{getEmployeeById(job.employeeId)?.name}</td>
                    <td className="px-5 py-3.5 text-ink-600">{getClientById(job.clientId)?.name}</td>
                    <td className="px-5 py-3.5 text-ink-600 max-w-[220px] truncate">{job.description}</td>
                    <td className="px-5 py-3.5 tnum font-medium text-ink-700">{formatEGP(job.price)}</td>
                    <td className="px-5 py-3.5"><Badge type="job" value={job.status} /></td>
                    <td className="px-5 py-3.5">
                      {job.invoiceId ? (
                        <button
                          onClick={() => navigate(`/admin/invoices/${job.invoiceId}`)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:underline"
                        >
                          <FileCheck2 size={14} /> {job.invoiceId}
                        </button>
                      ) : job.status === 'completed' ? (
                        <button
                          onClick={() => navigate(`/admin/invoices/new?jobId=${job.id}`)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:underline"
                        >
                          <ReceiptText size={14} /> إنشاء فاتورة
                        </button>
                      ) : (
                        <span className="text-xs text-ink-400">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1">
                        <button onClick={() => setViewingJob(job)} className="p-1.5 rounded-lg text-ink-400 hover:bg-ink-100 hover:text-brand-700" title="عرض">
                          <Eye size={16} />
                        </button>
                        <button onClick={() => openEdit(job)} className="p-1.5 rounded-lg text-ink-400 hover:bg-ink-100 hover:text-brand-700" title="تعديل">
                          <Pencil size={16} />
                        </button>
                        <button onClick={() => setDeleteTarget(job)} className="p-1.5 rounded-lg text-ink-400 hover:bg-rose-50 hover:text-rose-600" title="حذف">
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

      <JobFormModal open={modalOpen} onClose={() => setModalOpen(false)} job={editingJob} />

      <Modal open={Boolean(viewingJob)} onClose={() => setViewingJob(null)} title="تفاصيل العمل" size="md">
        {viewingJob && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-bold text-ink-800 tnum">{viewingJob.id}</span>
              <Badge type="job" value={viewingJob.status} />
            </div>
            <p className="text-sm text-ink-700 leading-relaxed">{viewingJob.description}</p>
            <div className="grid grid-cols-2 gap-4 text-sm border-t border-ink-100 pt-4">
              <div><p className="text-ink-400 text-xs mb-1">الموظف</p><p className="font-medium text-ink-700">{getEmployeeById(viewingJob.employeeId)?.name}</p></div>
              <div><p className="text-ink-400 text-xs mb-1">العميل</p><p className="font-medium text-ink-700">{getClientById(viewingJob.clientId)?.name}</p></div>
              <div><p className="text-ink-400 text-xs mb-1">تاريخ البدء</p><p className="font-medium text-ink-700">{formatDate(viewingJob.startDate)}</p></div>
              <div><p className="text-ink-400 text-xs mb-1">تاريخ الانتهاء</p><p className="font-medium text-ink-700">{formatDate(viewingJob.endDate)}</p></div>
              <div><p className="text-ink-400 text-xs mb-1">السعر</p><p className="font-bold text-ink-800 tnum">{formatEGP(viewingJob.price)} ج.م</p></div>
            </div>
            {viewingJob.notes && (
              <div className="border-t border-ink-100 pt-4">
                <p className="text-ink-400 text-xs mb-1">ملاحظات</p>
                <p className="text-sm text-ink-600">{viewingJob.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="حذف العمل"
        message={`هل أنت متأكد من حذف العمل "${deleteTarget?.description}"؟ لا يمكن التراجع عن هذا الإجراء.`}
      />
    </div>
  );
}
