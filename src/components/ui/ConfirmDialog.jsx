import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'تأكيد الحذف',
  message,
  confirmLabel = 'حذف',
  loading = false,
  tone = 'danger',
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <div className="flex gap-3">
        <div className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${tone === 'danger' ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'}`}>
          <AlertTriangle size={20} />
        </div>
        <p className="text-sm text-ink-600 leading-relaxed pt-2">{message}</p>
      </div>
      <div className="flex items-center justify-end gap-2.5 mt-6">
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          إلغاء
        </Button>
        <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={onConfirm} loading={loading}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
