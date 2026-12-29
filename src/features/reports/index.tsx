"use client";

import { C } from "@/data/collections";
import { useCollection } from "@/lib/store";
import { formatCompactCurrency, pct, sum } from "@/lib/utils";
import { PageHeader, StatStrip } from "@/components/erp/primitives";
import * as W from "../dashboard/widgets";
import { computeResults } from "../exams/calc";
import type { ModuleImpl } from "../types";

const Grid = ({ children, cols = 3 }: { children: React.ReactNode; cols?: 2 | 3 }) => <div className={`grid gap-5 ${cols === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2"}`}>{children}</div>;

function Overview() {
  const { rows: st } = useCollection(C.students);
  const { rows: inv } = useCollection(C.invoices);
  const { rows: apps } = useCollection(C.applications);
  const { rows: emps } = useCollection(C.employees);
  const att = W.useAttendanceToday();
  return (
    <div className="space-y-5">
      <PageHeader title="Reports & Analytics" description="Leadership view across students, finance, admissions and people." />
      <StatStrip items={[{ label: "Students", value: st.length, foot: `${emps.length} staff` }, { label: "Attendance today", value: `${att.pct}%` }, { label: "Fee collection rate", value: `${pct(sum(inv.map((i) => i.paid)), sum(inv.map((i) => i.amount)))}%` }, { label: "Applications", value: apps.length }]} />
      <Grid><W.FeeTrend /><W.AttendanceToday /></Grid>
      <Grid cols={2}><W.AttendanceTrend /><W.AdmissionFunnel /></Grid>
    </div>
  );
}
function Academic() {
  const { rows } = useCollection(C.marksheets);
  const res = computeResults(rows, "ex_ut2");
  return (
    <div className="space-y-5">
      <PageHeader title="Academic Reports" description="Results, performance and students needing support." />
      <StatStrip items={[{ label: "Assessed (UT2)", value: res.length }, { label: "Average", value: `${Math.round((res.reduce((a, r) => a + r.pct, 0) / Math.max(1, res.length)) * 10) / 10}%` }, { label: "Pass rate", value: `${pct(res.filter((r) => r.passed).length, res.length)}%` }, { label: "Distinction", value: res.filter((r) => r.pct >= 75).length }]} />
      <Grid><W.PerformanceByClass /><W.GradeSplit /><W.AtRiskStudents /></Grid>
      <Grid cols={2}><W.AttendanceTrend /><W.UpcomingExams /></Grid>
    </div>
  );
}
function Finance() {
  const { rows: inv } = useCollection(C.invoices);
  const { rows: ex } = useCollection(C.expenses);
  return (
    <div className="space-y-5">
      <PageHeader title="Finance Reports" description="Collections, dues, modes and expenses." />
      <StatStrip items={[{ label: "Billed", value: formatCompactCurrency(sum(inv.map((i) => i.amount))) }, { label: "Collected", value: formatCompactCurrency(sum(inv.map((i) => i.paid))) }, { label: "Outstanding", value: formatCompactCurrency(sum(inv.map((i) => i.balance))) }, { label: "Expenses", value: formatCompactCurrency(sum(ex.map((e) => e.amount))) }]} />
      <Grid><W.FeeTrend /><W.PaymentModes /></Grid>
      <Grid cols={2}><W.OverdueList /><W.RecentReceipts /></Grid>
    </div>
  );
}
function Operations() {
  return (
    <div className="space-y-5">
      <PageHeader title="Operations Reports" description="Transport, hostel, library and compliance." />
      <Grid><W.RouteLoad /><W.Compliance /></Grid>
      <Grid><W.Occupancy /><W.OverdueBooks /></Grid>
    </div>
  );
}
const impl: ModuleImpl = { overview: Overview, academic: Academic, finance: Finance, operations: Operations };
export default impl;
