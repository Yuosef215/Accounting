import { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, XCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);
let idCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    const id = ++idCounter;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => removeToast(id), 3800);
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 sm:left-auto sm:right-5 sm:translate-x-0 z-[100] flex flex-col gap-2 w-[92vw] max-w-sm">
        {toasts.map((t) => (
          <Toast key={t.id} toast={t} onClose={() => removeToast(t.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function Toast({ toast, onClose }) {
  const styles = {
    success: { icon: CheckCircle2, bg: 'bg-white', ring: 'ring-teal-600/20', iconColor: 'text-teal-600' },
    error: { icon: XCircle, bg: 'bg-white', ring: 'ring-rose-600/20', iconColor: 'text-rose-600' },
    info: { icon: Info, bg: 'bg-white', ring: 'ring-brand-600/20', iconColor: 'text-brand-600' },
  };
  const s = styles[toast.type] || styles.info;
  const Icon = s.icon;

  return (
    <div
      className={`animate-in ${s.bg} ring-1 ${s.ring} shadow-lg shadow-ink-900/10 rounded-xl px-4 py-3 flex items-start gap-3`}
      role="status"
    >
      <Icon size={20} className={`${s.iconColor} shrink-0 mt-0.5`} />
      <p className="text-sm text-ink-800 flex-1 leading-relaxed">{toast.message}</p>
      <button onClick={onClose} className="text-ink-400 hover:text-ink-600 transition-colors shrink-0">
        <X size={16} />
      </button>
    </div>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
