const JOB_STATUS = {
  pending: { label: 'قيد الانتظار', bg: 'bg-amber-100', text: 'text-amber-700', dot: 'bg-amber-500' },
  in_progress: { label: 'جارٍ التنفيذ', bg: 'bg-brand-100', text: 'text-brand-700', dot: 'bg-brand-500' },
  completed: { label: 'مكتمل', bg: 'bg-teal-100', text: 'text-teal-700', dot: 'bg-teal-600' },
  cancelled: { label: 'ملغي', bg: 'bg-ink-200', text: 'text-ink-600', dot: 'bg-ink-500' },
};

const INVOICE_STATUS = {
  draft: { label: 'مسودة', bg: 'bg-ink-200', text: 'text-ink-700', dot: 'bg-ink-500' },
  issued: { label: 'صادرة', bg: 'bg-brand-100', text: 'text-brand-700', dot: 'bg-brand-500' },
  partially_paid: { label: 'مدفوعة جزئيًا', bg: 'bg-amber-100', text: 'text-amber-700', dot: 'bg-amber-500' },
  paid: { label: 'مدفوعة', bg: 'bg-teal-100', text: 'text-teal-700', dot: 'bg-teal-600' },
  overdue: { label: 'متأخرة', bg: 'bg-rose-100', text: 'text-rose-700', dot: 'bg-rose-600' },
  cancelled: { label: 'ملغاة', bg: 'bg-ink-200', text: 'text-ink-500', dot: 'bg-ink-400' },
};

const EMPLOYEE_STATUS = {
  active: { label: 'نشط', bg: 'bg-teal-100', text: 'text-teal-700', dot: 'bg-teal-600' },
  inactive: { label: 'غير نشط', bg: 'bg-ink-200', text: 'text-ink-500', dot: 'bg-ink-400' },
};

const MAPS = { job: JOB_STATUS, invoice: INVOICE_STATUS, employee: EMPLOYEE_STATUS };

export default function Badge({ type = 'job', value, children }) {
  if (children) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-100 text-ink-600 px-2.5 py-1 text-xs font-medium">
        {children}
      </span>
    );
  }
  const map = MAPS[type] || {};
  const cfg = map[value] || { label: value, bg: 'bg-ink-100', text: 'text-ink-600', dot: 'bg-ink-400' };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full ${cfg.bg} ${cfg.text} px-2.5 py-1 text-xs font-bold whitespace-nowrap`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

export { JOB_STATUS, INVOICE_STATUS, EMPLOYEE_STATUS };
