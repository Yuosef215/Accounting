import { ChevronRight, ChevronLeft } from 'lucide-react';

export default function Pagination({ page, pageCount, onChange, totalItems, pageSize }) {
  if (pageCount <= 1) return null;

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, totalItems);

  const pages = [];
  for (let i = 1; i <= pageCount; i++) {
    if (i === 1 || i === pageCount || Math.abs(i - page) <= 1) pages.push(i);
    else if (pages[pages.length - 1] !== '...') pages.push('...');
  }

  return (
    <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-t border-ink-100 flex-wrap">
      <p className="text-xs text-ink-500">
        عرض <span className="font-bold text-ink-700">{from}–{to}</span> من{' '}
        <span className="font-bold text-ink-700">{totalItems}</span>
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onChange(Math.max(1, page - 1))}
          disabled={page === 1}
          className="p-1.5 rounded-lg text-ink-500 hover:bg-ink-100 disabled:opacity-40 disabled:hover:bg-transparent transition-colors"
        >
          <ChevronRight size={16} />
        </button>
        {pages.map((p, i) =>
          p === '...' ? (
            <span key={`dots-${i}`} className="px-2 text-ink-400 text-sm">…</span>
          ) : (
            <button
              key={p}
              onClick={() => onChange(p)}
              className={`min-w-[30px] h-[30px] rounded-lg text-xs font-bold transition-colors ${
                p === page ? 'bg-brand-700 text-white' : 'text-ink-600 hover:bg-ink-100'
              }`}
            >
              {p}
            </button>
          )
        )}
        <button
          onClick={() => onChange(Math.min(pageCount, page + 1))}
          disabled={page === pageCount}
          className="p-1.5 rounded-lg text-ink-500 hover:bg-ink-100 disabled:opacity-40 disabled:hover:bg-transparent transition-colors"
        >
          <ChevronLeft size={16} />
        </button>
      </div>
    </div>
  );
}
