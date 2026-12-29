"use client";

import * as React from "react";
import { Bell, Download, Receipt as ReceiptIcon, Wallet } from "lucide-react";
import { toast } from "sonner";
import { C } from "@/data/collections";
import { useCollection } from "@/lib/store";
import type { ClassFee, Discount, Expense, FeeAssignment, FeeCategory, FeeStructure, Invoice, Receipt, Scholarship } from "@/data/finance";
import { CLASS_NAMES } from "@/data/institution";
import { TODAY } from "@/data/seed-utils";
import { downloadCsv, formatCompactCurrency, formatCurrency, pct, sum, monthShort } from "@/lib/utils";
import { PageHeader, Panel, PanelHeader, PersonCell, Pill, ProgressBar, StatStrip, ToolButton } from "@/components/erp/primitives";
import { col } from "@/components/erp/resource-view";
import type { ResourceConfig } from "@/components/erp/types";
import { AreaTrend, BarsChart, Donut, Legend, SERIES } from "@/components/erp/charts";
import { Resource, classNameOpts, studentOpts } from "../shared";
import type { ModuleImpl } from "../types";
import { FeeCollection } from "./collection";
import { ReceiptDialog } from "./receipt";
import { collectPayment } from "./actions";

const categoriesConfig: ResourceConfig<FeeCategory> = {
  key: "fee-categories", title: "Fee Categories", singular: "Fee category", source: C.feeCategories,
  description: "Heads under which fees are charged.", searchFields: ["name", "code", "description"], filters: [{ key: "frequency", label: "Frequency" }],
  columns: [col.text("name", "Category", { cell: (r) => <PersonCell name={r.name} sub={r.code} size={28} /> }), col.text("frequency", "Frequency"), col.text("mandatory", "Mandatory", { cell: (r) => <Pill tone={r.mandatory ? "info" : "neutral"} dot={false}>{r.mandatory ? "Mandatory" : "Optional"}</Pill>, sortValue: (r) => String(r.mandatory) }), col.text("description", "Description", { hideBelow: "lg", cell: (r) => <span className="line-clamp-1 max-w-[320px] text-muted-foreground">{r.description}</span> })],
  fields: [
    { name: "name", label: "Category name", required: true }, { name: "code", label: "Code", required: true, maxLength: 4, pattern: /^[A-Za-z]{2,4}$/, patternMessage: "2-4 letters" },
    { name: "frequency", label: "Frequency", type: "select", options: ["One-time", "Monthly", "Termly", "Annual"], required: true },
    { name: "mandatory", label: "Mandatory", type: "select", options: [{ value: "true", label: "Mandatory" }, { value: "false", label: "Optional" }] },
    { name: "description", label: "Description", type: "textarea" },
  ],
  defaults: () => ({ frequency: "Annual", mandatory: "true" as never, taxable: false }),
  prepare: (v) => ({ code: String(v.code).toUpperCase(), mandatory: String(v.mandatory) === "true", taxable: false }),
};

const structuresConfig: ResourceConfig<FeeStructure> = {
  key: "fee-structures", title: "Fee Structures", singular: "Fee structure", source: C.feeStructures,
  description: "Templates that bundle fee components and due dates for a group of classes.", searchFields: ["name", "appliesTo", "components"], filters: [{ key: "status", label: "Status" }],
  statusKey: "status", statusOptions: ["Active", "Draft", "Archived"],
  columns: [col.text("name", "Structure", { cell: (r) => <div><div className="font-medium">{r.name}</div><div className="text-[11.5px] text-muted-foreground">{r.appliesTo}</div></div> }), col.text("components", "Components", { hideBelow: "md" }), col.num("installments", "Installments", { hideBelow: "lg" }), col.text("dueDay", "Due dates", { hideBelow: "lg" }), col.status("status")],
  fields: [
    { name: "name", label: "Structure name", required: true, full: true }, { name: "appliesTo", label: "Applies to", required: true }, { name: "components", label: "Components", required: true },
    { name: "frequency", label: "Frequency", type: "select", options: ["Termly", "Monthly", "Annual"], required: true }, { name: "installments", label: "Installments", type: "number", min: 1, max: 12, required: true },
    { name: "dueDay", label: "Due dates", required: true }, { name: "lateFee", label: "Late fee rule" }, { name: "status", label: "Status", type: "select", options: ["Active", "Draft", "Archived"], required: true },
  ],
  defaults: () => ({ status: "Draft", frequency: "Termly", installments: 2 }),
};

const classFeesConfig: ResourceConfig<ClassFee> = {
  key: "class-fees", title: "Class-wise Fees", singular: "Class fee", source: C.classFees,
  description: "Annual fee components per class. Totals are calculated automatically.", searchFields: ["className"], initialSort: { key: "id", dir: "asc" }, allowCreate: false, allowDelete: false, formWidth: "lg",
  columns: [col.text("className", "Class", { sortValue: (r) => CLASS_NAMES.indexOf(r.className as never), cell: (r) => <span className="font-medium">{r.className}</span> }), col.money("tuition", "Tuition"), col.money("annual", "Annual", { hideBelow: "md" }), col.money("lab", "Lab", { hideBelow: "lg" }), col.money("activity", "Activity", { hideBelow: "lg" }), col.money("exam", "Exam", { hideBelow: "lg" }), col.money("total", "Total / year")],
  fields: [
    { name: "className", label: "Class", type: "select", options: classNameOpts, required: true, readOnlyOnEdit: true }, { name: "tuition", label: "Tuition fee", type: "currency", min: 0, required: true }, { name: "annual", label: "Annual charges", type: "currency", min: 0, required: true },
    { name: "lab", label: "Lab & computer", type: "currency", min: 0 }, { name: "activity", label: "Activity & sports", type: "currency", min: 0 }, { name: "exam", label: "Examination", type: "currency", min: 0 },
  ],
  prepare: (v) => ({ total: ["tuition", "annual", "lab", "activity", "exam"].reduce((a, k) => a + Number(v[k] || 0), 0) }),
};

const assignmentsConfig: ResourceConfig<FeeAssignment> = {
  key: "fee-assignments", title: "Student Fee Assignments", singular: "Assignment", source: C.feeAssignments,
  description: "Structure, transport, hostel and concession applied to each student.", searchFields: ["student", "classKey", "structure", "concession"],
  filters: [{ key: "classKey", label: "Class" }, { key: "concession", label: "Concession" }, { key: "transport", label: "Transport" }, { key: "hostel", label: "Hostel" }],
  statusKey: "status", statusOptions: ["Active", "On Hold"], initialSort: { key: "classKey", dir: "asc" }, formWidth: "lg",
  columns: [col.text("student", "Student", { cell: (r) => <PersonCell name={r.student} sub={r.classKey} size={28} /> }), col.text("structure", "Structure", { hideBelow: "lg" }), col.text("transport", "Transport", { hideBelow: "md" }), col.text("hostel", "Hostel", { hideBelow: "lg" }), col.text("concession", "Concession", { hideBelow: "md", cell: (r) => r.discountPct ? <Pill tone="info" dot={false}>{r.concession} · {r.discountPct}%</Pill> : <span className="text-muted-foreground">None</span> }), col.money("annualPayable", "Annual payable"), col.status("status")],
  fields: [
    { name: "studentId", label: "Student", type: "select", options: studentOpts, required: true, full: true, readOnlyOnEdit: true },
    { name: "structure", label: "Fee structure", type: "select", options: () => C.feeStructures.getAll().filter((s) => s.status === "Active").map((s) => s.name), required: true },
    { name: "transport", label: "Transport", type: "select", options: ["Yes", "No"] }, { name: "hostel", label: "Hostel", type: "select", options: ["Yes", "No"] },
    { name: "concession", label: "Concession", type: "select", options: ["None", "Sibling Concession", "Staff Ward", "Merit Scholarship", "EWS Concession"] },
    { name: "discountPct", label: "Discount on tuition %", type: "number", min: 0, max: 100 }, { name: "annualPayable", label: "Annual payable (₹)", type: "currency", min: 0, required: true },
    { name: "status", label: "Status", type: "select", options: ["Active", "On Hold"], required: true },
  ],
  defaults: () => ({ transport: "No", hostel: "No", concession: "None", discountPct: 0, status: "Active" }),
  prepare: (v) => { const s = C.students.getAll().find((x) => x.id === v.studentId); return { student: s?.name ?? "", classKey: s?.classKey ?? "" }; },
};

function useInvoicesConfig(pendingOnly: boolean, setReceipt: (r: Receipt) => void): ResourceConfig<Invoice> {
  return React.useMemo<ResourceConfig<Invoice>>(() => ({
    key: pendingOnly ? "pending-payments" : "invoices", title: pendingOnly ? "Pending Payments" : "Invoices", singular: "Invoice", source: C.invoices,
    description: pendingOnly ? "Open invoices with an outstanding balance. Send reminders or collect directly." : "All fee invoices raised this session. Use the row menu to collect a payment.",
    searchFields: ["invoiceNo", "student", "classKey", "title"], filters: [{ key: "classKey", label: "Class" }, { key: "title", label: "Term" }, ...(pendingOnly ? [] : [{ key: "status" as const, label: "Status" }])],
    tabs: pendingOnly ? [{ label: "All pending", where: (r) => r.balance > 0 }, { label: "Overdue", where: (r) => r.balance > 0 && r.status === "Overdue" }, { label: "Partial", where: (r) => r.balance > 0 && r.paid > 0 }, { label: "Not started", where: (r) => r.balance > 0 && r.paid === 0 }] : [{ label: "All", where: () => true }, { label: "Paid", where: (r) => r.status === "Paid" }, { label: "Partial", where: (r) => r.status === "Partial" }, { label: "Pending", where: (r) => r.status === "Pending" }, { label: "Overdue", where: (r) => r.status === "Overdue" }],
    allowCreate: !pendingOnly, allowEdit: !pendingOnly, allowDelete: !pendingOnly, initialSort: pendingOnly ? { key: "balance", dir: "desc" } : { key: "dueDate", dir: "desc" }, createLabel: "Create invoice",
    stats: (rows) => { const open = rows.filter((r) => r.balance > 0); return [{ label: "Billed", value: formatCompactCurrency(sum(rows.map((r) => r.amount))), foot: `${rows.length} invoices` }, { label: "Collected", value: formatCompactCurrency(sum(rows.map((r) => r.paid))), foot: `${pct(sum(rows.map((r) => r.paid)), sum(rows.map((r) => r.amount)))}% of billed` }, { label: "Outstanding", value: formatCompactCurrency(sum(open.map((r) => r.balance))), foot: `${open.length} open invoices` }, { label: "Overdue", value: open.filter((r) => r.status === "Overdue").length, foot: formatCompactCurrency(sum(open.filter((r) => r.status === "Overdue").map((r) => r.balance))) }]; },
    columns: [
      col.text("invoiceNo", "Invoice", { cell: (r) => <div><div className="num font-medium">{r.invoiceNo}</div><div className="text-[11.5px] text-muted-foreground">{r.title}</div></div> }),
      col.text("student", "Student", { cell: (r) => <PersonCell name={r.student} sub={r.classKey} size={28} /> }), col.date("dueDate", "Due", { hideBelow: "md" }), col.money("amount", "Amount", { hideBelow: "md" }), col.money("balance", "Balance"), col.status("status"),
    ],
    fields: [
      { name: "studentId", label: "Student", type: "select", options: studentOpts, required: true, full: true, readOnlyOnEdit: true }, { name: "title", label: "Invoice title", required: true, full: true, placeholder: "Term 3 Fee · 2026-27" },
      { name: "amount", label: "Amount (₹)", type: "currency", min: 1, required: true }, { name: "issueDate", label: "Issue date", type: "date", required: true }, { name: "dueDate", label: "Due date", type: "date", required: true },
      { name: "status", label: "Status", type: "select", options: ["Pending", "Partial", "Paid", "Overdue"], required: true },
    ],
    defaults: () => ({ issueDate: TODAY, status: "Pending" }),
    prepare: (v, mode, ex) => { const s = C.students.getAll().find((x) => x.id === (v.studentId ?? ex?.studentId)); const paid = ex?.paid ?? 0; return { student: s?.name ?? ex?.student ?? "", classKey: s?.classKey ?? ex?.classKey ?? "", paid, discount: 0, balance: Number(v.amount) - paid, ...(mode === "create" ? { invoiceNo: `INV-26-${1000 + C.invoices.getAll().length + 1}` } : {}) }; },
    rowActions: () => [
      { label: "Collect payment", icon: Wallet, hidden: (r) => r.balance === 0, onSelect: (r) => { const x = collectPayment(r.id, r.balance, "UPI", "Manoj Agarwal"); if (x) { setReceipt(x); toast.success(`${formatCurrency(x.amount)} collected from ${r.student}`, { description: x.receiptNo }); } } },
      { label: "Send reminder", icon: Bell, hidden: (r) => r.balance === 0, onSelect: (r) => { C.messages.create({ channel: "SMS", subject: "Fee reminder", body: `Dear Parent, ${formatCurrency(r.balance)} is pending for ${r.student}.`, audience: r.student, recipients: 1, sentBy: "Manoj Agarwal", sentAt: `${TODAY}T11:00:00`, deliveredPct: 100, status: "Sent" } as never); toast.success(`Reminder sent for ${r.student}`, { description: "Logged in Communication → SMS (simulated)" }); } },
    ],
    toolbarExtra: pendingOnly ? <ToolButton icon={Bell} onClick={() => { const ov = C.invoices.getAll().filter((i) => i.balance > 0 && i.status === "Overdue"); C.messages.create({ channel: "SMS", subject: "Overdue fee reminder", body: "Dear Parent, Term 2 fee is overdue. Please pay at the earliest.", audience: "Parents with overdue fees", recipients: ov.length, sentBy: "Manoj Agarwal", sentAt: `${TODAY}T11:05:00`, deliveredPct: 97, status: "Sent" } as never); toast.success(`Reminders queued for ${ov.length} overdue invoices`, { description: "Simulated SMS broadcast, nothing is actually sent." }); }}>Remind all overdue</ToolButton> : undefined,
  }), [pendingOnly, setReceipt]);
}
function InvoicesPage({ pending }: { pending?: boolean }) {
  const [receipt, setReceipt] = React.useState<Receipt | null>(null);
  const cfg = useInvoicesConfig(!!pending, setReceipt);
  return <><Resource config={cfg} /><ReceiptDialog receipt={receipt} onClose={() => setReceipt(null)} /></>;
}

const discountsConfig: ResourceConfig<Discount> = {
  key: "discounts", title: "Discounts", singular: "Discount", source: C.discounts, description: "Concession rules applied during fee assignment.", searchFields: ["name", "criteria", "appliesTo"],
  filters: [{ key: "type", label: "Type" }, { key: "status", label: "Status" }], statusKey: "status", statusOptions: ["Active", "Inactive"],
  columns: [col.text("name", "Discount", { cell: (r) => <div><div className="font-medium">{r.name}</div><div className="text-[11.5px] text-muted-foreground">{r.criteria}</div></div> }), col.text("value", "Value", { sortValue: (r) => r.value, cell: (r) => <span className="num">{r.type === "Percentage" ? `${r.value}%` : formatCurrency(r.value)}</span> }), col.text("appliesTo", "Applies to", { hideBelow: "md" }), col.date("validTill", "Valid till", { hideBelow: "lg" }), col.num("beneficiaries", "Beneficiaries", { hideBelow: "md" }), col.status("status")],
  fields: [{ name: "name", label: "Discount name", required: true, full: true }, { name: "type", label: "Type", type: "select", options: ["Percentage", "Flat"], required: true }, { name: "value", label: "Value", type: "number", min: 0, required: true, validate: (v, f) => (f.type === "Percentage" && Number(v) > 100 ? "Percentage cannot exceed 100" : undefined) }, { name: "appliesTo", label: "Applies to", required: true }, { name: "validTill", label: "Valid till", type: "date", required: true }, { name: "criteria", label: "Eligibility criteria", type: "textarea", required: true }, { name: "status", label: "Status", type: "select", options: ["Active", "Inactive"], required: true }],
  defaults: () => ({ type: "Percentage", status: "Active", beneficiaries: 0 }),
};

const scholarshipsConfig: ResourceConfig<Scholarship> = {
  key: "scholarships", title: "Scholarships", singular: "Scholarship", source: C.scholarships, description: "Merit, need and government-backed scholarship programmes.", searchFields: ["name", "provider", "criteria"], filters: [{ key: "provider", label: "Provider" }, { key: "status", label: "Status" }],
  statusKey: "status", statusOptions: ["Open", "Awarded", "Closed"],
  columns: [col.text("name", "Scholarship", { cell: (r) => <div><div className="font-medium">{r.name}</div><div className="text-[11.5px] text-muted-foreground">{r.provider} · {r.coverage}</div></div> }), col.text("criteria", "Criteria", { hideBelow: "lg", cell: (r) => <span className="line-clamp-1 max-w-[260px] text-muted-foreground">{r.criteria}</span> }), col.num("recipients", "Recipients"), col.text("awarded", "Budget used", { hideBelow: "md", sortValue: (r) => r.awarded, cell: (r) => r.budget ? <div className="flex w-32 items-center gap-2"><ProgressBar value={pct(r.awarded, r.budget)} tone="info" /><span className="num text-[12px]">{pct(r.awarded, r.budget)}%</span></div> : <span className="text-muted-foreground">External</span> }), col.status("status")],
  fields: [{ name: "name", label: "Scholarship name", required: true, full: true }, { name: "provider", label: "Provider", required: true }, { name: "coverage", label: "Coverage", required: true }, { name: "criteria", label: "Eligibility", type: "textarea", required: true }, { name: "budget", label: "Budget (₹)", type: "currency", min: 0 }, { name: "awarded", label: "Awarded so far (₹)", type: "currency", min: 0 }, { name: "recipients", label: "Recipients", type: "number", min: 0 }, { name: "status", label: "Status", type: "select", options: ["Open", "Awarded", "Closed"], required: true }],
  defaults: () => ({ status: "Open", budget: 0, awarded: 0, recipients: 0, provider: "Institution" }),
};

function ReceiptsPage() {
  const [sel, setSel] = React.useState<Receipt | null>(null);
  const cfg = React.useMemo<ResourceConfig<Receipt>>(() => ({
    key: "receipts", title: "Receipts", singular: "Receipt", source: C.receipts, description: "Every payment received. Open a receipt to print it.", searchFields: ["receiptNo", "student", "invoiceNo", "reference"], filters: [{ key: "mode", label: "Mode" }, { key: "collectedBy", label: "Collected by" }, { key: "classKey", label: "Class" }],
    initialSort: { key: "date", dir: "desc" }, allowCreate: false, allowEdit: false, onRowOpen: setSel,
    stats: (rows) => [{ label: "Receipts", value: rows.length }, { label: "Total received", value: formatCompactCurrency(sum(rows.map((r) => r.amount))) }, { label: "Online (UPI/card/net)", value: `${pct(rows.filter((r) => ["UPI", "Card", "Net Banking"].includes(r.mode)).length, rows.length)}%` }, { label: "Today", value: formatCurrency(sum(rows.filter((r) => r.date === TODAY).map((r) => r.amount))) }],
    columns: [col.text("receiptNo", "Receipt", { cell: (r) => <span className="num font-medium">{r.receiptNo}</span> }), col.text("student", "Student", { cell: (r) => <PersonCell name={r.student} sub={r.classKey} size={28} /> }), col.date("date", "Date"), col.text("mode", "Mode", { hideBelow: "md", cell: (r) => <Pill dot={false}>{r.mode}</Pill> }), col.text("collectedBy", "Collected by", { hideBelow: "lg" }), col.money("amount", "Amount")],
    fields: [], rowActions: () => [{ label: "View / print", icon: ReceiptIcon, onSelect: setSel }],
  }), []);
  return <><Resource config={cfg} /><ReceiptDialog receipt={sel} onClose={() => setSel(null)} /></>;
}

const expensesConfig: ResourceConfig<Expense> = {
  key: "expenses", title: "Expenses", singular: "Expense", source: C.expenses, description: "Operating expenses with vouchers and approvals.", searchFields: ["voucherNo", "description", "vendor", "category"],
  filters: [{ key: "category", label: "Category" }, { key: "paymentMode", label: "Mode" }, { key: "status", label: "Status" }], statusKey: "status", statusOptions: ["Pending", "Approved", "Paid"], initialSort: { key: "date", dir: "desc" }, formWidth: "lg",
  stats: (rows) => [{ label: "Total expenses", value: formatCompactCurrency(sum(rows.map((r) => r.amount))), foot: `${rows.length} vouchers` }, { label: "Paid", value: formatCompactCurrency(sum(rows.filter((r) => r.status === "Paid").map((r) => r.amount))) }, { label: "Awaiting payment", value: formatCompactCurrency(sum(rows.filter((r) => r.status !== "Paid").map((r) => r.amount))), foot: `${rows.filter((r) => r.status !== "Paid").length} vouchers` }, { label: "Largest category", value: Object.entries(rows.reduce<Record<string, number>>((a, r) => ({ ...a, [r.category]: (a[r.category] ?? 0) + r.amount }), {})).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—" }],
  columns: [col.text("description", "Expense", { cell: (r) => <div><div className="font-medium">{r.description}</div><div className="text-[11.5px] text-muted-foreground">{r.voucherNo} · {r.vendor}</div></div> }), col.text("category", "Category", { hideBelow: "md", cell: (r) => <Pill dot={false}>{r.category}</Pill> }), col.date("date", "Date", { hideBelow: "md" }), col.text("paymentMode", "Mode", { hideBelow: "lg" }), col.money("amount", "Amount"), col.status("status")],
  fields: [{ name: "description", label: "Description", required: true, full: true }, { name: "category", label: "Category", type: "select", options: ["Utilities", "Maintenance", "Stationery", "IT & Software", "Events", "Transport Fuel", "Housekeeping", "Library", "Sports", "Security", "Insurance", "Salaries", "Other"], required: true }, { name: "vendor", label: "Vendor", required: true }, { name: "amount", label: "Amount (₹)", type: "currency", min: 1, required: true }, { name: "date", label: "Date", type: "date", required: true }, { name: "paymentMode", label: "Payment mode", type: "select", options: ["Bank Transfer", "Cheque", "UPI", "Cash"], required: true }, { name: "status", label: "Status", type: "select", options: ["Pending", "Approved", "Paid"], required: true }, { name: "approvedBy", label: "Approved by", required: true }],
  defaults: () => ({ date: TODAY, status: "Pending", approvedBy: "Dr. Sunita Rao", paymentMode: "Bank Transfer" }),
  prepare: (_v, mode) => (mode === "create" ? { voucherNo: `VCH-26-${200 + C.expenses.getAll().length}` } : {}),
};

function Reports() {
  const { rows: receipts } = useCollection(C.receipts);
  const { rows: expenses } = useCollection(C.expenses);
  const { rows: invoices } = useCollection(C.invoices);
  const months = ["2026-04", "2026-05", "2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];
  const label = (m: string) => monthShort(m);
  const flow = months.map((m) => ({ month: label(m), collected: sum(receipts.filter((r) => r.date.startsWith(m)).map((r) => r.amount)), expenses: sum(expenses.filter((e) => e.date.startsWith(m)).map((e) => e.amount)) }));
  const modes = [...new Set(receipts.map((r) => r.mode))].map((m, i) => ({ name: m, value: sum(receipts.filter((r) => r.mode === m).map((r) => r.amount)), color: SERIES[i % SERIES.length] }));
  const byClass = CLASS_NAMES.map((c) => ({ cls: c.replace("Class ", "C"), due: sum(invoices.filter((i) => i.classKey.startsWith(c + "-")).map((i) => i.balance)) }));
  const cat = Object.entries(expenses.reduce<Record<string, number>>((a, e) => ({ ...a, [e.category]: (a[e.category] ?? 0) + e.amount }), {})).map(([k, v]) => ({ category: k, amount: v })).sort((a, b) => b.amount - a.amount).slice(0, 8);
  const billed = sum(invoices.map((i) => i.amount)), coll = sum(invoices.map((i) => i.paid));
  const exp = sum(expenses.map((e) => e.amount));
  return (
    <div className="space-y-5">
      <PageHeader title="Financial Reports" description="Collections, dues and expenses for 2026-27." actions={[{ label: "Export ledger", icon: Download, onClick: () => downloadCsv("collections.csv", receipts.map((r) => ({ Receipt: r.receiptNo, Date: r.date, Student: r.student, Mode: r.mode, Amount: r.amount }))) }]} />
      <StatStrip items={[{ label: "Total billed", value: formatCompactCurrency(billed) }, { label: "Collected", value: formatCompactCurrency(coll), foot: `${pct(coll, billed)}% collection rate` }, { label: "Outstanding", value: formatCompactCurrency(billed - coll) }, { label: "Net surplus (fees − expenses)", value: formatCompactCurrency(coll - exp), foot: `Expenses ${formatCompactCurrency(exp)}` }]} />
      <div className="grid gap-5 lg:grid-cols-3">
        <Panel className="lg:col-span-2"><PanelHeader title="Monthly collections vs expenses" /><div className="p-4"><BarsChart data={flow} xKey="month" series={[{ key: "collected", label: "Collected" }, { key: "expenses", label: "Expenses", color: "var(--chart-3)" }]} fmt={formatCurrency} yFmt={formatCompactCurrency} /></div></Panel>
        <Panel><PanelHeader title="Collections by mode" /><div className="space-y-3 p-4"><Donut data={modes} fmt={formatCurrency} center={<div><div className="num text-[18px] font-semibold">{formatCompactCurrency(sum(modes.map((m) => m.value)))}</div><div className="text-[11px] text-muted-foreground">received</div></div>} /><Legend items={modes.map((m) => ({ label: m.name, color: m.color }))} /></div></Panel>
        <Panel className="lg:col-span-2"><PanelHeader title="Outstanding by class" /><div className="p-4"><BarsChart data={byClass} xKey="cls" series={[{ key: "due", label: "Outstanding", color: "var(--chart-4)" }]} fmt={formatCurrency} yFmt={formatCompactCurrency} /></div></Panel>
        <Panel><PanelHeader title="Top expense categories" /><div className="p-4"><BarsChart data={cat} xKey="category" horizontal series={[{ key: "amount", label: "Spend", color: "var(--chart-5)" }]} fmt={formatCurrency} yFmt={formatCompactCurrency} height={250} /></div></Panel>
      </div>
      <AreaTrend data={flow.map((f) => ({ month: f.month, net: f.collected - f.expenses }))} xKey="month" series={[{ key: "net", label: "Net cash flow" }]} fmt={formatCurrency} yFmt={formatCompactCurrency} height={180} />
    </div>
  );
}

const impl: ModuleImpl = {
  categories: () => <Resource config={categoriesConfig} />, structures: () => <Resource config={structuresConfig} />, "class-fees": () => <Resource config={classFeesConfig} />,
  assignments: () => <Resource config={assignmentsConfig} />, invoices: () => <InvoicesPage />, collection: () => <FeeCollection />, pending: () => <InvoicesPage pending />,
  discounts: () => <Resource config={discountsConfig} />, scholarships: () => <Resource config={scholarshipsConfig} />, receipts: ReceiptsPage, expenses: () => <Resource config={expensesConfig} />, reports: Reports,
};
export default impl;
