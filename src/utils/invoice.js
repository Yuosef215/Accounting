export function generateInvoiceNumber(existingInvoices = []) {
  const year = new Date().getFullYear();
  const yearInvoices = existingInvoices.filter((inv) => inv.number.includes(String(year)));
  const nextSeq = yearInvoices.length + 1 + 39; // continue mock sequence
  return `INV-${year}-${String(nextSeq).padStart(3, '0')}`;
}

export function emptyInvoiceItem(id) {
  return { id, description: '', quantity: 1, price: 0 };
}
