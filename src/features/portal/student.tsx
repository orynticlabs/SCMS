"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, CreditCard, Printer, Upload } from "lucide-react";
import { toast } from "sonner";
import { C } from "@/data/collections";
import { useCollection } from "@/lib/store";
import { useRole } from "@/lib/role-context";
import { DAYS } from "@/data/academics";
import { submissionStatus } from "@/data/academics";
import { PERSONA_STUDENT } from "@/data/people";
import { TODAY } from "@/data/seed-utils";
import { formatCurrency, formatDate, pct } from "@/lib/utils";
import { EmptyState, PageHeader, Panel, PanelHeader, Pill, StatStrip, StatusBadge, ToolButton, PersonCell } from "@/components/erp/primitives";
import { FileDrop } from "@/components/erp/fields";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AcademicPanel, AttendancePanel, DocumentsPanel, FeesPanel, OverviewPanel, GuardiansPanel, useStudent } from "../students/panels";
import { StudentIdCard } from "../students/id-card";
import { TimetableGrid } from "../academics/timetable";
import { ReportCard } from "../exams/report-card";
import { computeResults } from "../exams/calc";
import { ReceiptDialog } from "../fees/receipt";
import { collectPayment } from "../fees/actions";
import type { Receipt } from "@/data/finance";
import { NoticesList, EventsList } from "./common";
import type { ModuleImpl } from "../types";
import { BarsChart } from "@/components/erp/charts";
import { liveFine } from "../library";
import { useAttendanceToday } from "../dashboard/widgets";

export function useMe(id?: string) {
  const { role } = useRole();
  const sid = id ?? (role.id === "student" ? role.persona.entityId : PERSONA_STUDENT)!;
  return useStudent(sid);
}

function Dashboard() {
  const s = useMe();
  const { rows: tt } = useCollection(C.timetable);
  const { rows: hw } = useCollection(C.homework);
  const { rows: sub } = useCollection(C.submissions);
  const { rows: att } = useCollection(C.studentAttendance);
  const { rows: inv } = useCollection(C.invoices);
  const { rows: exams } = useCollection(C.examSchedule);
  void useAttendanceToday;
  if (!s) return <EmptyState title="Student not found" />;
  const days = att.filter((a) => a.classKey === s.classKey && a.marks[s.id]);
  const present = days.filter((d) => d.marks[s.id] === "P").length + days.filter((d) => d.marks[s.id] === "HD").length * 0.5;
  const today = tt.filter((t) => t.classKey === s.classKey && t.day === "Tue").sort((a, b) => a.period - b.period);
  const pending = hw.filter((h) => h.classKey === s.classKey && h.status === "Active" && !sub.some((x) => x.studentId === s.id && x.itemId === h.id));
  const due = inv.filter((i) => i.studentId === s.id).reduce((a, i) => a + i.balance, 0);
  const nextExam = exams.filter((e) => e.className === s.className && e.date >= TODAY).sort((a, b) => a.date.localeCompare(b.date))[0];
  return (
    <div className="space-y-5">
      <PageHeader eyebrow={formatDate(TODAY, { weekday: "long", day: "numeric", month: "long" })} title={`Hello, ${s.name.split(" ")[0]}`} description={`${s.classKey} · Roll ${s.rollNo} · Admission ${s.admissionNo}`} />
      <StatStrip items={[
        { label: "Attendance", value: `${pct(present, days.length)}%`, foot: `Last ${days.length} school days`, href: "/portal/student/attendance" },
        { label: "Homework pending", value: pending.length, foot: pending[0] ? `Next due ${formatDate(pending.sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0].dueDate, { day: "2-digit", month: "short" })}` : "All done", href: "/portal/student/homework" },
        { label: "Next exam", value: nextExam ? formatDate(nextExam.date, { day: "2-digit", month: "short" }) : "—", foot: nextExam ? `${nextExam.subject} · ${nextExam.exam}` : "Nothing scheduled", href: "/portal/student/exams" },
        { label: "Fees due", value: formatCurrency(due), foot: due ? "Pay online" : "All clear", href: "/portal/student/fees" },
      ]} />
      <div className="grid gap-5 lg:grid-cols-3">
        <Panel className="lg:col-span-2"><PanelHeader title="Today's timetable" description="Tuesday" action={<Link href="/portal/student/timetable" className="text-[11.5px] text-muted-foreground hover:text-foreground">Full week →</Link>} />
          <ul className="divide-y divide-border">{today.map((t) => <li key={t.id} className="flex items-center gap-3 px-5 py-2.5 text-[13px]"><span className="num grid h-7 w-7 place-items-center rounded-md bg-muted text-[12px] font-semibold">P{t.period}</span><span className="flex-1 font-medium">{t.subject}</span><span className="text-muted-foreground">{t.teacher}</span><span className="num hidden text-[11.5px] text-muted-foreground sm:block">Room {t.room}</span></li>)}</ul></Panel>
        <Panel><PanelHeader title="Homework due" /><ul className="divide-y divide-border">{pending.slice(0, 5).map((h) => <li key={h.id} className="px-5 py-2.5"><div className="text-[12.5px] font-medium leading-snug">{h.title}</div><div className="text-[11.5px] text-muted-foreground">{h.subject} · due {formatDate(h.dueDate, { day: "2-digit", month: "short" })}</div></li>)}{pending.length === 0 && <li className="p-6 text-center text-[13px] text-muted-foreground">Nothing pending. Nice work!</li>}</ul></Panel>
      </div>
      <div className="grid gap-5 lg:grid-cols-2"><Panel><PanelHeader title="Recent performance" /><div className="p-4"><SubjectChart sid={s.id} /></div></Panel><div className="space-y-5"><NoticesPreview /></div></div>
    </div>
  );
}
function SubjectChart({ sid }: { sid: string }) {
  const { rows } = useCollection(C.marksheets);
  const m = rows.filter((x) => x.studentId === sid).pop();
  if (!m) return <EmptyState title="No results yet" />;
  return <BarsChart data={Object.entries(m.marks).map(([k, v]) => ({ subject: k.split(" ")[0], pct: Math.round((v / m.max) * 100) }))} xKey="subject" series={[{ key: "pct", label: "Percentage" }]} fmt={(v) => `${v}%`} height={200} />;
}
function NoticesPreview() {
  const { rows } = useCollection(C.notices);
  return <Panel><PanelHeader title="Latest notices" action={<Link href="/portal/student/notices" className="text-[11.5px] text-muted-foreground hover:text-foreground">View all →</Link>} /><ul className="divide-y divide-border">{rows.filter((n) => n.status === "Published").slice(0, 3).map((n) => <li key={n.id} className="px-5 py-3"><div className="text-[13px] font-medium">{n.title}</div><div className="line-clamp-1 text-[11.5px] text-muted-foreground">{n.body}</div></li>)}</ul></Panel>;
}

function Profile() {
  const s = useMe();
  const [card, setCard] = React.useState(false);
  if (!s) return null;
  return (
    <div className="space-y-5">
      <PageHeader title="My Profile" description="Your details as recorded by the school. Contact the office to request changes." actions={[{ label: "View ID card", icon: CreditCard, onClick: () => setCard(true) }]} />
      <OverviewPanel s={s} /><GuardiansPanel s={s} />
      <Dialog open={card} onOpenChange={setCard}><DialogContent className="w-fit max-w-[95vw]"><DialogHeader><DialogTitle>My ID card</DialogTitle><DialogDescription>Digital copy for {s.name}</DialogDescription></DialogHeader><div className="flex justify-center"><StudentIdCard s={s} /></div><div className="flex justify-end"><ToolButton variant="primary" icon={Printer} onClick={() => window.print()}>Print</ToolButton></div></DialogContent></Dialog>
    </div>
  );
}

function Attendance() { const s = useMe(); return s ? <div className="space-y-5"><PageHeader title="Attendance" description="Your daily attendance record." /><AttendancePanel s={s} /></div> : null; }
function Timetable() { const s = useMe(); const { rows } = useCollection(C.timetable); return s ? <div className="space-y-5"><PageHeader title="Timetable" description={`Weekly timetable for ${s.classKey}`} /><Panel className="p-3 sm:p-4"><TimetableGrid entries={rows.filter((t) => t.classKey === s.classKey)} /></Panel></div> : null; }

function Work({ kind }: { kind: "homework" | "assignment" }) {
  const s = useMe();
  const { rows: hw } = useCollection(C.homework);
  const { rows: asg } = useCollection(C.assignments);
  const { rows: subs } = useCollection(C.submissions);
  const [target, setTarget] = React.useState<{ id: string; title: string } | null>(null);
  const [file, setFile] = React.useState("");
  const [tab, setTab] = React.useState("pending");
  if (!s) return null;
  const items = (kind === "homework" ? hw.filter((h) => h.classKey === s.classKey) : asg.filter((a) => a.classKey === s.classKey)).map((x) => {
    const done = subs.find((y) => y.studentId === s.id && y.itemId === x.id);
    const base = submissionStatus(s.id, x.id, x.dueDate);
    const status = done ? "Submitted" : x.dueDate < TODAY ? (base === "Submitted" ? "Submitted" : "Late") : "Pending";
    return { x, status, done };
  });
  const shown = items.filter((i) => tab === "all" || (tab === "pending" ? i.status === "Pending" || i.status === "Late" : i.status === "Submitted")).sort((a, b) => a.x.dueDate.localeCompare(b.x.dueDate));
  const submit = () => {
    if (!target || !file) return toast.error("Attach a file to submit");
    C.submissions.create({ studentId: s.id, itemId: target.id, kind, file, at: TODAY });
    toast.success(`Submitted “${target.title}”`, { description: "Your teacher has been notified (simulated)." }); setTarget(null); setFile("");
  };
  return (
    <div className="space-y-5">
      <PageHeader title={kind === "homework" ? "Homework" : "Assignments"} description={kind === "homework" ? "Daily homework from your teachers." : "Projects, lab records and presentations."} extra={
        <Select value={tab} onValueChange={setTab}><SelectTrigger aria-label="Filter" className="h-9 w-[150px] text-[12.5px]"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="pending">To do</SelectItem><SelectItem value="done">Submitted</SelectItem><SelectItem value="all">All</SelectItem></SelectContent></Select>} />
      {shown.length === 0 ? <Panel><EmptyState icon={CheckCircle2} title="Nothing here" hint="You're all caught up." /></Panel> : (
        <div className="space-y-3">{shown.map(({ x, status, done }) => (
          <Panel key={x.id} className="flex flex-wrap items-center gap-3 p-4">
            <div className="min-w-0 flex-1"><div className="text-[13.5px] font-semibold leading-snug">{x.title}</div><div className="mt-0.5 text-[11.5px] text-muted-foreground">{x.subject} · {x.assignedBy} · due {formatDate(x.dueDate)}{"maxMarks" in x ? ` · ${x.maxMarks} marks` : ""}</div>{"description" in x && <p className="mt-1.5 text-[12.5px] text-muted-foreground">{x.description}</p>}{done && <div className="mt-1.5 text-[11.5px] text-muted-foreground">Submitted {formatDate(done.at)} · {done.file}</div>}</div>
            <StatusBadge value={status} tones={{ Late: "danger", Pending: "warning", Submitted: "success" }} />
            {status !== "Submitted" && <ToolButton variant="primary" icon={Upload} onClick={() => setTarget({ id: x.id, title: x.title })}>Submit</ToolButton>}
          </Panel>
        ))}</div>
      )}
      <Dialog open={!!target} onOpenChange={(o) => !o && setTarget(null)}><DialogContent><DialogHeader><DialogTitle>Submit work</DialogTitle><DialogDescription>{target?.title}</DialogDescription></DialogHeader><FileDrop id="sub-file" value={file} onChange={setFile} label="Attach your work (photo or PDF)" /><div className="flex justify-end gap-2"><ToolButton onClick={() => setTarget(null)}>Cancel</ToolButton><ToolButton variant="primary" onClick={submit}>Submit</ToolButton></div></DialogContent></Dialog>
    </div>
  );
}

function Exams() {
  const s = useMe();
  const { rows: sched } = useCollection(C.examSchedule);
  const { rows: types } = useCollection(C.examTypes);
  if (!s) return null;
  const mine = sched.filter((e) => e.className === s.className && e.date >= TODAY).sort((a, b) => a.date.localeCompare(b.date));
  return (
    <div className="space-y-5">
      <PageHeader title="Examinations" description="Upcoming papers and the examination calendar for your class." />
      <Panel><PanelHeader title="Your date sheet" description={`${s.className}`} />{mine.length === 0 ? <EmptyState title="No exams scheduled yet" /> : <ul className="divide-y divide-border">{mine.map((e) => <li key={e.id} className="flex items-center gap-3 px-5 py-3 text-[13px]"><span className="num w-28 font-medium">{formatDate(e.date, { weekday: "short", day: "2-digit", month: "short" })}</span><span className="flex-1 font-medium">{e.subject}</span><span className="num text-muted-foreground">{e.startTime}–{e.endTime}</span><span className="hidden text-muted-foreground sm:block">Room {e.room}</span><Pill dot={false}>{e.exam}</Pill></li>)}</ul>}</Panel>
      <Panel><PanelHeader title="Examination calendar" /><ul className="divide-y divide-border">{types.map((t) => <li key={t.id} className="flex items-center justify-between px-5 py-2.5 text-[13px]"><div><div className="font-medium">{t.name}</div><div className="text-[11.5px] text-muted-foreground">{formatDate(t.startDate)} – {formatDate(t.endDate)}</div></div><StatusBadge value={t.status} /></li>)}</ul></Panel>
    </div>
  );
}

function Results() {
  const s = useMe();
  const { rows: sheets } = useCollection(C.marksheets);
  const { rows: types } = useCollection(C.examTypes);
  if (!s) return null;
  const mine = types.filter((t) => sheets.some((m) => m.examId === t.id && m.studentId === s.id));
  return (
    <div className="space-y-5">
      <PageHeader title="Results" description="Marks, grade and rank for every completed examination." />
      <AcademicPanel s={s} />
      {mine.slice().reverse().map((t) => { const r = computeResults(sheets, t.id, s.classKey).find((x) => x.sheet.studentId === s.id); if (!r) return null; return (
        <Panel key={t.id}><PanelHeader title={t.name} description={`${r.total}/${r.max} · ${r.pct}% · Grade ${r.grade} · Rank ${r.rank} in ${s.classKey}`} action={<Pill tone={r.passed ? "success" : "danger"}>{r.passed ? "Pass" : "Needs support"}</Pill>} />
          <div className="grid gap-x-6 gap-y-2 p-5 text-[13px] sm:grid-cols-2 lg:grid-cols-3">{Object.entries(r.sheet.marks).map(([k, v]) => <div key={k} className="flex justify-between border-b border-border/60 pb-1.5"><span>{k}</span><span className="num font-semibold">{v}/{r.sheet.max}</span></div>)}</div></Panel>
      ); })}
    </div>
  );
}

function ReportCards() {
  const s = useMe();
  if (!s) return null;
  return <div className="space-y-5"><PageHeader title="Report Cards" description="Your consolidated report card for 2026-27." actions={[{ label: "Print / save PDF", icon: Printer, variant: "primary", onClick: () => window.print() }]} /><ReportCard s={s} /></div>;
}

function Fees() {
  const s = useMe();
  const [pay, setPay] = React.useState<string | null>(null);
  const [mode, setMode] = React.useState<Receipt["mode"]>("UPI");
  const [receipt, setReceipt] = React.useState<Receipt | null>(null);
  const { rows: inv } = useCollection(C.invoices);
  if (!s) return null;
  const i = inv.find((x) => x.id === pay);
  const go = () => { if (!i) return; const r = collectPayment(i.id, i.balance, mode, "Online Portal"); setPay(null); if (r) { setReceipt(r); toast.success(`Payment of ${formatCurrency(r.amount)} successful`, { description: "Simulated gateway: no real money moved." }); } };
  return (
    <div className="space-y-5">
      <PageHeader title="Fees" description="Invoices and online payment (simulated)." />
      <FeesPanel s={s} onPay={setPay} />
      <Dialog open={!!i} onOpenChange={(o) => !o && setPay(null)}><DialogContent><DialogHeader><DialogTitle>Pay {i && formatCurrency(i.balance)}</DialogTitle><DialogDescription>{i?.title} · {i?.invoiceNo}</DialogDescription></DialogHeader>
        <div className="space-y-2">{(["UPI", "Card", "Net Banking"] as const).map((m) => <label key={m} className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-[13px] ${mode === m ? "border-[#ff5500] bg-accent/50" : "border-border"}`}><input type="radio" name="mode" checked={mode === m} onChange={() => setMode(m)} className="accent-[#ff5500]" />{m}</label>)}</div>
        <p className="text-[11.5px] text-muted-foreground">This is a demo checkout. No payment gateway is connected and no card details are collected.</p>
        <div className="flex justify-end gap-2"><ToolButton onClick={() => setPay(null)}>Cancel</ToolButton><ToolButton variant="primary" icon={CreditCard} onClick={go}>Pay now</ToolButton></div></DialogContent></Dialog>
      <ReceiptDialog receipt={receipt} onClose={() => setReceipt(null)} />
    </div>
  );
}

function Payments() {
  const s = useMe();
  const { rows } = useCollection(C.receipts);
  const [sel, setSel] = React.useState<Receipt | null>(null);
  if (!s) return null;
  const mine = rows.filter((r) => r.studentId === s.id).sort((a, b) => b.date.localeCompare(a.date));
  return (
    <div className="space-y-5">
      <PageHeader title="Payment History" description="Receipts for every payment made." />
      <Panel>{mine.length === 0 ? <EmptyState title="No payments yet" /> : <ul className="divide-y divide-border">{mine.map((r) => <li key={r.id} className="flex flex-wrap items-center gap-3 px-5 py-3 text-[13px]"><div className="min-w-0 flex-1"><div className="num font-medium">{r.receiptNo}</div><div className="text-[11.5px] text-muted-foreground">{formatDate(r.date)} · {r.mode} · {r.invoiceNo}</div></div><span className="num font-semibold">{formatCurrency(r.amount)}</span><ToolButton onClick={() => setSel(r)}>Receipt</ToolButton></li>)}</ul>}</Panel>
      <ReceiptDialog receipt={sel} onClose={() => setSel(null)} />
    </div>
  );
}

function LibraryPage() {
  const s = useMe();
  const { rows: issues } = useCollection(C.bookIssues);
  const { rows: books } = useCollection(C.books);
  const [q, setQ] = React.useState("");
  if (!s) return null;
  const mine = issues.filter((i) => i.memberId === s.id);
  const found = q.trim() ? books.filter((b) => `${b.title} ${b.author}`.toLowerCase().includes(q.toLowerCase())).slice(0, 8) : [];
  return (
    <div className="space-y-5">
      <PageHeader title="Library" description="Your borrowed books and the school catalogue." />
      <Panel><PanelHeader title="My books" />{mine.length === 0 ? <EmptyState title="No books borrowed" /> : <ul className="divide-y divide-border">{mine.map((i) => <li key={i.id} className="flex flex-wrap items-center gap-3 px-5 py-3 text-[13px]"><div className="min-w-0 flex-1"><div className="font-medium">{i.bookTitle}</div><div className="text-[11.5px] text-muted-foreground">Issued {formatDate(i.issueDate)} · due {formatDate(i.dueDate)}</div></div>{liveFine(i) > 0 && i.status !== "Returned" && <Pill tone="danger">Fine {formatCurrency(liveFine(i))}</Pill>}<StatusBadge value={i.status === "Issued" && i.dueDate < TODAY ? "Overdue" : i.status} /></li>)}</ul>}</Panel>
      <Panel><PanelHeader title="Search the catalogue" /><div className="space-y-3 p-4"><input aria-label="Search books" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Title or author…" className="h-9 w-full max-w-sm rounded-md border border-input bg-transparent px-3 text-[13px] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" />{found.map((b) => <div key={b.id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-[13px]"><div><div className="font-medium">{b.title}</div><div className="text-[11.5px] text-muted-foreground">{b.author} · Shelf {b.shelf}</div></div><Pill tone={b.available ? "success" : "danger"}>{b.available ? `${b.available} available` : "All issued"}</Pill></div>)}</div></Panel>
    </div>
  );
}

function Documents() { const s = useMe(); return s ? <div className="space-y-5"><PageHeader title="Documents" description="Your records on file. Upload missing documents for verification." /><DocumentsPanel s={s} /></div> : null; }

const impl: ModuleImpl = {
  index: Dashboard, profile: Profile, attendance: Attendance, timetable: Timetable, homework: () => <Work kind="homework" />, assignments: () => <Work kind="assignment" />,
  exams: Exams, results: Results, "report-cards": ReportCards, fees: Fees, payments: Payments, library: LibraryPage,
  notices: () => <NoticesList audience={["Students", "Class 8"]} />, events: EventsList, documents: Documents,
};
export default impl;
export { DAYS, PersonCell };
