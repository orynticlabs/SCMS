"use client";

import * as React from "react";
import { Download } from "lucide-react";
import { C } from "@/data/collections";
import { useCollection } from "@/lib/store";
import { CLASS_NAMES } from "@/data/institution";
import { SCHOOL_DAYS } from "@/data/attendance";
import { TODAY } from "@/data/seed-utils";
import { downloadCsv, formatDate, pct } from "@/lib/utils";
import { PageHeader, Panel, PanelHeader, PersonCell, Pill, Segmented, StatStrip, ToolButton } from "@/components/erp/primitives";
import { AreaTrend, BarsChart } from "@/components/erp/charts";
import { col } from "@/components/erp/resource-view";
import type { ResourceConfig } from "@/components/erp/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TabbedResources } from "../shared";
import type { ModuleImpl } from "../types";
import { StudentAttendanceMarker, ATT_STYLE } from "./marker";
import { StaffAttendanceMarker } from "./staff";
import type { LeaveRequest, StudentLeave } from "@/data/attendance";
import { leavesConfig } from "../staff/leaves-config";

const studentLeavesConfig: ResourceConfig<StudentLeave> = {
  key: "student-leaves", title: "Student leave records", singular: "Leave record", source: C.studentLeaves,
  description: "Leave applications submitted by parents.",
  searchFields: ["student", "classKey", "reason"], filters: [{ key: "status", label: "Status" }, { key: "classKey", label: "Class" }],
  statusKey: "status", statusOptions: ["Pending", "Approved", "Rejected"], initialSort: { key: "from", dir: "desc" },
  columns: [
    col.text("student", "Student", { cell: (r) => <PersonCell name={r.student} sub={r.classKey} size={28} /> }),
    col.date("from", "From"), col.date("to", "To"), col.text("reason", "Reason", { hideBelow: "md" }), col.text("appliedBy", "Applied by", { hideBelow: "lg" }), col.status("status"),
  ],
  fields: [
    { name: "studentId", label: "Student", type: "select", required: true, options: () => C.students.getAll().map((s) => ({ value: s.id, label: `${s.name} · ${s.classKey}` })), full: true },
    { name: "from", label: "From", type: "date", required: true }, { name: "to", label: "To", type: "date", required: true, validate: (v, f) => (String(v) < String(f.from) ? "End date is before start date" : undefined) },
    { name: "reason", label: "Reason", type: "textarea", required: true, maxLength: 200 }, { name: "status", label: "Status", type: "select", options: ["Pending", "Approved", "Rejected"], required: true },
  ],
  defaults: () => ({ status: "Pending", appliedBy: "Parent" }),
  prepare: (v) => { const s = C.students.getAll().find((x) => x.id === v.studentId); return { student: s?.name ?? "", classKey: s?.classKey ?? "" }; },
};

function Monthly() {
  const { rows: sessions } = useCollection(C.studentAttendance);
  const { rows: students } = useCollection(C.students);
  const { rows: staffDays } = useCollection(C.staffAttendance);
  const { rows: emps } = useCollection(C.employees);
  const [who, setWho] = React.useState("students");
  const [classKey, setClassKey] = React.useState("Class 8-A");
  const keys = [...new Set(students.map((s) => s.classKey))];
  const days = SCHOOL_DAYS;
  const people = who === "students" ? students.filter((s) => s.classKey === classKey).sort((a, b) => a.rollNo - b.rollNo).map((s) => ({ id: s.id, name: s.name, sub: `Roll ${s.rollNo}` })) : emps.map((e) => ({ id: e.id, name: e.name, sub: e.designation }));
  const mark = (pid: string, d: string) => who === "students" ? sessions.find((x) => x.id === `${d}|${classKey}`)?.marks[pid] : staffDays.find((x) => x.id === d)?.marks[pid];
  return (
    <div className="space-y-5">
      <PageHeader title="Monthly Attendance" description="Register view for December 2026. Each column is a school day." extra={
        <>
          <Segmented value={who} onChange={setWho} options={[{ value: "students", label: "Students" }, { value: "staff", label: "Staff" }]} />
          {who === "students" && <Select value={classKey} onValueChange={setClassKey}><SelectTrigger aria-label="Class" className="h-9 w-[150px] text-[12.5px]"><SelectValue /></SelectTrigger><SelectContent className="max-h-72">{keys.map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}</SelectContent></Select>}
        </>
      } actions={[{ label: "Export CSV", icon: Download, onClick: () => downloadCsv(`attendance-${who}-${classKey}.csv`, people.map((p) => ({ Name: p.name, ...Object.fromEntries(days.map((d) => [d.slice(5), mark(p.id, d) ?? ""])) }))) }]} />
      <Panel className="overflow-x-auto">
        <table className="w-full text-[12px]">
          <thead><tr className="border-b border-border bg-surface-muted/60 text-[10.5px] uppercase tracking-wide text-muted-foreground">
            <th className="sticky left-0 z-10 min-w-[180px] bg-surface-muted px-4 py-2.5 text-left font-medium">{who === "students" ? "Student" : "Employee"}</th>
            {days.map((d) => <th key={d} className="num w-8 px-0.5 py-2.5 text-center font-medium">{d.slice(8)}</th>)}
            <th className="px-3 py-2.5 text-right font-medium">%</th>
          </tr></thead>
          <tbody>
            {people.map((p) => {
              const ms = days.map((d) => mark(p.id, d));
              const tot = ms.filter(Boolean).length; const pr = ms.filter((m) => m === "P").length + ms.filter((m) => m === "HD").length * 0.5;
              const v = pct(pr, tot);
              return (
                <tr key={p.id} className="border-b border-border last:border-0">
                  <td className="sticky left-0 bg-surface px-4 py-1.5"><PersonCell name={p.name} sub={p.sub} size={24} /></td>
                  {ms.map((m, i) => <td key={i} className="px-0.5 py-1.5 text-center">{m ? <span className={`mx-auto grid h-5 w-6 place-items-center rounded text-[10px] font-semibold ${ATT_STYLE[m]}`}>{m}</span> : <span className="text-muted-foreground/40">·</span>}</td>)}
                  <td className="num px-3 py-1.5 text-right font-semibold"><span className={v < 85 ? "text-destructive" : ""}>{v}%</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}

function Reports() {
  const { rows: sessions } = useCollection(C.studentAttendance);
  const { rows: students } = useCollection(C.students);
  const [thresh, setThresh] = React.useState("85");
  const trend = SCHOOL_DAYS.map((d) => { const ss = sessions.filter((s) => s.date === d); const all = ss.flatMap((s) => Object.values(s.marks)); return { day: formatDate(d, { day: "2-digit", month: "short" }), pct: pct(all.filter((m) => m === "P").length + all.filter((m) => m === "HD").length * 0.5, all.length) }; }).filter((x) => x.pct > 0);
  const byClass = CLASS_NAMES.map((c) => { const ss = sessions.filter((s) => s.classKey.startsWith(c + "-")); const all = ss.flatMap((s) => Object.values(s.marks)); return { cls: c.replace("Class ", "C"), pct: pct(all.filter((m) => m === "P").length + all.filter((m) => m === "HD").length * 0.5, all.length) }; });
  const low = students.map((s) => { const ms = sessions.filter((x) => x.classKey === s.classKey).map((x) => x.marks[s.id]).filter(Boolean); const p = pct(ms.filter((m) => m === "P").length + ms.filter((m) => m === "HD").length * 0.5, ms.length); return { s, p, absent: ms.filter((m) => m === "A").length }; }).filter((x) => x.p < Number(thresh)).sort((a, b) => a.p - b.p);
  const today = sessions.filter((s) => s.date === TODAY);
  const all = today.flatMap((s) => Object.values(s.marks));
  return (
    <div className="space-y-5">
      <PageHeader title="Attendance Reports" description="School-wide trends, class comparison and students needing follow-up." actions={[{ label: "Export low-attendance list", icon: Download, onClick: () => downloadCsv("low-attendance.csv", low.map((x) => ({ Student: x.s.name, Class: x.s.classKey, "Attendance %": x.p, Absences: x.absent }))) }]} />
      <StatStrip items={[
        { label: "Present today", value: `${pct(all.filter((m) => m === "P").length + all.filter((m) => m === "HD").length * 0.5, all.length)}%`, foot: `${today.length} of ${C.sections.getAll().length} classes marked` },
        { label: "Absent today", value: all.filter((m) => m === "A").length, foot: "Unexcused absences" }, { label: "On leave today", value: all.filter((m) => m === "L").length },
        { label: `Below ${thresh}%`, value: low.length, foot: "Students needing follow-up" },
      ]} />
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel><PanelHeader title="School-wide attendance trend" description="Daily % present, last 20 school days" /><div className="p-4"><AreaTrend data={trend} xKey="day" series={[{ key: "pct", label: "Present %" }]} fmt={(v) => `${v}%`} yFmt={(v) => `${v}%`} /></div></Panel>
        <Panel><PanelHeader title="Class-wise attendance" description="Average over the period" /><div className="p-4"><BarsChart data={byClass} xKey="cls" series={[{ key: "pct", label: "Attendance %" }]} fmt={(v) => `${v}%`} yFmt={(v) => `${v}%`} /></div></Panel>
      </div>
      <Panel>
        <PanelHeader title="Students below threshold" action={<Select value={thresh} onValueChange={setThresh}><SelectTrigger aria-label="Threshold" className="h-8 w-[110px] text-[12px]"><SelectValue /></SelectTrigger><SelectContent>{["75", "80", "85", "90"].map((t) => <SelectItem key={t} value={t}>Below {t}%</SelectItem>)}</SelectContent></Select>} />
        <ul className="max-h-[360px] divide-y divide-border overflow-y-auto">
          {low.slice(0, 40).map((x) => <li key={x.s.id} className="flex items-center justify-between px-5 py-2.5"><PersonCell name={x.s.name} sub={x.s.classKey} size={28} /><div className="flex items-center gap-3"><span className="text-[12px] text-muted-foreground">{x.absent} absences</span><Pill tone={x.p < 80 ? "danger" : "warning"}>{x.p}%</Pill></div></li>)}
          {low.length === 0 && <li className="px-5 py-8 text-center text-[13px] text-muted-foreground">Everyone is above the threshold.</li>}
        </ul>
      </Panel>
    </div>
  );
}

const impl: ModuleImpl = {
  students: () => <StudentAttendanceMarker />,
  staff: () => <StaffAttendanceMarker />,
  monthly: Monthly,
  reports: Reports,
  leaves: () => <TabbedResources title="Leave Records" description="Student leave applications and staff leave requests in one place." tabs={[{ value: "students", label: "Student leaves", config: studentLeavesConfig }, { value: "staff", label: "Staff leaves", config: leavesConfig }]} />,
};
export default impl;
export type { LeaveRequest };
