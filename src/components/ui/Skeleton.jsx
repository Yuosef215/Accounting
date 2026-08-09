export function TableSkeleton({ rows = 5, cols = 6 }) {
  return (
    <div className="p-4 space-y-3">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex items-center gap-4">
          {Array.from({ length: cols }).map((_, c) => (
            <div key={c} className="skeleton h-4 rounded flex-1" style={{ maxWidth: c === 0 ? 40 : undefined }} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="bg-white rounded-2xl ring-1 ring-ink-200/70 p-5">
      <div className="skeleton h-4 w-24 rounded mb-3" />
      <div className="skeleton h-7 w-32 rounded" />
    </div>
  );
}
