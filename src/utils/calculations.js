// Central business-logic helpers, kept framework-agnostic so they can be
// reused unchanged once a real API replaces the mock data layer.

export function calcItemTotal(item) {
  const qty = Number(item.quantity) || 0;
  const price = Number(item.price) || 0;
  return qty * price;
}

export function calcInvoiceTotal(items = []) {
  return items.reduce((sum, item) => sum + calcItemTotal(item), 0);
}

export function calcRemaining(total, paid) {
  const remaining = Number(total) - Number(paid || 0);
  return remaining < 0 ? 0 : remaining;
}

/**
 * Derives invoice status from paid vs total.
 * Draft / Cancelled are explicit states set outside this calculation;
 * this only resolves Issued / Partially Paid / Paid / Overdue.
 */
export function resolvePaymentStatus({ total, paid, dueDate, currentStatus }) {
  if (currentStatus === 'draft' || currentStatus === 'cancelled') return currentStatus;

  const total_ = Number(total) || 0;
  const paid_ = Number(paid) || 0;

  if (paid_ >= total_ && total_ > 0) return 'paid';
  if (paid_ > 0 && paid_ < total_) return 'partially_paid';

  if (dueDate && new Date(dueDate) < new Date() && paid_ === 0) return 'overdue';
  return 'issued';
}

export function clampPaidAmount(paid, total) {
  const p = Number(paid) || 0;
  const t = Number(total) || 0;
  if (p < 0) return 0;
  if (p > t) return t;
  return p;
}

export function formatEGP(value) {
  const n = Number(value) || 0;
  return n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' });
}
