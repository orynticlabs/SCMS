"use client";

import * as React from "react";
import { Search, Wallet } from "lucide-react";
import { toast } from "sonner";
import { C } from "@/data/collections";
import { useCollection } from "@/lib/store";
import type { Receipt } from "@/data/finance";
import { formatCurrency, formatDate } from "@/lib/utils";
import { EmptyState, PageHeader, Panel, PanelHeader, PersonCell, StatStrip, StatusBadge, ToolButton } from "@/components/erp/primitives";
import { Field, SelectField } from "@/components/erp/fields";
import { Input } from "@/components/ui/input";
import { collectPayment } from "./actions";
import { ReceiptDialog } from "./receipt";

export function FeeCollection({ collectedBy = "Manoj Agarwal" }: { collectedBy?: string }) {
  const { rows: students } = useCollection(C.students);
  const { rows: invoices } = useCollection(C.invoices);
  const { rows: receipts } = useCollection(C.receipts);
  const [q, setQ] = React.useState("");
  const [sid, setSid] = React.useState<string | null>(null);
  const [invId, setInvId] = React.useState<string>("");
  const [amount, setAmount] = React.useState("");
  const [mode, setMode] = React.useState<Receipt["mode"]>("UPI");
  const [ref, setRef] = React.useState("");
  const [err, setErr] = React.useState("");
  const [receipt, setReceipt] = React.useState<Receipt | null>(null);

  const matches = q.trim().length < 2 ? [] : students.filter((s) => `${s.name} ${s.admissionNo} ${s.classKey}`.toLowerCase().includes(q.toLowerCase())).slice(0, 6);
  const student = students.find((s) => s.id === sid);
  const mine = invoices.filter((i) => i.studentId === sid);
  const due = mine.filter((i) => i.balance > 0);
  const inv = invoices.find((i) => i.id === invId);
  React.useEffect(() => { const first = due[0]; setInvId(first?.id ?? ""); setAmount(first ? String(first.balance) : ""); setErr(""); }, [sid]); // eslint-disable-line react-hooks/exhaustive-deps
  const today = receipts.filter((r) => r.date === "2026-12-29");

  const submit = () => {
    const n = Number(amount);
    if (!inv) return setErr("Select an invoice");
    if (!amount || Number.isNaN(n) || n <= 0) return setErr("Enter a valid amount");
    if (n > inv.balance) return setErr(`Amount exceeds the balance of ${formatCurrency(inv.balance)}`);
    setErr("");
    const r = collectPayment(inv.id, n, mode, collectedBy, ref);
    if (r) { setReceipt(r); toast.success(`${formatCurrency(r.amount)} collected`, { description: `${r.student} · ${r.receiptNo}` }); setRef(""); }
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Fee Collection" description="Search a student, choose an invoice and record the payment. A receipt is generated instantly." />
      <StatStrip items={[{ label: "Collected today", value: formatCurrency(today.reduce((a, r) => a + r.amount, 0)), foot: `${today.length} receipts` }, { label: "Outstanding (all)", value: formatCurrency(invoices.reduce((a, i) => a + i.balance, 0)) }, { label: "Invoices open", value: invoices.filter((i) => i.balance > 0).length }]} />
      <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
        <Panel className="h-fit">
          <PanelHeader title="1. Find student" />
          <div className="space-y-3 p-4">
            <div className="relative"><Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" /><Input aria-label="Search student" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, admission no. or class" className="h-9 pl-8 text-[13px]" /></div>
            <ul className="space-y-1">
              {matches.map((s) => <li key={s.id}><button type="button" onClick={() => { setSid(s.id); setQ(""); }} className="flex w-full items-center rounded-lg border border-border px-3 py-2 text-left hover:border-border-strong"><PersonCell name={s.name} sub={`${s.classKey} · ${s.admissionNo}`} size={28} /></button></li>)}
              {q.trim().length >= 2 && matches.length === 0 && <li className="py-3 text-center text-[12.5px] text-muted-foreground">No student found</li>}
            </ul>
            {student && <div className="rounded-lg bg-accent/60 p-3 text-[12.5px]"><div className="font-semibold">{student.name}</div><div className="text-muted-foreground">{student.classKey} · {student.admissionNo}</div></div>}
          </div>
        </Panel>
        <Panel>
          <PanelHeader title="2. Record payment" description={student ? student.name : "Select a student first"} />
          {!student ? <EmptyState icon={Wallet} title="No student selected" hint="Search on the left to load their invoices." /> : mine.length === 0 ? <EmptyState title="No invoices" /> : (
            <div className="space-y-4 p-5">
              <div className="space-y-2">
                {mine.map((i) => (
                  <label key={i.id} className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-[13px] ${invId === i.id ? "border-[#ff5500] bg-accent/50" : "border-border"} ${i.balance === 0 ? "opacity-60" : ""}`}>
                    <input type="radio" name="inv" disabled={i.balance === 0} checked={invId === i.id} onChange={() => { setInvId(i.id); setAmount(String(i.balance)); setErr(""); }} className="accent-[#ff5500]" />
                    <div className="min-w-0 flex-1"><div className="font-medium">{i.title}</div><div className="text-[11.5px] text-muted-foreground">{i.invoiceNo} · due {formatDate(i.dueDate)}</div></div>
                    <div className="text-right"><div className="num font-semibold">{formatCurrency(i.balance)}</div><div className="text-[11px] text-muted-foreground">of {formatCurrency(i.amount)}</div></div><StatusBadge value={i.status} />
                  </label>
                ))}
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field id="fc-amt" label="Amount (₹)" required error={err}><Input id="fc-amt" type="number" min={1} value={amount} onChange={(e) => { setAmount(e.target.value); setErr(""); }} aria-invalid={!!err} className="h-9 text-[13px]" /></Field>
                <Field id="fc-mode" label="Payment mode"><SelectField id="fc-mode" value={mode} onChange={(v) => setMode(v as Receipt["mode"])} options={["UPI", "Card", "Net Banking", "Cash", "Cheque", "Bank Transfer"].map((m) => ({ value: m, label: m }))} /></Field>
                <Field id="fc-ref" label="Reference (optional)"><Input id="fc-ref" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="Txn / cheque no." className="h-9 text-[13px]" /></Field>
              </div>
              <div className="flex justify-end"><ToolButton variant="primary" icon={Wallet} disabled={!inv || inv.balance === 0} onClick={submit}>Collect payment & generate receipt</ToolButton></div>
            </div>
          )}
        </Panel>
      </div>
      <ReceiptDialog receipt={receipt} onClose={() => setReceipt(null)} />
    </div>
  );
}
