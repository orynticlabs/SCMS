"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { C } from "@/data/collections";
import { useCollection } from "@/lib/store";
import type { Employee } from "@/data/people";
import type { PayrollRow } from "@/data/finance";
import { formatCurrency, formatDate, pct } from "@/lib/utils";
import { DefList, EmptyState, InitialAvatar, Panel, PanelHeader, PersonCell, Pill, Segmented, StatStrip, StatusBadge, ToolButton } from "@/components/erp/primitives";
import { col } from "@/components/erp/resource-view";
import type { ResourceConfig } from "@/components/erp/types";
import { Resource, departmentOpts } from "../shared";
import type { ModuleImpl } from "../types";
import { departmentsConfig } from "../institution/configs";
import { StaffAttendanceMarker } from "../attendance/staff";
import { leavesConfig } from "./leaves-config";
import { StatusToggle } from "../attendance/marker";
import { SubjectsNone } from "./util";

export function useEmployeesConfig(): ResourceConfig<Employee> {
  const router = useRouter();
  return React.useMemo<ResourceConfig<Employee>>(() => ({
    key: "employees", title: "Employee Directory", singular: "Employee",
    description: "Teachers, administrators and support staff. Open a row for the full profile.",
    source: C.employees,
    searchFields: ["name", "empCode", "designation", "department", "email", "subjects"],
    filters: [{ key: "category", label: "Category" }, { key: "department", label: "Department" }, { key: "status", label: "Status" }],
    tabs: [{ label: "All", where: () => true }, { label: "Teaching", where: (e) => e.category === "Teaching" }, { label: "Non-teaching", where: (e) => e.category === "Non-Teaching" }, { label: "Administration", where: (e) => e.category === "Administration" }],
    statusKey: "status", statusOptions: ["Active", "On Leave", "Resigned"], initialSort: { key: "empCode", dir: "asc" },
    onRowOpen: (r) => router.push(`/admin/staff/profile/${r.id}`),
    createLabel: "Add employee",
    stats: (rows) => [
      { label: "Total employees", value: rows.length }, { label: "Teaching", value: rows.filter((r) => r.category === "Teaching").length },
      { label: "Non-teaching & admin", value: rows.filter((r) => r.category !== "Teaching").length }, { label: "On leave", value: rows.filter((r) => r.status === "On Leave").length, foot: "Today" },
    ],
    columns: [
      col.text("name", "Employee", { cell: (r) => <PersonCell name={r.name} sub={r.empCode} /> }),
      col.text("designation", "Designation"), col.text("department", "Department", { hideBelow: "lg" }),
      col.text("subjects", "Subjects", { hideBelow: "lg", cell: (r) => <SubjectsNone v={r.subjects} /> }),
      col.date("joiningDate", "Joined", { hideBelow: "md" }), col.text("phone", "Phone", { hideBelow: "lg", cell: (r) => <span className="num whitespace-nowrap">{r.phone}</span> }), col.status("status"),
    ],
    fields: [
      { name: "name", label: "Full name", required: true, maxLength: 60 }, { name: "gender", label: "Gender", type: "select", options: ["Male", "Female"], required: true },
      { name: "category", label: "Category", type: "select", options: ["Teaching", "Non-Teaching", "Administration"], required: true },
      { name: "department", label: "Department", type: "select", options: departmentOpts, required: true },
      { name: "designation", label: "Designation", required: true }, { name: "qualification", label: "Qualification", required: true },
      { name: "experience", label: "Experience (years)", type: "number", min: 0, max: 45, required: true },
      { name: "joiningDate", label: "Joining date", type: "date", required: true }, { name: "dob", label: "Date of birth", type: "date", required: true },
      { name: "phone", label: "Phone", type: "tel", required: true }, { name: "email", label: "Email", type: "email", required: true },
      { name: "basicSalary", label: "Basic salary (₹ / month)", type: "currency", min: 0, required: true },
      { name: "bloodGroup", label: "Blood group", type: "select", options: ["A+", "B+", "O+", "AB+", "A-", "B-", "O-", "AB-"] },
      { name: "subjects", label: "Subjects taught", help: "Comma separated", hidden: (f) => f.category !== "Teaching" },
      { name: "classTeacherOf", label: "Class teacher of", placeholder: "e.g. Class 8-A", hidden: (f) => f.category !== "Teaching" },
      { name: "address", label: "Address", type: "textarea" },
      { name: "status", label: "Status", type: "select", options: ["Active", "On Leave", "Resigned"], required: true },
    ],
    defaults: () => ({ status: "Active", category: "Teaching", gender: "Female", joiningDate: "2026-12-29", experience: 0 }),
    prepare: (v, mode, _e, all) => (mode === "create" ? { empCode: `MVU-${String(v.category)[0]}-${String(all.length + 1).padStart(3, "0")}` } : {}),
  }), [router]);
}

function Directory() { return <Resource config={useEmployeesConfig()} />; }

function Profile({ rest }: { rest: string[] }) {
  const { rows } = useCollection(C.employees);
  const { rows: payroll } = useCollection(C.payroll);
  const { rows: staffDays } = useCollection(C.staffAttendance);
  const { rows: leaves } = useCollection(C.leaves);
  const router = useRouter();
  const e = rows.find((x) => x.id === rest[0]);
  const [tab, setTab] = React.useState("overview");
  if (!e) return <EmptyState title="Employee not found" action={<ToolButton icon={ArrowLeft} onClick={() => router.push("/admin/staff/directory")}>Back to directory</ToolButton>} />;
  const att = staffDays.map((d) => d.marks[e.id]).filter(Boolean);
  const pr = payroll.filter((p) => p.empId === e.id).sort((a, b) => b.month.localeCompare(a.month));
  const lv = leaves.filter((l) => l.empId === e.id);
  return (
    <div className="space-y-5">
      <Link href="/admin/staff/directory" className="inline-flex items-center gap-1 text-[12.5px] text-muted-foreground hover:text-foreground"><ArrowLeft className="h-3.5 w-3.5" /> Employee directory</Link>
      <Panel className="flex flex-wrap items-center gap-4 p-5">
        <InitialAvatar name={e.name} size={64} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2"><h1 className="text-[22px] font-semibold tracking-tight">{e.name}</h1><StatusBadge value={e.status} /></div>
          <div className="mt-1 text-[13px] text-muted-foreground">{e.designation} · {e.department} · {e.empCode}</div>
        </div>
        <Pill tone="info" dot={false}>{e.category}</Pill>
      </Panel>
      <Segmented value={tab} onChange={setTab} options={[{ value: "overview", label: "Overview" }, { value: "quals", label: "Qualifications & joining" }, { value: "attendance", label: "Attendance" }, { value: "leave", label: "Leave" }, { value: "salary", label: "Salary" }]} />
      {tab === "overview" && <Panel><PanelHeader title="Contact & personal" /><div className="p-5"><DefList cols={3} items={[{ label: "Phone", value: e.phone }, { label: "Email", value: e.email }, { label: "Address", value: e.address }, { label: "Date of birth", value: formatDate(e.dob) }, { label: "Gender", value: e.gender }, { label: "Blood group", value: e.bloodGroup }, { label: "Subjects", value: e.subjects || "—" }, { label: "Class teacher of", value: e.classTeacherOf || "—" }]} /></div></Panel>}
      {tab === "quals" && <Panel><PanelHeader title="Qualifications & joining information" /><div className="p-5"><DefList cols={3} items={[{ label: "Qualification", value: e.qualification }, { label: "Total experience", value: `${e.experience} years` }, { label: "Joining date", value: formatDate(e.joiningDate) }, { label: "Designation", value: e.designation }, { label: "Department", value: e.department }, { label: "Employee code", value: e.empCode }]} /></div></Panel>}
      {tab === "attendance" && <StatStrip items={[{ label: "Attendance", value: `${pct(att.filter((a) => a === "P").length + att.filter((a) => a === "HD").length * 0.5, att.length)}%`, foot: `Last ${att.length} school days` }, { label: "Present", value: att.filter((a) => a === "P").length }, { label: "Absent", value: att.filter((a) => a === "A").length }, { label: "Leave / half day", value: att.filter((a) => a === "L" || a === "HD").length }]} />}
      {tab === "leave" && <Panel><PanelHeader title="Leave history" />{lv.length === 0 ? <EmptyState title="No leave requests" /> : <ul className="divide-y divide-border">{lv.map((l) => <li key={l.id} className="flex items-center justify-between gap-3 px-5 py-3 text-[13px]"><div><div className="font-medium">{l.type} · {l.days} day{l.days > 1 ? "s" : ""}</div><div className="text-[11.5px] text-muted-foreground">{formatDate(l.from)} to {formatDate(l.to)} · {l.reason}</div></div><StatusBadge value={l.status} /></li>)}</ul>}</Panel>}
      {tab === "salary" && <Panel><PanelHeader title="Salary" description={`Basic ${formatCurrency(e.basicSalary)} / month`} /><ul className="divide-y divide-border">{pr.map((p) => <li key={p.id} className="flex items-center justify-between px-5 py-3 text-[13px]"><div><div className="font-medium">{p.month}</div><div className="text-[11.5px] text-muted-foreground">Gross {formatCurrency(p.gross)} · Deductions {formatCurrency(p.pf + p.tds + p.otherDeductions)}</div></div><div className="flex items-center gap-3"><span className="num font-semibold">{formatCurrency(p.net)}</span><StatusBadge value={p.status} /></div></li>)}</ul></Panel>}
    </div>
  );
}

import type { Designation } from "@/data/collections";
const designationsConfig: ResourceConfig<Designation> = {
  key: "designations", title: "Designations", singular: "Designation",
  description: "Job titles, levels and pay bands used across the institution.",
  source: C.designations, searchFields: ["title", "department", "level"], filters: [{ key: "level", label: "Level" }, { key: "category", label: "Category" }],
  columns: [col.text("title", "Designation", { cell: (r) => <span className="font-medium">{r.title}</span> }), col.text("category", "Category", { hideBelow: "md" }), col.text("department", "Department", { hideBelow: "lg" }), col.text("level", "Level", { cell: (r) => <Pill tone={r.level === "Leadership" ? "brand" : r.level === "Senior" ? "info" : "neutral"}>{r.level}</Pill> }), col.num("headcount", "Headcount"), col.text("payBand", "Pay band", { hideBelow: "md" })],
  fields: [
    { name: "title", label: "Designation title", required: true }, { name: "category", label: "Category", type: "select", options: ["Teaching", "Non-Teaching", "Administration"], required: true },
    { name: "department", label: "Department", type: "select", options: departmentOpts, required: true }, { name: "level", label: "Level", type: "select", options: ["Leadership", "Senior", "Mid", "Entry"], required: true },
    { name: "headcount", label: "Headcount", type: "number", min: 0, default: 0 }, { name: "payBand", label: "Pay band", required: true },
  ],
};

const salaryConfig: ResourceConfig<PayrollRow> = {
  key: "salary", title: "Salary Information", singular: "Salary record", source: C.payroll,
  description: "Month-wise salary breakup for every employee. Run payroll from HR & Payroll.",
  searchFields: ["name", "designation"], filters: [{ key: "month", label: "Month" }, { key: "status", label: "Status" }],
  allowCreate: false, allowDelete: false, allowEdit: false, initialSort: { key: "month", dir: "desc" },
  tabs: [{ label: "Dec 2026", where: (r) => r.month === "2026-12" }, { label: "Nov 2026", where: (r) => r.month === "2026-11" }, { label: "Oct 2026", where: (r) => r.month === "2026-10" }],
  columns: [col.text("name", "Employee", { cell: (r) => <PersonCell name={r.name} sub={r.designation} size={28} /> }), col.money("basic", "Basic"), col.money("hra", "HRA", { hideBelow: "lg" }), col.money("gross", "Gross", { hideBelow: "md" }), col.money("net", "Net pay"), col.status("status")],
  fields: [],
  detail: (r) => <DefList items={[{ label: "Month", value: r.month }, { label: "Days paid", value: `${r.daysPaid} / ${r.workingDays}` }, { label: "Basic", value: formatCurrency(r.basic) }, { label: "HRA", value: formatCurrency(r.hra) }, { label: "DA", value: formatCurrency(r.da) }, { label: "Allowances", value: formatCurrency(r.allowances) }, { label: "Gross", value: formatCurrency(r.gross) }, { label: "PF", value: formatCurrency(r.pf) }, { label: "TDS", value: formatCurrency(r.tds) }, { label: "Other deductions", value: formatCurrency(r.otherDeductions) }, { label: "Net pay", value: formatCurrency(r.net) }, { label: "Status", value: r.status }]} />,
  detailTitle: (r) => `${r.name} · ${r.month}`,
};

const impl: ModuleImpl = {
  directory: Directory, profile: Profile,
  departments: () => <Resource config={departmentsConfig} />,
  designations: () => <Resource config={designationsConfig} />,
  attendance: () => <StaffAttendanceMarker />,
  leaves: () => <Resource config={leavesConfig} />,
  salary: () => <Resource config={salaryConfig} />,
};
export default impl;
export { StatusToggle };
