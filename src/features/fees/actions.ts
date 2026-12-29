import { C } from "@/data/collections";
import { TODAY } from "@/data/seed-utils";
import type { Receipt } from "@/data/finance";

/** Record a payment against an invoice: updates balance/status and issues a receipt. */
export function collectPayment(invoiceId: string, amount: number, mode: Receipt["mode"], collectedBy: string, reference?: string): Receipt | null {
  const inv = C.invoices.getAll().find((i) => i.id === invoiceId);
  if (!inv || amount <= 0) return null;
  const pay = Math.min(amount, inv.balance);
  const paid = inv.paid + pay;
  const balance = inv.amount - paid;
  const status = balance === 0 ? "Paid" : inv.dueDate < TODAY ? "Overdue" : "Partial";
  C.invoices.update(invoiceId, { paid, balance, status });
  const n = 6000 + C.receipts.getAll().length + 1;
  return C.receipts.create({
    receiptNo: `RCT-26-${n}`, invoiceId, invoiceNo: inv.invoiceNo, studentId: inv.studentId, student: inv.student, classKey: inv.classKey,
    amount: pay, mode, date: TODAY, collectedBy, reference: reference || `TXN${Math.floor(10000000 + Math.random() * 89999999)}`,
  } as Partial<Receipt>);
}
