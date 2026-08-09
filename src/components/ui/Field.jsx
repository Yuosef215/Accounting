export function Field({ label, error, hint, required, children }) {
  return (
    <label className="block">
      {label && (
        <span className="block text-sm font-bold text-ink-700 mb-1.5">
          {label} {required && <span className="text-rose-600">*</span>}
        </span>
      )}
      {children}
      {hint && !error && <span className="block text-xs text-ink-400 mt-1">{hint}</span>}
      {error && <span className="block text-xs text-rose-600 mt-1 font-medium">{error}</span>}
    </label>
  );
}

const baseInput =
  'w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-400 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 disabled:bg-ink-100 disabled:text-ink-400';

export function Input({ error, className = '', ...props }) {
  return (
    <input
      className={`${baseInput} ${error ? 'border-rose-400' : 'border-ink-200'} ${className}`}
      {...props}
    />
  );
}

export function Textarea({ error, className = '', ...props }) {
  return (
    <textarea
      className={`${baseInput} min-h-[90px] resize-y ${error ? 'border-rose-400' : 'border-ink-200'} ${className}`}
      {...props}
    />
  );
}

export function Select({ error, className = '', children, ...props }) {
  return (
    <select
      className={`${baseInput} ${error ? 'border-rose-400' : 'border-ink-200'} ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}
