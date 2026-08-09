export function Card({ className = '', children, ...props }) {
  return (
    <div
      className={`bg-white rounded-2xl ring-1 ring-ink-200/70 shadow-sm shadow-ink-900/[0.03] ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function StatCard({ label, value, sub, icon: Icon, accent = 'brand', suffix }) {
  const accents = {
    brand: { bar: 'bg-brand-600', chip: 'bg-brand-100 text-brand-700' },
    teal: { bar: 'bg-teal-600', chip: 'bg-teal-100 text-teal-700' },
    amber: { bar: 'bg-amber-600', chip: 'bg-amber-100 text-amber-700' },
    rose: { bar: 'bg-rose-600', chip: 'bg-rose-100 text-rose-700' },
    ink: { bar: 'bg-ink-600', chip: 'bg-ink-100 text-ink-700' },
  };
  const a = accents[accent] || accents.brand;

  return (
    <Card className="relative overflow-hidden p-5 flex items-start justify-between gap-3">
      <span className={`absolute top-0 right-0 h-full w-1 ${a.bar}`} />
      <div className="min-w-0">
        <p className="text-sm text-ink-500 font-medium truncate">{label}</p>
        <p className="tnum text-2xl font-bold text-ink-900 mt-1.5">
          {value}
          {suffix && <span className="text-sm font-medium text-ink-400 mr-1">{suffix}</span>}
        </p>
        {sub && <p className="text-xs text-ink-400 mt-1">{sub}</p>}
      </div>
      {Icon && (
        <div className={`shrink-0 rounded-xl p-2.5 ${a.chip}`}>
          <Icon size={20} />
        </div>
      )}
    </Card>
  );
}
