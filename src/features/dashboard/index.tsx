"use client";

import * as React from "react";
import { BookOpen, CalendarCheck, ClipboardList, FileText, GraduationCap, Library, Megaphone, UserPlus, Users, Wallet, Bus, BedDouble, Receipt, Banknote, Contact, Boxes, Building2, Settings2 } from "lucide-react";
import { C } from "@/data/collections";
import { useCollection } from "@/lib/store";
import { TODAY } from "@/data/seed-utils";
import { formatCompactCurrency, formatDate, pct, sum } from "@/lib/utils";
import { PageHeader, StatStrip } from "@/components/erp/primitives";
import { useRole } from "@/lib/role-context";
import type { RoleId } from "@/lib/roles";
import * as W from "./widgets";
import { computeResults } from "../exams/calc";

function Shell({ title, sub, children, actions }: { title: string; sub: string; children: React.ReactNode; actions?: { label: string; href: string; icon?: React.ComponentType<{ className?: string }> }[] }) {
  return (
    <div className="space-y-5">
      <PageHeader eyebrow={formatDate(TODAY, { weekday: "long", day: "numeric", month: "long", year: "numeric" })} title={title} description={sub} actions={actions?.map((a, i) => ({ label: a.label, href: a.href, icon: a.icon, variant: i === 0 ? "primary" as const : "secondary" as const }))} />
      {children}
    </div>
  );
}
const Grid = ({ children, cols = 3 }: { children: React.ReactNode; cols?: 2 | 3 }) => <div className={`grid gap-5 ${cols === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2"}`}>{children}</div>;

function useCore() {
  const { rows: students } = useCollection(C.students);
  const { rows: emps } = useCollection(C.employees);
  const { rows: apps } = useCollection(C.applications);
  const { rows: invoices } = useCollection(C.invoices);
  const { rows: receipts } = useCollection(C.receipts);
  const { rows: expenses } = useCollection(C.expenses);
  return { students, emps, apps, invoices, receipts, expenses, att: W.useAttendanceToday() };
}

function SuperAdmin() {
  const { students, emps, apps, invoices, att } = useCore();
  const coll = sum(invoices.map((i) => i.paid)), billed = sum(invoices.map((i) => i.amount));
  return (
    <Shell title="Good evening, Vikram" sub="Here is how Meridian Valley is doing across academics, admissions and finance." actions={[{ label: "Add student", href: "/admin/students/directory", icon: GraduationCap }, { label: "Collect fee", href: "/admin/fees/collection", icon: Wallet }]}>
      <StatStrip items={[
        { label: "Total students", value: students.length, foot: `${students.filter((s) => s.status === "Active").length} active · ${students.filter((s) => s.gender === "Female").length} girls`, href: "/admin/students/directory", trend: { value: "4.2%", up: true } },
        { label: "Teachers & staff", value: emps.length, foot: `${emps.filter((e) => e.category === "Teaching").length} teaching · ${emps.filter((e) => e.status === "On Leave").length} on leave`, href: "/admin/staff/directory" },
        { label: "Admissions 2027-28", value: apps.length, foot: `${apps.filter((a) => ["Approved", "Enrolled"].includes(a.status)).length} approved or enrolled`, href: "/admin/admissions/applications", trend: { value: "12 new", up: true } },
        { label: "Fees collected", value: formatCompactCurrency(coll), foot: `${formatCompactCurrency(billed - coll)} pending · ${pct(coll, billed)}% collected`, href: "/admin/fees/reports" },
      ]} />
      <Grid><W.FeeTrend /><W.AttendanceToday /></Grid>
      <Grid cols={2}><W.AttendanceTrend /><W.AdmissionFunnel /></Grid>
      <Grid><W.UpcomingExams /><W.UpcomingEvents /><W.Activities /></Grid>
      <Grid><W.Alerts /><W.NoticesWidget /><W.OverdueList /></Grid>
      <W.QuickActions actions={[{ label: "Mark attendance", href: "/admin/attendance/students", icon: CalendarCheck }, { label: "Post a notice", href: "/admin/communication/notices", icon: Megaphone }, { label: "Review applications", href: "/admin/admissions/review", icon: UserPlus }, { label: "Publish website", href: "/admin/frontstore/preview", icon: FileText }]} />
      <p className="sr-only">{att.pct}</p>
    </Shell>
  );
}

function Principal() {
  const { students, emps, att } = useCore();
  const { rows: leaves } = useCollection(C.leaves);
  const { rows: sheets } = useCollection(C.marksheets);
  const res = computeResults(sheets, "ex_ut2");
  const { rows: disc } = useCollection(C.discipline);
  return (
    <Shell title="Good evening, Dr. Rao" sub="Academic performance, attendance and approvals needing your attention." actions={[{ label: "Review leave requests", href: "/admin/hr/leave-requests", icon: Users }, { label: "Exam analytics", href: "/admin/exams/analytics", icon: ClipboardList }]}>
      <StatStrip items={[
        { label: "Student attendance today", value: `${att.pct}%`, foot: `${att.absent} absent · ${att.pending.length} classes unmarked`, href: "/admin/attendance/reports" },
        { label: "School average (UT2)", value: `${Math.round((res.reduce((a, r) => a + r.pct, 0) / Math.max(1, res.length)) * 10) / 10}%`, foot: `${pct(res.filter((r) => r.passed).length, res.length)}% pass rate`, href: "/admin/exams/analytics" },
        { label: "Leave awaiting approval", value: leaves.filter((l) => l.status === "Pending").length, foot: `${emps.filter((e) => e.status === "On Leave").length} staff on leave today`, href: "/admin/hr/leave-requests" },
        { label: "Open discipline cases", value: disc.filter((d) => d.status !== "Closed").length, foot: `${students.filter((s) => s.status === "Suspended").length} suspended`, href: "/admin/records/discipline" },
      ]} />
      <Grid><W.PerformanceByClass /><W.AttendanceToday /><W.UpcomingExams limit={4} /></Grid>
      <Grid><W.LeaveApprovals /><W.AtRiskStudents /><W.UpcomingEvents /></Grid>
      <Grid cols={2}><W.AttendanceTrend /><W.NoticesWidget /></Grid>
    </Shell>
  );
}

function InstitutionAdmin() {
  const { rows: cp } = useCollection(C.complaints);
  const { rows: vis } = useCollection(C.visitors);
  const { rows: veh } = useCollection(C.vehicles);
  const { rows: certs } = useCollection(C.certificates);
  const { rows: items } = useCollection(C.invItems);
  return (
    <Shell title="Good evening, Neha" sub="Day-to-day operations: records, campus services and the school website." actions={[{ label: "Post notice", href: "/admin/communication/notices", icon: Megaphone }, { label: "Edit website", href: "/admin/frontstore/overview", icon: FileText }]}>
      <StatStrip items={[
        { label: "Open grievances", value: cp.filter((c) => c.status !== "Resolved").length, foot: `${cp.filter((c) => c.priority === "High" && c.status !== "Resolved").length} high priority`, href: "/admin/records/complaints" },
        { label: "Visitors today", value: vis.filter((v) => v.date === TODAY).length, foot: `${vis.filter((v) => v.status === "Checked In").length} inside now`, href: "/admin/records/visitors" },
        { label: "Certificate requests", value: certs.filter((c) => c.status === "Requested").length, foot: "Awaiting issue", href: "/admin/records/certificates" },
        { label: "Low-stock items", value: items.filter((i) => i.stock <= i.reorderLevel).length, foot: `${veh.filter((v) => v.status !== "Active").length} vehicle in maintenance`, href: "/admin/inventory/stock" },
      ]} />
      <Grid><W.ComplaintsWidget /><W.Compliance /><W.UpcomingEvents /></Grid>
      <Grid><W.NoticesWidget /><W.VisitorsToday /><W.Alerts /></Grid>
      <W.QuickActions actions={[{ label: "Institution profile", href: "/admin/institution/profile", icon: Building2 }, { label: "Manage inventory", href: "/admin/inventory/items", icon: Boxes }, { label: "Transport fleet", href: "/admin/transport/vehicles", icon: Bus }, { label: "Settings", href: "/admin/institution/settings", icon: Settings2 }]} />
    </Shell>
  );
}

function AdmissionOfficer() {
  const { rows: enq } = useCollection(C.enquiries);
  const { rows: apps } = useCollection(C.applications);
  const { rows: docs } = useCollection(C.admissionDocs);
  return (
    <Shell title="Good evening, Pooja" sub="Your admissions pipeline for the 2027-28 session." actions={[{ label: "Review queue", href: "/admin/admissions/review", icon: UserPlus }, { label: "Add enquiry", href: "/admin/admissions/enquiries", icon: Contact }]}>
      <StatStrip items={[
        { label: "New enquiries", value: enq.filter((e) => e.status === "New").length, foot: `${enq.length} total`, href: "/admin/admissions/enquiries" },
        { label: "Applications to review", value: apps.filter((a) => ["Submitted", "Under Review"].includes(a.status)).length, foot: `${apps.filter((a) => a.status === "Shortlisted").length} shortlisted`, href: "/admin/admissions/review" },
        { label: "Documents pending", value: docs.filter((d) => d.status === "Pending").length, foot: `${docs.filter((d) => d.status === "Rejected").length} rejected`, href: "/admin/admissions/documents" },
        { label: "Ready to enroll", value: apps.filter((a) => a.status === "Approved").length, foot: `${apps.filter((a) => a.status === "Enrolled").length} enrolled`, href: "/admin/admissions/enrollment" },
      ]} />
      <Grid><W.AdmissionFunnel /><W.EnquirySources /><W.FollowUps /></Grid>
      <Grid><W.DemandByClass /><W.UpcomingEvents limit={4} /></Grid>
    </Shell>
  );
}

function Accountant() {
  const { receipts, invoices, expenses } = useCore();
  const month = receipts.filter((r) => r.date.startsWith("2026-12"));
  const open = invoices.filter((i) => i.balance > 0);
  return (
    <Shell title="Good evening, Manoj" sub="Collections, dues and expenses at a glance." actions={[{ label: "Collect fee", href: "/admin/fees/collection", icon: Wallet }, { label: "Pending payments", href: "/admin/fees/pending", icon: Receipt }]}>
      <StatStrip items={[
        { label: "Collected today", value: formatCompactCurrency(sum(receipts.filter((r) => r.date === TODAY).map((r) => r.amount))), foot: `${receipts.filter((r) => r.date === TODAY).length} receipts`, href: "/admin/fees/receipts" },
        { label: "Collected this month", value: formatCompactCurrency(sum(month.map((r) => r.amount))), foot: "December 2026", href: "/admin/fees/reports" },
        { label: "Outstanding dues", value: formatCompactCurrency(sum(open.map((i) => i.balance))), foot: `${open.length} open invoices · ${open.filter((i) => i.status === "Overdue").length} overdue`, href: "/admin/fees/pending" },
        { label: "Expenses this month", value: formatCompactCurrency(sum(expenses.filter((e) => e.date.startsWith("2026-12")).map((e) => e.amount))), foot: `${expenses.filter((e) => e.status !== "Paid").length} vouchers unpaid`, href: "/admin/fees/expenses" },
      ]} />
      <Grid><W.FeeTrend /><W.PaymentModes /></Grid>
      <Grid cols={2}><W.OverdueList /><W.RecentReceipts /></Grid>
    </Shell>
  );
}

function HrManager() {
  const { emps } = useCore();
  const { rows: leaves } = useCollection(C.leaves);
  const { rows: pay } = useCollection(C.payroll);
  const { rows: days } = useCollection(C.staffAttendance);
  const today = Object.values(days.find((d) => d.id === TODAY)?.marks ?? {});
  const dec = pay.filter((p) => p.month === "2026-12");
  return (
    <Shell title="Good evening, Shalini" sub="Staff presence, leave approvals and payroll." actions={[{ label: "Run payroll", href: "/admin/hr/payroll", icon: Banknote }, { label: "Leave requests", href: "/admin/hr/leave-requests", icon: CalendarCheck }]}>
      <StatStrip items={[
        { label: "Staff present today", value: `${today.filter((m) => m === "P" || m === "HD").length}/${emps.length}`, foot: `${today.filter((m) => m === "L").length} on leave · ${today.filter((m) => m === "A").length} absent`, href: "/admin/attendance/staff" },
        { label: "Pending leave requests", value: leaves.filter((l) => l.status === "Pending").length, foot: "Awaiting your approval", href: "/admin/hr/leave-requests" },
        { label: "December payroll", value: formatCompactCurrency(sum(dec.map((p) => p.net))), foot: `${dec.filter((p) => p.status === "Draft").length} drafts`, href: "/admin/hr/payroll" },
        { label: "Teaching / non-teaching", value: `${emps.filter((e) => e.category === "Teaching").length} / ${emps.filter((e) => e.category !== "Teaching").length}`, href: "/admin/staff/directory" },
      ]} />
      <Grid cols={2}><W.AttendanceTrend staff /><W.LeaveApprovals /></Grid>
      <Grid><W.DeptHeadcount /><W.UpcomingEvents limit={4} /></Grid>
    </Shell>
  );
}

function Librarian() {
  const { rows: books } = useCollection(C.books);
  const { rows: issues } = useCollection(C.bookIssues);
  const open = issues.filter((i) => i.status !== "Returned");
  return (
    <Shell title="Good evening, Ramesh" sub="Circulation desk and collection health." actions={[{ label: "Issue / return", href: "/admin/library/circulation", icon: Library }, { label: "Add book", href: "/admin/library/books", icon: BookOpen }]}>
      <StatStrip items={[
        { label: "Titles in catalogue", value: books.length, foot: `${sum(books.map((b) => b.copies))} copies`, href: "/admin/library/books" },
        { label: "Currently issued", value: open.length, foot: `${issues.filter((i) => i.status === "Returned").length} returned`, href: "/admin/library/circulation" },
        { label: "Overdue", value: open.filter((i) => i.dueDate < TODAY).length, foot: "Reminders due", href: "/admin/library/fines" },
        { label: "Unavailable titles", value: books.filter((b) => b.available === 0).length, foot: "All copies on loan", href: "/admin/library/books" },
      ]} />
      <Grid><W.OverdueBooks /><W.PopularCategories /></Grid>
      <Grid cols={2}><W.NoticesWidget /><W.UpcomingEvents limit={4} /></Grid>
    </Shell>
  );
}

function TransportManager() {
  const { rows: veh } = useCollection(C.vehicles);
  const { rows: al } = useCollection(C.transportAllocations);
  const { rows: dr } = useCollection(C.drivers);
  const { rows: m } = useCollection(C.vehicleMaintenance);
  return (
    <Shell title="Good evening, Harpreet" sub="Fleet status, route load and compliance." actions={[{ label: "Allocate student", href: "/admin/transport/allocations", icon: Users }, { label: "Fleet", href: "/admin/transport/vehicles", icon: Bus }]}>
      <StatStrip items={[
        { label: "Vehicles active", value: `${veh.filter((v) => v.status === "Active").length}/${veh.length}`, foot: `${veh.filter((v) => v.status !== "Active").length} in maintenance`, href: "/admin/transport/vehicles" },
        { label: "Students on transport", value: al.length, foot: `${al.filter((a) => a.status === "Paused").length} paused`, href: "/admin/transport/allocations" },
        { label: "Drivers on duty", value: `${dr.filter((d) => d.status === "On Duty").length}/${dr.length}`, href: "/admin/transport/drivers" },
        { label: "Open maintenance", value: m.filter((x) => x.status !== "Completed").length, href: "/admin/transport/maintenance" },
      ]} />
      <Grid><W.RouteLoad /><W.Compliance /></Grid>
      <Grid cols={2}><W.NoticesWidget href="/admin/communication/notices" /><W.UpcomingEvents limit={4} /></Grid>
    </Shell>
  );
}

function HostelWarden() {
  const { rows: res } = useCollection(C.hostelResidents);
  const { rows: rooms } = useCollection(C.hostelRooms);
  const { rows: vis } = useCollection(C.hostelVisitors);
  const beds = sum(rooms.filter((r) => r.status !== "Maintenance").map((r) => r.capacity));
  const active = res.filter((r) => r.status !== "Checked Out");
  return (
    <Shell title="Good evening, Meenakshi" sub="Residents, rooms and visitors across both hostels." actions={[{ label: "Allocate room", href: "/admin/hostel/allocation", icon: BedDouble }, { label: "Visitors", href: "/admin/hostel/visitors", icon: Users }]}>
      <StatStrip items={[
        { label: "Residents", value: active.length, foot: `${active.filter((r) => r.status === "On Leave").length} on leave`, href: "/admin/hostel/residents" },
        { label: "Occupancy", value: `${pct(active.length, beds)}%`, foot: `${beds - active.length} beds free`, href: "/admin/hostel/allocation" },
        { label: "Visitors today", value: vis.filter((v) => v.date === TODAY).length, foot: `${vis.filter((v) => v.status === "Inside").length} inside`, href: "/admin/hostel/visitors" },
        { label: "Fees pending", value: res.filter((r) => r.feeStatus !== "Paid").length, href: "/admin/hostel/fees" },
      ]} />
      <Grid><W.Occupancy /><W.HostelFeesDue /></Grid>
      <Grid cols={2}><W.NoticesWidget /><W.UpcomingEvents limit={4} /></Grid>
    </Shell>
  );
}

function Receptionist() {
  const { rows: vis } = useCollection(C.visitors);
  const { rows: enq } = useCollection(C.enquiries);
  const { rows: certs } = useCollection(C.certificates);
  return (
    <Shell title="Good evening, Priya" sub="Front desk: visitors, enquiries and requests." actions={[{ label: "Register visitor", href: "/admin/records/visitors", icon: Contact }, { label: "Log enquiry", href: "/admin/admissions/enquiries", icon: UserPlus }]}>
      <StatStrip items={[
        { label: "Visitors today", value: vis.filter((v) => v.date === TODAY).length, href: "/admin/records/visitors" },
        { label: "Inside now", value: vis.filter((v) => v.status === "Checked In").length, foot: `${vis.filter((v) => v.status === "Pre-approved").length} pre-approved`, href: "/admin/records/visitors" },
        { label: "Enquiries to follow up", value: enq.filter((e) => e.followUp <= TODAY && !["Converted", "Closed"].includes(e.status)).length, href: "/admin/admissions/enquiries" },
        { label: "Certificate requests", value: certs.filter((c) => c.status === "Requested").length, href: "/admin/records/certificates" },
      ]} />
      <Grid><W.VisitorsToday /><W.FollowUps /><W.NoticesWidget /></Grid>
      <Grid cols={2}><W.UpcomingEvents /><W.Alerts /></Grid>
    </Shell>
  );
}

function ExamCoordinator() {
  const { rows: ty } = useCollection(C.examTypes);
  const { rows: sched } = useCollection(C.examSchedule);
  const { rows: sheets } = useCollection(C.marksheets);
  const res = computeResults(sheets, "ex_ut2");
  return (
    <Shell title="Good evening, Dr. Mishra" sub="Schedules, marks and results across the session." actions={[{ label: "Enter marks", href: "/admin/exams/marks", icon: ClipboardList }, { label: "Report cards", href: "/admin/exams/report-cards", icon: FileText }]}>
      <StatStrip items={[
        { label: "Upcoming exams", value: ty.filter((e) => e.endDate >= TODAY).length, foot: `${sched.filter((s) => s.date >= TODAY).length} papers scheduled`, href: "/admin/exams/schedule" },
        { label: "Exams completed", value: ty.filter((e) => e.status === "Completed").length, foot: `${sheets.length} mark sheets`, href: "/admin/exams/results" },
        { label: "Average (UT2)", value: `${Math.round((res.reduce((a, r) => a + r.pct, 0) / Math.max(1, res.length)) * 10) / 10}%`, href: "/admin/exams/analytics" },
        { label: "Students to support", value: res.filter((r) => !r.passed).length, foot: "Failed ≥ 1 subject", href: "/admin/exams/results" },
      ]} />
      <Grid cols={2}><W.PerformanceByClass /><W.GradeSplit /></Grid>
      <Grid><W.ExamSchedulePreview /><W.AtRiskStudents /></Grid>
    </Shell>
  );
}

const BY_ROLE: Partial<Record<RoleId, React.ComponentType>> = {
  "super-admin": SuperAdmin, principal: Principal, "institution-admin": InstitutionAdmin, "admission-officer": AdmissionOfficer, accountant: Accountant, "hr-manager": HrManager,
  librarian: Librarian, "transport-manager": TransportManager, "hostel-warden": HostelWarden, receptionist: Receptionist, "exam-coordinator": ExamCoordinator,
};

export default function RoleDashboard() {
  const { role } = useRole();
  const Cmp = BY_ROLE[role.id] ?? SuperAdmin;
  return <Cmp key={role.id} />;
}
export { Megaphone, Library };
