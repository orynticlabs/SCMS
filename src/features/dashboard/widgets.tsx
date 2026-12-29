"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowUpRight, CalendarDays, CheckCircle2, ClipboardList } from "lucide-react";
import { toast } from "sonner";
import { C } from "@/data/collections";
import { useCollection } from "@/lib/store";
import { SCHOOL_DAYS } from "@/data/attendance";
import { CLASS_NAMES } from "@/data/institution";
import { TODAY, addDays } from "@/data/seed-utils";
import { cn, formatCompactCurrency, formatCurrency, formatDate, pct, sum, timeAgo, monthShort } from "@/lib/utils";
import { Panel, PanelHeader, PersonCell, Pill, ProgressBar, StatusBadge, ToolButton, EmptyState } from "@/components/erp/primitives";
import { AreaTrend, BarsChart, Donut, Legend, LineTrend, SERIES } from "@/components/erp/charts";
import { computeResults } from "../exams/calc";

export const MONTHS_FY = ["2026-04", "2026-05", "2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];
export const monthLabel = (m: string) => monthShort(m);

function More({ href, label = "View all" }: { href: string; label?: string }) {
  return <Link href={href} className="inline-flex items-center gap-0.5 text-[11.5px] text-muted-foreground hover:text-foreground">{label}<ArrowUpRight className="h-3 w-3" /></Link>;
}

export function useAttendanceToday() {
  const { rows } = useCollection(C.studentAttendance);
  const { rows: sections } = useCollection(C.sections);
  const today = rows.filter((r) => r.date === TODAY);
  const all = today.flatMap((r) => Object.values(r.marks));
  const present = all.filter((m) => m === "P").length, half = all.filter((m) => m === "HD").length;
  return { today, all, present, absent: all.filter((m) => m === "A").length, leave: all.filter((m) => m === "L").length, half, pct: pct(present + half * 0.5, all.length), pending: sections.filter((s) => !today.some((t) => t.classKey === s.classKey)).map((s) => s.classKey), total: sections.length };
}

export function FeeTrend() {
  const { rows } = useCollection(C.receipts);
  const { rows: invoices } = useCollection(C.invoices);
  const data = MONTHS_FY.map((m) => ({ month: monthLabel(m), collected: sum(rows.filter((r) => r.date.startsWith(m)).map((r) => r.amount)) }));
  const billed = sum(invoices.map((i) => i.amount)), coll = sum(invoices.map((i) => i.paid));
  return (
    <Panel className="lg:col-span-2">
      <PanelHeader title="Fee collection" description={`${formatCompactCurrency(coll)} collected of ${formatCompactCurrency(billed)} billed (${pct(coll, billed)}%)`} action={<More href="/admin/fees/reports" label="Reports" />} />
      <div className="p-4"><AreaTrend data={data} xKey="month" series={[{ key: "collected", label: "Collected" }]} fmt={formatCurrency} yFmt={formatCompactCurrency} height={230} /></div>
    </Panel>
  );
}

export function AttendanceToday() {
  const a = useAttendanceToday();
  const data = [{ name: "Present", value: a.present, color: "var(--chart-2)" }, { name: "Half day", value: a.half, color: "var(--chart-1)" }, { name: "Leave", value: a.leave, color: "var(--chart-3)" }, { name: "Absent", value: a.absent, color: "var(--chart-4)" }];
  return (
    <Panel>
      <PanelHeader title="Today's student attendance" description={`${a.today.length} of ${a.total} classes marked`} action={<More href="/admin/attendance/students" label="Mark" />} />
      <div className="space-y-3 p-4">
        <Donut data={data} center={<div><div className="num text-[24px] font-semibold">{a.pct}%</div><div className="text-[11px] text-muted-foreground">present</div></div>} />
        <Legend items={data.map((d) => ({ label: d.name, color: d.color, value: d.value }))} />
        {a.pending.length > 0 && <div className="rounded-lg bg-warning/15 px-3 py-2 text-[12px]"><span className="font-medium">Pending: </span>{a.pending.join(", ")}</div>}
      </div>
    </Panel>
  );
}

export function AttendanceTrend({ staff = false }: { staff?: boolean }) {
  const { rows: sessions } = useCollection(C.studentAttendance);
  const { rows: days } = useCollection(C.staffAttendance);
  const data = SCHOOL_DAYS.slice(-12).map((d) => {
    const all = staff ? Object.values(days.find((x) => x.id === d)?.marks ?? {}) : sessions.filter((s) => s.date === d).flatMap((s) => Object.values(s.marks));
    return { day: formatDate(d, { day: "2-digit", month: "short" }), pct: pct(all.filter((m) => m === "P").length + all.filter((m) => m === "HD").length * 0.5, all.length) };
  }).filter((x) => x.pct > 0);
  return <Panel><PanelHeader title={staff ? "Staff attendance, last 12 days" : "Attendance trend, last 12 days"} action={<More href={staff ? "/admin/attendance/staff" : "/admin/attendance/reports"} label="Report" />} /><div className="p-4"><LineTrend data={data} xKey="day" series={[{ key: "pct", label: "Present %" }]} yDomain={[70, 100]} fmt={(v) => `${v}%`} yFmt={(v) => `${v}%`} height={210} /></div></Panel>;
}

export function AdmissionFunnel() {
  const { rows } = useCollection(C.applications);
  const stages = ["Submitted", "Under Review", "Shortlisted", "Approved", "Waitlisted", "Enrolled"].map((s) => ({ stage: s, count: rows.filter((r) => r.status === s).length }));
  return <Panel><PanelHeader title="Admission pipeline 2027-28" description={`${rows.length} applications`} action={<More href="/admin/admissions/applications" />} /><div className="p-4"><BarsChart data={stages} xKey="stage" horizontal series={[{ key: "count", label: "Applications" }]} height={230} /></div></Panel>;
}

export function Activities() {
  const { rows: receipts } = useCollection(C.receipts);
  const { rows: apps } = useCollection(C.applications);
  const { rows: leaves } = useCollection(C.leaves);
  const { rows: issues } = useCollection(C.bookIssues);
  const items = [
    ...receipts.filter((r) => r.date >= addDays(TODAY, -3)).slice(0, 3).map((r) => ({ t: `${r.date}T10:00:00`, icon: "₹", text: <><b>{formatCurrency(r.amount)}</b> received from {r.student}</>, sub: r.receiptNo })),
    ...apps.slice(0, 3).map((a) => ({ t: `${a.appliedOn}T09:00:00`, icon: "A", text: <>New application: <b>{a.applicant}</b> for {a.classApplying}</>, sub: a.applicationNo })),
    ...leaves.filter((l) => l.status === "Pending").slice(0, 2).map((l) => ({ t: `${l.appliedOn}T09:00:00`, icon: "L", text: <><b>{l.employee}</b> requested {l.days} day leave</>, sub: l.type })),
    ...issues.slice(0, 2).map((i) => ({ t: `${i.issueDate}T11:00:00`, icon: "B", text: <>“{i.bookTitle}” issued to <b>{i.memberName}</b></>, sub: "Library" })),
  ].sort((a, b) => b.t.localeCompare(a.t)).slice(0, 7);
  return (
    <Panel>
      <PanelHeader title="Recent activity" />
      <ul className="divide-y divide-border">{items.map((x, i) => <li key={i} className="flex items-start gap-3 px-5 py-2.5"><span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-muted text-[11px] font-semibold text-muted-foreground">{x.icon}</span><div className="min-w-0 text-[12.5px]"><div className="leading-snug">{x.text}</div><div className="text-[11px] text-muted-foreground">{x.sub} · {timeAgo(x.t)}</div></div></li>)}</ul>
    </Panel>
  );
}

export function UpcomingExams({ limit = 5 }: { limit?: number }) {
  const { rows } = useCollection(C.examTypes);
  const { rows: sched } = useCollection(C.examSchedule);
  const up = rows.filter((e) => e.endDate >= TODAY).sort((a, b) => a.startDate.localeCompare(b.startDate)).slice(0, limit);
  return (
    <Panel>
      <PanelHeader title="Upcoming examinations" action={<More href="/admin/exams/schedule" />} />
      <ul className="divide-y divide-border">{up.map((e) => { const days = Math.round((new Date(e.startDate).getTime() - new Date(TODAY).getTime()) / 86400000); return (
        <li key={e.id} className="flex items-center gap-3 px-5 py-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-accent text-center text-[#d94600]"><ClipboardList className="h-4 w-4" /></span><div className="min-w-0 flex-1"><div className="truncate text-[13px] font-medium">{e.name}</div><div className="text-[11.5px] text-muted-foreground">{formatDate(e.startDate)} – {formatDate(e.endDate)} · {sched.filter((s) => s.exam === e.name).length} papers</div></div><Pill tone={days < 21 ? "warning" : "info"}>in {days}d</Pill></li>
      ); })}{up.length === 0 && <EmptyState title="No upcoming exams" />}</ul>
    </Panel>
  );
}

export function UpcomingEvents({ limit = 5, href = "/admin/communication/events" }: { limit?: number; href?: string }) {
  const { rows } = useCollection(C.events);
  const up = rows.filter((e) => e.status !== "Completed" && e.status !== "Cancelled").sort((a, b) => a.date.localeCompare(b.date)).slice(0, limit);
  return (
    <Panel>
      <PanelHeader title="Upcoming events" action={<More href={href} />} />
      <ul className="divide-y divide-border">{up.map((e) => { const d = new Date(`${e.date}T12:00:00`); return (
        <li key={e.id} className="flex items-center gap-3 px-5 py-3"><div className="w-10 shrink-0 rounded-lg border border-border text-center"><div className="bg-muted py-0.5 text-[9.5px] font-semibold uppercase text-muted-foreground">{monthShort(e.date)}</div><div className="num py-0.5 text-[14px] font-semibold">{d.getDate()}</div></div><div className="min-w-0 flex-1"><div className="truncate text-[13px] font-medium">{e.title}</div><div className="truncate text-[11.5px] text-muted-foreground">{e.time} · {e.venue}</div></div><Pill dot={false}>{e.type}</Pill></li>
      ); })}</ul>
    </Panel>
  );
}

export function Alerts() {
  const { rows } = useCollection(C.notifications);
  const unread = rows.filter((n) => !n.read);
  const tone = { info: "text-info", success: "text-success", warning: "text-[oklch(0.6_0.14_70)]", danger: "text-destructive" } as const;
  return (
    <Panel>
      <PanelHeader title="Needs attention" description={`${unread.length} unread`} action={<More href="/admin/communication/notifications" />} />
      <ul className="divide-y divide-border">{rows.slice(0, 5).map((n) => (
        <li key={n.id}><Link href={n.href} className="flex items-start gap-3 px-5 py-2.5 hover:bg-surface-muted"><AlertTriangle className={cn("mt-0.5 h-4 w-4 shrink-0", tone[n.type])} /><div className="min-w-0"><div className={cn("text-[12.5px] leading-snug", !n.read && "font-semibold")}>{n.title}</div><div className="line-clamp-1 text-[11.5px] text-muted-foreground">{n.body}</div></div></Link></li>
      ))}</ul>
    </Panel>
  );
}

export function NoticesWidget({ href = "/admin/communication/notices" }: { href?: string }) {
  const { rows } = useCollection(C.notices);
  const list = rows.filter((n) => n.status === "Published").sort((a, b) => (b.pinned === "Yes" ? 1 : 0) - (a.pinned === "Yes" ? 1 : 0) || b.date.localeCompare(a.date)).slice(0, 4);
  return <Panel><PanelHeader title="Latest notices" action={<More href={href} />} /><ul className="divide-y divide-border">{list.map((n) => <li key={n.id} className="px-5 py-3"><div className="flex items-center gap-2"><span className="truncate text-[13px] font-medium">{n.title}</span>{n.pinned === "Yes" && <Pill tone="brand" dot={false}>Pinned</Pill>}</div><div className="mt-0.5 line-clamp-1 text-[11.5px] text-muted-foreground">{n.body}</div></li>)}</ul></Panel>;
}

export function LeaveApprovals() {
  const { rows } = useCollection(C.leaves);
  const pending = rows.filter((l) => l.status === "Pending").slice(0, 5);
  return (
    <Panel>
      <PanelHeader title="Leave approvals" description={`${rows.filter((l) => l.status === "Pending").length} pending`} action={<More href="/admin/hr/leave-requests" />} />
      {pending.length === 0 ? <EmptyState icon={CheckCircle2} title="All caught up" /> : <ul className="divide-y divide-border">{pending.map((l) => (
        <li key={l.id} className="flex items-center gap-3 px-5 py-2.5"><PersonCell name={l.employee} sub={`${l.type} · ${formatDate(l.from, { day: "2-digit", month: "short" })} (${l.days}d)`} size={28} /><div className="ml-auto flex gap-1.5"><ToolButton onClick={() => { C.leaves.update(l.id, { status: "Rejected" }); toast.success("Leave rejected"); }}>Reject</ToolButton><ToolButton variant="primary" onClick={() => { C.leaves.update(l.id, { status: "Approved" }); toast.success(`Approved leave for ${l.employee}`); }}>Approve</ToolButton></div></li>
      ))}</ul>}
    </Panel>
  );
}

export function PerformanceByClass() {
  const { rows } = useCollection(C.marksheets);
  const all = computeResults(rows, "ex_ut2");
  const data = CLASS_NAMES.map((c) => { const r = all.filter((x) => x.sheet.classKey.startsWith(c + "-")); return { cls: c.replace("Class ", "C"), avg: r.length ? Math.round((r.reduce((a, x) => a + x.pct, 0) / r.length) * 10) / 10 : 0 }; }).filter((x) => x.avg);
  return <Panel><PanelHeader title="Average score by class" description="Unit Test 2" action={<More href="/admin/exams/analytics" label="Analytics" />} /><div className="p-4"><BarsChart data={data} xKey="cls" series={[{ key: "avg", label: "Average %", color: "var(--chart-5)" }]} fmt={(v) => `${v}%`} height={210} /></div></Panel>;
}

export function ComplaintsWidget() {
  const { rows } = useCollection(C.complaints);
  const open = rows.filter((c) => c.status !== "Resolved").slice(0, 5);
  return <Panel><PanelHeader title="Open grievances" description={`${rows.filter((c) => c.status !== "Resolved").length} unresolved`} action={<More href="/admin/records/complaints" />} /><ul className="divide-y divide-border">{open.map((c) => <li key={c.id} className="flex items-center gap-3 px-5 py-2.5"><div className="min-w-0 flex-1"><div className="truncate text-[12.5px] font-medium">{c.subject}</div><div className="text-[11.5px] text-muted-foreground">{c.ticketNo} · {c.category}</div></div><StatusBadge value={c.status} /></li>)}</ul></Panel>;
}

export function Compliance() {
  const { rows: v } = useCollection(C.vehicles);
  const { rows: d } = useCollection(C.drivers);
  const items = [
    ...v.map((x) => ({ k: `${x.regNo} insurance`, date: x.insuranceExpiry })), ...v.map((x) => ({ k: `${x.regNo} fitness`, date: x.fitnessExpiry })), ...d.map((x) => ({ k: `${x.name} licence`, date: x.licenseExpiry })),
  ].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6);
  return <Panel><PanelHeader title="Compliance expiries" action={<More href="/admin/transport/vehicles" />} /><ul className="divide-y divide-border">{items.map((i) => { const left = Math.round((new Date(i.date).getTime() - new Date(TODAY).getTime()) / 86400000); return <li key={i.k} className="flex items-center justify-between px-5 py-2.5 text-[12.5px]"><span>{i.k}</span><Pill tone={left < 0 ? "danger" : left < 45 ? "warning" : "success"}>{left < 0 ? `Expired ${-left}d` : `${left}d left`}</Pill></li>; })}</ul></Panel>;
}

export function RouteLoad() {
  const { rows } = useCollection(C.routes);
  const { rows: al } = useCollection(C.transportAllocations);
  const { rows: veh } = useCollection(C.vehicles);
  const data = rows.map((r) => ({ route: r.code, students: al.filter((a) => a.route === r.name).length, seats: veh.find((v) => v.regNo === r.vehicle)?.capacity ?? 0 }));
  return <Panel className="lg:col-span-2"><PanelHeader title="Route load vs seats" action={<More href="/admin/transport/routes" />} /><div className="p-4"><BarsChart data={data} xKey="route" series={[{ key: "students", label: "Students" }, { key: "seats", label: "Seats", color: "var(--chart-1)" }]} height={220} /></div></Panel>;
}

export function RecentReceipts() {
  const { rows } = useCollection(C.receipts);
  const list = [...rows].sort((a, b) => b.date.localeCompare(a.date) || b.receiptNo.localeCompare(a.receiptNo)).slice(0, 6);
  return <Panel><PanelHeader title="Recent receipts" action={<More href="/admin/fees/receipts" />} /><ul className="divide-y divide-border">{list.map((r) => <li key={r.id} className="flex items-center justify-between gap-3 px-5 py-2.5"><PersonCell name={r.student} sub={`${r.receiptNo} · ${r.mode}`} size={28} /><span className="num text-[13px] font-semibold">{formatCurrency(r.amount)}</span></li>)}</ul></Panel>;
}

export function PaymentModes() {
  const { rows } = useCollection(C.receipts);
  const modes = [...new Set(rows.map((r) => r.mode))].map((m, i) => ({ name: m, value: sum(rows.filter((r) => r.mode === m).map((r) => r.amount)), color: SERIES[i % SERIES.length] }));
  return <Panel><PanelHeader title="Collections by mode" /><div className="space-y-3 p-4"><Donut data={modes} fmt={formatCurrency} /><Legend items={modes.map((m) => ({ label: m.name, color: m.color }))} /></div></Panel>;
}

export function OverdueList() {
  const { rows } = useCollection(C.invoices);
  const list = rows.filter((i) => i.status === "Overdue").sort((a, b) => b.balance - a.balance).slice(0, 6);
  return <Panel><PanelHeader title="Largest overdue invoices" description={`${rows.filter((i) => i.status === "Overdue").length} overdue in total`} action={<More href="/admin/fees/pending" />} /><ul className="divide-y divide-border">{list.map((i) => <li key={i.id} className="flex items-center justify-between gap-3 px-5 py-2.5"><PersonCell name={i.student} sub={`${i.classKey} · due ${formatDate(i.dueDate, { day: "2-digit", month: "short" })}`} size={28} /><span className="num text-[13px] font-semibold text-destructive">{formatCurrency(i.balance)}</span></li>)}</ul></Panel>;
}

export function VisitorsToday() {
  const { rows } = useCollection(C.visitors);
  const list = rows.filter((v) => v.date === TODAY || v.status === "Checked In").slice(0, 6);
  return <Panel><PanelHeader title="Visitors today" action={<More href="/admin/records/visitors" />} /><ul className="divide-y divide-border">{list.map((v) => <li key={v.id} className="flex items-center justify-between gap-3 px-5 py-2.5"><PersonCell name={v.visitor} sub={`${v.purpose} · ${v.meeting}`} size={28} /><StatusBadge value={v.status} /></li>)}{list.length === 0 && <li className="p-6 text-center text-[13px] text-muted-foreground">No visitors yet today.</li>}</ul></Panel>;
}

export function FollowUps() {
  const { rows } = useCollection(C.enquiries);
  const list = rows.filter((e) => e.followUp <= TODAY && !["Converted", "Closed"].includes(e.status)).slice(0, 6);
  return <Panel><PanelHeader title="Follow-ups due" description={`${list.length} enquiries`} action={<More href="/admin/admissions/enquiries" />} /><ul className="divide-y divide-border">{list.map((e) => <li key={e.id} className="flex items-center justify-between gap-3 px-5 py-2.5"><PersonCell name={e.studentName} sub={`${e.classApplying} · ${e.phone}`} size={28} /><StatusBadge value={e.status} /></li>)}{list.length === 0 && <li className="p-6 text-center text-[13px] text-muted-foreground">No follow-ups due.</li>}</ul></Panel>;
}

export function EnquirySources() {
  const { rows } = useCollection(C.enquiries);
  const s = [...new Set(rows.map((e) => e.source))].map((x, i) => ({ name: x, value: rows.filter((e) => e.source === x).length, color: SERIES[i % SERIES.length] }));
  return <Panel><PanelHeader title="Enquiry sources" /><div className="space-y-3 p-4"><Donut data={s} center={<div><div className="num text-[22px] font-semibold">{rows.length}</div><div className="text-[11px] text-muted-foreground">enquiries</div></div>} /><Legend items={s.map((x) => ({ label: x.name, color: x.color, value: x.value }))} /></div></Panel>;
}

export function DemandByClass() {
  const { rows } = useCollection(C.applications);
  const classes = [...new Set(rows.map((r) => r.classApplying))];
  return <Panel className="lg:col-span-2"><PanelHeader title="Applications by class / programme" /><div className="p-4"><BarsChart data={classes.map((c) => ({ cls: c.replace("Class ", "C").replace(" - Sem 1", ""), count: rows.filter((r) => r.classApplying === c).length }))} xKey="cls" series={[{ key: "count", label: "Applications", color: "var(--chart-5)" }]} height={220} /></div></Panel>;
}

export function DeptHeadcount() {
  const { rows } = useCollection(C.employees);
  return <Panel className="lg:col-span-2"><PanelHeader title="Headcount by department" action={<More href="/admin/hr/reports" label="HR reports" />} /><div className="p-4"><BarsChart data={[...new Set(rows.map((e) => e.department))].map((d) => ({ dept: d.length > 18 ? `${d.slice(0, 16)}…` : d, count: rows.filter((e) => e.department === d).length })).sort((a, b) => b.count - a.count)} xKey="dept" horizontal series={[{ key: "count", label: "Employees" }]} height={330} /></div></Panel>;
}

export function OverdueBooks() {
  const { rows } = useCollection(C.bookIssues);
  const list = rows.filter((i) => i.status !== "Returned" && i.dueDate < TODAY).sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 6);
  return <Panel className="lg:col-span-2"><PanelHeader title="Overdue books" description={`${rows.filter((i) => i.status !== "Returned" && i.dueDate < TODAY).length} overdue`} action={<More href="/admin/library/fines" />} /><ul className="divide-y divide-border">{list.map((i) => <li key={i.id} className="flex items-center justify-between gap-3 px-5 py-2.5"><div className="min-w-0"><div className="truncate text-[13px] font-medium">{i.bookTitle}</div><div className="text-[11.5px] text-muted-foreground">{i.memberName} · due {formatDate(i.dueDate)}</div></div><Pill tone="danger">{Math.round((new Date(TODAY).getTime() - new Date(i.dueDate).getTime()) / 86400000)}d late</Pill></li>)}{list.length === 0 && <li className="p-6 text-center text-[13px] text-muted-foreground">Nothing overdue.</li>}</ul></Panel>;
}

export function PopularCategories() {
  const { rows } = useCollection(C.bookIssues);
  const { rows: books } = useCollection(C.books);
  const data = [...new Set(books.map((b) => b.category))].map((c) => ({ category: c, loans: rows.filter((i) => books.find((b) => b.id === i.bookId)?.category === c).length })).filter((x) => x.loans).sort((a, b) => b.loans - a.loans).slice(0, 6);
  return <Panel><PanelHeader title="Popular categories" /><div className="p-4"><BarsChart data={data} xKey="category" horizontal series={[{ key: "loans", label: "Loans", color: "var(--chart-2)" }]} height={220} /></div></Panel>;
}

export function Occupancy() {
  const { rows: rooms } = useCollection(C.hostelRooms);
  const { rows: res } = useCollection(C.hostelResidents);
  const { rows: b } = useCollection(C.hostelBuildings);
  const active = res.filter((r) => r.status !== "Checked Out");
  const full = rooms.filter((r) => active.filter((x) => x.roomNo === r.roomNo).length >= r.capacity && r.status !== "Maintenance").length;
  const maint = rooms.filter((r) => r.status === "Maintenance").length;
  return (
    <Panel className="lg:col-span-2">
      <PanelHeader title="Occupancy by building" action={<More href="/admin/hostel/allocation" label="Allocate" />} />
      <div className="space-y-4 p-5">{b.map((x) => { const cap = sum(rooms.filter((r) => r.building === x.name && r.status !== "Maintenance").map((r) => r.capacity)); const occ = active.filter((r) => r.building === x.name).length; return <div key={x.id}><div className="mb-1.5 flex justify-between text-[12.5px]"><span className="font-medium">{x.name}</span><span className="num text-muted-foreground">{occ} / {cap} beds · {pct(occ, cap)}%</span></div><ProgressBar value={pct(occ, cap)} tone={pct(occ, cap) > 90 ? "danger" : "success"} /></div>; })}</div>
      <div className="grid grid-cols-3 divide-x divide-border border-t border-border text-center">
        {[["Rooms", rooms.length], ["Full", full], ["Under maintenance", maint]].map(([k, v]) => <div key={k as string} className="px-3 py-3.5"><div className="num text-[18px] font-semibold">{v}</div><div className="text-[11.5px] text-muted-foreground">{k}</div></div>)}
      </div>
    </Panel>
  );
}

export function HostelFeesDue() {
  const { rows } = useCollection(C.hostelFees);
  const list = rows.filter((f) => f.status !== "Paid").slice(0, 6);
  return <Panel><PanelHeader title="Hostel fees pending" action={<More href="/admin/hostel/fees" />} /><ul className="divide-y divide-border">{list.map((f) => <li key={f.id} className="flex items-center justify-between px-5 py-2.5"><PersonCell name={f.student} size={28} /><div className="text-right"><div className="num text-[13px] font-semibold">{formatCurrency(f.amount - f.paid)}</div><StatusBadge value={f.status} /></div></li>)}</ul></Panel>;
}

export function ExamSchedulePreview() {
  const { rows } = useCollection(C.examSchedule);
  const list = rows.filter((r) => r.date >= TODAY).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 7);
  return <Panel className="lg:col-span-2"><PanelHeader title="Next papers" action={<More href="/admin/exams/schedule" />} /><ul className="divide-y divide-border">{list.map((r) => <li key={r.id} className="flex items-center gap-3 px-5 py-2.5 text-[12.5px]"><CalendarDays className="h-4 w-4 text-muted-foreground" /><span className="num w-24 text-muted-foreground">{formatDate(r.date, { day: "2-digit", month: "short" })}</span><span className="flex-1 font-medium">{r.className} · {r.subject}</span><span className="text-muted-foreground">{r.exam}</span></li>)}</ul></Panel>;
}

export function GradeSplit() {
  const { rows } = useCollection(C.marksheets);
  const res = computeResults(rows, "ex_ut2");
  const g = ["A1", "A2", "B1", "B2", "C1", "C2", "D", "E"].map((x, i) => ({ name: x, value: res.filter((r) => r.grade === x).length, color: ["var(--chart-2)", "oklch(0.7 0.14 160)", "var(--chart-1)", "oklch(0.65 0.12 250)", "var(--chart-3)", "oklch(0.75 0.13 85)", "oklch(0.65 0.17 40)", "var(--chart-4)"][i] })).filter((x) => x.value);
  return <Panel><PanelHeader title="Grade distribution" description="Unit Test 2" /><div className="space-y-3 p-4"><Donut data={g} /><Legend items={g.map((x) => ({ label: x.name, color: x.color, value: x.value }))} /></div></Panel>;
}

export function AtRiskStudents() {
  const { rows } = useCollection(C.marksheets);
  const { rows: st } = useCollection(C.students);
  const list = computeResults(rows, "ex_ut2").filter((r) => !r.passed).slice(0, 6);
  return <Panel><PanelHeader title="Students needing support" description="Failed at least one subject in Unit Test 2" action={<More href="/admin/exams/results" />} /><ul className="divide-y divide-border">{list.map((r) => { const s = st.find((x) => x.id === r.sheet.studentId); return <li key={r.sheet.id} className="flex items-center justify-between gap-3 px-5 py-2.5"><PersonCell name={s?.name ?? ""} sub={s?.classKey} size={28} /><Pill tone="danger" dot={false} className="max-w-[55%] truncate">{r.failed.slice(0, 2).join(", ")}{r.failed.length > 2 ? ` +${r.failed.length - 2}` : ""}</Pill></li>; })}</ul></Panel>;
}

export function QuickActions({ actions }: { actions: { label: string; href: string; icon: React.ComponentType<{ className?: string }> }[] }) {
  return (
    <Panel className="p-4">
      <div className="mb-2.5 text-[10.5px] font-medium uppercase tracking-[0.08em] text-muted-foreground">Quick actions</div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{actions.map((a) => { const I = a.icon; return <Link key={a.label} href={a.href} className="group flex items-center gap-2.5 rounded-lg border border-border px-3 py-2.5 text-[12.5px] font-medium transition-colors hover:border-border-strong hover:bg-surface-muted"><span className="grid h-7 w-7 place-items-center rounded-md bg-accent text-[#d94600]"><I className="h-3.5 w-3.5" /></span>{a.label}</Link>; })}</div>
    </Panel>
  );
}
