"use client";

import * as React from "react";
import Link from "next/link";
import { CreditCard, Mail, Phone } from "lucide-react";
import { toast } from "sonner";
import { C } from "@/data/collections";
import { useCollection } from "@/lib/store";
import { useRole } from "@/lib/role-context";
import { PERSONA_PARENT } from "@/data/people";
import { TODAY } from "@/data/seed-utils";
import { formatCurrency, formatDate, pct, sum } from "@/lib/utils";
import { EmptyState, InitialAvatar, PageHeader, Panel, PanelHeader, Pill, StatStrip, ToolButton, PersonCell } from "@/components/erp/primitives";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AcademicPanel, AttendancePanel, FeesPanel, OverviewPanel } from "../students/panels";
import { TimetableGrid } from "../academics/timetable";
import { ReceiptDialog } from "../fees/receipt";
import { collectPayment } from "../fees/actions";
import { ThreadView } from "../communication/threads";
import { computeResults } from "../exams/calc";
import type { Receipt } from "@/data/finance";
import { ChildSelect, EventsList, NoticesList } from "./common";
import type { ModuleImpl } from "../types";

function useFamily() {
  const { role } = useRole();
  const pid = (role.id === "parent" ? role.persona.entityId : PERSONA_PARENT)!;
  const { rows: parents } = useCollection(C.parents);
  const { rows: students } = useCollection(C.students);
  const parent = parents.find((p) => p.id === pid);
  const kids = students.filter((s) => s.parentId === pid);
  const [cid, setCid] = React.useState("");
  const child = kids.find((k) => k.id === cid) ?? kids[0];
  return { parent, kids, child, setCid, pid };
}

function Dashboard() {
  const { parent, kids } = useFamily();
  const { rows: att } = useCollection(C.studentAttendance);
  const { rows: inv } = useCollection(C.invoices);
  const { rows: sheets } = useCollection(C.marksheets);
  if (!parent) return <EmptyState title="Parent not found" />;
  const due = sum(inv.filter((i) => kids.some((k) => k.id === i.studentId)).map((i) => i.balance));
  return (
    <div className="space-y-5">
      <PageHeader eyebrow={formatDate(TODAY, { weekday: "long", day: "numeric", month: "long" })} title={`Welcome, ${parent.name.split(" ")[0]}`} description={`${kids.length} ${kids.length === 1 ? "child" : "children"} enrolled at Meridian Valley University.`} />
      <StatStrip items={[{ label: "Children", value: kids.length, foot: kids.map((k) => k.name.split(" ")[0]).join(", "), href: "/portal/parent/children" }, { label: "Fees outstanding", value: formatCurrency(due), foot: due ? "Pay online" : "All clear", href: "/portal/parent/fees" }, { label: "Next PTM", value: "16 Jan", foot: "Saturday · book a slot via messages", href: "/portal/parent/messages" }, { label: "Unread notices", value: 3, href: "/portal/parent/notices" }]} />
      <div className="grid gap-5 lg:grid-cols-2">
        {kids.map((k) => {
          const days = att.filter((a) => a.classKey === k.classKey && a.marks[k.id]);
          const p = pct(days.filter((d) => d.marks[k.id] === "P").length + days.filter((d) => d.marks[k.id] === "HD").length * 0.5, days.length);
          const last = sheets.filter((m) => m.studentId === k.id).pop();
          const r = last ? computeResults(sheets, last.examId, k.classKey).find((x) => x.sheet.studentId === k.id) : undefined;
          const kd = sum(inv.filter((i) => i.studentId === k.id).map((i) => i.balance));
          return (
            <Panel key={k.id} className="p-5">
              <div className="flex items-center gap-3"><InitialAvatar name={k.name} size={46} /><div className="min-w-0 flex-1"><div className="text-[15px] font-semibold">{k.name}</div><div className="text-[12px] text-muted-foreground">{k.classKey} · Roll {k.rollNo} · Class teacher {C.sections.getAll().find((s) => s.classKey === k.classKey)?.classTeacher}</div></div></div>
              <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-lg bg-surface-muted p-2.5"><dt className="text-[11px] text-muted-foreground">Attendance</dt><dd className="num text-[17px] font-semibold">{p}%</dd></div>
                <div className="rounded-lg bg-surface-muted p-2.5"><dt className="text-[11px] text-muted-foreground">{last?.examName ?? "Result"}</dt><dd className="num text-[17px] font-semibold">{r ? `${r.pct}%` : "—"}</dd></div>
                <div className="rounded-lg bg-surface-muted p-2.5"><dt className="text-[11px] text-muted-foreground">Fees due</dt><dd className="num text-[17px] font-semibold">{formatCurrency(kd)}</dd></div>
              </dl>
              <div className="mt-3 flex gap-2"><Link href="/portal/parent/performance" className="text-[12px] font-medium text-[#d94600] hover:underline">Performance →</Link><Link href="/portal/parent/attendance" className="text-[12px] font-medium text-[#d94600] hover:underline">Attendance →</Link></div>
            </Panel>
          );
        })}
      </div>
      <div className="grid gap-5 lg:grid-cols-2"><NoticesBrief /><EventsBrief /></div>
    </div>
  );
}
function NoticesBrief() { const { rows } = useCollection(C.notices); return <Panel><PanelHeader title="Latest notices" action={<Link href="/portal/parent/notices" className="text-[11.5px] text-muted-foreground hover:text-foreground">View all →</Link>} /><ul className="divide-y divide-border">{rows.filter((n) => n.status === "Published").slice(0, 4).map((n) => <li key={n.id} className="px-5 py-3"><div className="text-[13px] font-medium">{n.title}</div><div className="line-clamp-1 text-[11.5px] text-muted-foreground">{n.body}</div></li>)}</ul></Panel>; }
function EventsBrief() { const { rows } = useCollection(C.events); return <Panel><PanelHeader title="Upcoming events" action={<Link href="/portal/parent/events" className="text-[11.5px] text-muted-foreground hover:text-foreground">View all →</Link>} /><ul className="divide-y divide-border">{rows.filter((e) => e.status === "Upcoming").sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4).map((e) => <li key={e.id} className="flex items-center justify-between px-5 py-3"><div><div className="text-[13px] font-medium">{e.title}</div><div className="text-[11.5px] text-muted-foreground">{formatDate(e.date)} · {e.time}</div></div><Pill dot={false}>{e.type}</Pill></li>)}</ul></Panel>; }

function Children() {
  const { kids, child, setCid, parent } = useFamily();
  if (!child || !parent) return null;
  return (
    <div className="space-y-5">
      <PageHeader title="Children" description="Profiles of your children at the school." extra={<ChildSelect kids={kids} value={child.id} onChange={setCid} />} />
      <OverviewPanel s={child} />
      <Panel><PanelHeader title="School contacts" /><div className="flex flex-wrap gap-2 p-4"><ToolButton icon={Phone} onClick={() => toast.info("Calling is simulated", { description: "+91 11 4567 8900" })}>Call school office</ToolButton><ToolButton icon={Mail} onClick={() => toast.info("Email composer is simulated", { description: "office@mvu.edu.in" })}>Email class teacher</ToolButton></div></Panel>
    </div>
  );
}

function Wrap({ title, description, children, pick = true }: { title: string; description: string; children: (s: NonNullable<ReturnType<typeof useFamily>["child"]>) => React.ReactNode; pick?: boolean }) {
  const { kids, child, setCid } = useFamily();
  if (!child) return null;
  return <div className="space-y-5"><PageHeader title={title} description={description} extra={pick ? <ChildSelect kids={kids} value={child.id} onChange={setCid} /> : undefined} />{children(child)}</div>;
}

function Fees() {
  const { kids } = useFamily();
  const { rows: inv } = useCollection(C.invoices);
  const [pay, setPay] = React.useState<string | null>(null);
  const [mode, setMode] = React.useState<Receipt["mode"]>("UPI");
  const [receipt, setReceipt] = React.useState<Receipt | null>(null);
  const i = inv.find((x) => x.id === pay);
  const go = () => { if (!i) return; const r = collectPayment(i.id, i.balance, mode, "Online Portal"); setPay(null); if (r) { setReceipt(r); toast.success(`Payment of ${formatCurrency(r.amount)} successful`, { description: "Simulated gateway: no real money moved." }); } };
  return (
    <div className="space-y-6">
      <PageHeader title="Fee Details" description="Invoices for all your children. Online payment is simulated." />
      {kids.map((k) => <div key={k.id} className="space-y-3"><div className="text-[13px] font-semibold">{k.name} <span className="font-normal text-muted-foreground">· {k.classKey}</span></div><FeesPanel s={k} onPay={setPay} /></div>)}
      <Dialog open={!!i} onOpenChange={(o) => !o && setPay(null)}><DialogContent><DialogHeader><DialogTitle>Pay {i && formatCurrency(i.balance)}</DialogTitle><DialogDescription>{i?.student} · {i?.title}</DialogDescription></DialogHeader>
        <div className="space-y-2">{(["UPI", "Card", "Net Banking"] as const).map((m) => <label key={m} className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-[13px] ${mode === m ? "border-[#ff5500] bg-accent/50" : "border-border"}`}><input type="radio" name="pm" checked={mode === m} onChange={() => setMode(m)} className="accent-[#ff5500]" />{m}</label>)}</div>
        <p className="text-[11.5px] text-muted-foreground">Demo checkout only. No gateway is connected.</p>
        <div className="flex justify-end gap-2"><ToolButton onClick={() => setPay(null)}>Cancel</ToolButton><ToolButton variant="primary" icon={CreditCard} onClick={go}>Pay now</ToolButton></div></DialogContent></Dialog>
      <ReceiptDialog receipt={receipt} onClose={() => setReceipt(null)} />
    </div>
  );
}

function Payments() {
  const { kids } = useFamily();
  const { rows } = useCollection(C.receipts);
  const [sel, setSel] = React.useState<Receipt | null>(null);
  const mine = rows.filter((r) => kids.some((k) => k.id === r.studentId)).sort((a, b) => b.date.localeCompare(a.date));
  return (
    <div className="space-y-5">
      <PageHeader title="Payment History" description={`${mine.length} receipts · ${formatCurrency(sum(mine.map((r) => r.amount)))} paid this session`} />
      <Panel><ul className="divide-y divide-border">{mine.map((r) => <li key={r.id} className="flex flex-wrap items-center gap-3 px-5 py-3 text-[13px]"><PersonCell name={r.student} sub={`${r.receiptNo} · ${formatDate(r.date)} · ${r.mode}`} size={30} /><span className="num ml-auto font-semibold">{formatCurrency(r.amount)}</span><ToolButton onClick={() => setSel(r)}>Receipt</ToolButton></li>)}{mine.length === 0 && <li><EmptyState title="No payments yet" /></li>}</ul></Panel>
      <ReceiptDialog receipt={sel} onClose={() => setSel(null)} />
    </div>
  );
}

function Messages() {
  const { pid, parent } = useFamily();
  return <div className="space-y-5"><PageHeader title="Teacher Communication" description="Message your children's teachers directly." /><ThreadView as="Parent" filter={(t) => t.parentId === pid} defaultParentId={parent?.id} /></div>;
}

const impl: ModuleImpl = {
  index: Dashboard, children: Children,
  attendance: () => <Wrap title="Attendance" description="Daily attendance of your child.">{(s) => <AttendancePanel s={s} />}</Wrap>,
  performance: () => <Wrap title="Academic Performance" description="Exam results and progress.">{(s) => <AcademicPanel s={s} />}</Wrap>,
  timetable: () => <TimetableWrap />, fees: Fees, payments: Payments, notices: () => <NoticesList audience={["Parents"]} />, messages: Messages, events: EventsList,
};
function TimetableWrap() { const { rows } = useCollection(C.timetable); return <Wrap title="Timetable" description="Weekly class timetable.">{(s) => <Panel className="p-3 sm:p-4"><TimetableGrid entries={rows.filter((t) => t.classKey === s.classKey)} /></Panel>}</Wrap>; }
export default impl;
