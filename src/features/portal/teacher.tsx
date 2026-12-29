"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { C } from "@/data/collections";
import { useCollection, viewSource } from "@/lib/store";
import { useRole } from "@/lib/role-context";
import { PERSONA_EMP } from "@/data/people";
import { TODAY } from "@/data/seed-utils";
import { formatDate, pct } from "@/lib/utils";
import { EmptyState, PageHeader, Panel, PanelHeader, PersonCell, Pill, StatStrip } from "@/components/erp/primitives";
import { ResourceView, col } from "@/components/erp/resource-view";
import type { ResourceConfig } from "@/components/erp/types";
import type { Student } from "@/data/people";
import { StudentAttendanceMarker } from "../attendance/marker";
import { MarksEntry } from "../exams";
import { TimetableGrid } from "../academics/timetable";
import { assignmentsConfig, homeworkConfig, lessonConfig } from "../academics";
import { leavesConfig } from "../staff/leaves-config";
import { NoticesList } from "./common";
import { NoticesWidget, UpcomingEvents } from "../dashboard/widgets";
import type { ModuleImpl } from "../types";
import { CLASS_NAMES } from "@/data/institution";

function useTeacher() {
  const { role } = useRole();
  const id = (role.id === "teacher" ? role.persona.entityId : PERSONA_EMP.teacher)!;
  const { rows: emps } = useCollection(C.employees);
  const { rows: tt } = useCollection(C.timetable);
  const { rows: sections } = useCollection(C.sections);
  const me = emps.find((e) => e.id === id);
  const mine = tt.filter((t) => t.teacher === me?.name);
  const classKeys = [...new Set([...mine.map((t) => t.classKey), ...sections.filter((s) => s.classTeacher === me?.name).map((s) => s.classKey)])].sort((a, b) => CLASS_NAMES.indexOf(a.split("-")[0] as never) - CLASS_NAMES.indexOf(b.split("-")[0] as never) || a.localeCompare(b));
  const homeClass = sections.find((s) => s.classTeacher === me?.name)?.classKey;
  return { me, id, mine, classKeys, homeClass };
}

function Dashboard() {
  const { me, mine, classKeys, homeClass } = useTeacher();
  const { rows: att } = useCollection(C.studentAttendance);
  const { rows: hw } = useCollection(C.homework);
  const { rows: leaves } = useCollection(C.leaves);
  if (!me) return <EmptyState title="Teacher not found" />;
  const today = mine.filter((t) => t.day === "Tue").sort((a, b) => a.period - b.period);
  const marked = homeClass ? att.some((a) => a.id === `${TODAY}|${homeClass}`) : true;
  const myLeaves = leaves.filter((l) => l.empId === me.id);
  return (
    <div className="space-y-5">
      <PageHeader eyebrow={formatDate(TODAY, { weekday: "long", day: "numeric", month: "long" })} title={`Good evening, ${me.name.split(" ")[0]}`} description={`${me.designation}${homeClass ? ` · Class teacher ${homeClass}` : ""}`} />
      <StatStrip items={[
        { label: "Classes today", value: today.length, foot: today[0] ? `First: ${today[0].classKey} · ${today[0].subject}` : "No periods", href: "/portal/teacher/timetable" },
        { label: "Assigned classes", value: classKeys.length, foot: `${mine.length} periods a week`, href: "/portal/teacher/classes" },
        { label: "Attendance", value: homeClass ? (marked ? "Marked" : "Pending") : "—", foot: homeClass ? `${homeClass} today` : "No class teacher role", href: "/portal/teacher/attendance" },
        { label: "Leave requests", value: myLeaves.filter((l) => l.status === "Pending").length, foot: "Awaiting approval", href: "/portal/teacher/leave" },
      ]} />
      <div className="grid gap-5 lg:grid-cols-3">
        <Panel className="lg:col-span-2"><PanelHeader title="Today's schedule" description="Tuesday" />
          <ul className="divide-y divide-border">{today.map((t) => <li key={t.id} className="flex items-center gap-3 px-5 py-2.5 text-[13px]"><span className="num grid h-7 w-7 place-items-center rounded-md bg-muted text-[12px] font-semibold">P{t.period}</span><span className="flex-1 font-medium">{t.subject}</span><Pill dot={false}>{t.classKey}</Pill><span className="num hidden text-[11.5px] text-muted-foreground sm:block">Room {t.room}</span></li>)}{today.length === 0 && <li className="p-6 text-center text-[13px] text-muted-foreground">No periods today.</li>}</ul></Panel>
        <Panel><PanelHeader title="Homework I set" action={<Link href="/portal/teacher/homework" className="text-[11.5px] text-muted-foreground hover:text-foreground">Manage →</Link>} /><ul className="divide-y divide-border">{hw.filter((h) => h.assignedBy === me.name).slice(0, 5).map((h) => <li key={h.id} className="px-5 py-2.5"><div className="text-[12.5px] font-medium leading-snug">{h.title}</div><div className="text-[11.5px] text-muted-foreground">{h.classKey} · due {formatDate(h.dueDate, { day: "2-digit", month: "short" })}</div></li>)}</ul></Panel>
      </div>
      <div className="grid gap-5 lg:grid-cols-2"><NoticesWidget href="/portal/teacher/notices" /><UpcomingEvents limit={4} href="/portal/teacher/notices" /></div>
      {homeClass && !marked && <Panel className="flex flex-wrap items-center justify-between gap-3 border-warning/60 bg-warning/10 p-4"><div className="text-[13px]"><span className="font-semibold">Attendance for {homeClass} is not marked yet.</span> Parents are notified of absences once it is saved.</div><Link href="/portal/teacher/attendance" className="inline-flex h-9 items-center rounded-lg bg-foreground px-3 text-[12.5px] font-medium text-background">Mark now</Link></Panel>}
    </div>
  );
}

function Classes() {
  const { me, mine, classKeys } = useTeacher();
  const { rows: students } = useCollection(C.students);
  const { rows: att } = useCollection(C.studentAttendance);
  const { rows: sections } = useCollection(C.sections);
  const router = useRouter();
  if (!me) return null;
  return (
    <div className="space-y-5">
      <PageHeader title="Assigned Classes" description="Classes you teach or are class teacher of." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {classKeys.map((k) => {
          const kids = students.filter((s) => s.classKey === k);
          const days = att.filter((a) => a.classKey === k);
          const all = days.flatMap((d) => Object.values(d.marks));
          const subs = [...new Set(mine.filter((t) => t.classKey === k).map((t) => t.subject))];
          const ct = sections.find((s) => s.classKey === k)?.classTeacher === me.name;
          return (
            <Panel key={k} className="p-4"><div className="flex items-start justify-between"><div><div className="text-[16px] font-semibold">{k}</div><div className="text-[12px] text-muted-foreground">{kids.length} students · {subs.join(", ") || "Class teacher"}</div></div>{ct && <Pill tone="brand" dot={false}>Class teacher</Pill>}</div>
              <div className="mt-3 text-[12px] text-muted-foreground">Average attendance <span className="num font-semibold text-foreground">{pct(all.filter((m) => m === "P").length + all.filter((m) => m === "HD").length * 0.5, all.length)}%</span></div>
              <div className="mt-3 flex gap-2"><button type="button" onClick={() => router.push("/portal/teacher/attendance")} className="h-8 rounded-md border border-border bg-surface px-3 text-[12px] font-medium hover:border-border-strong">Attendance</button><button type="button" onClick={() => router.push("/portal/teacher/students")} className="h-8 rounded-md border border-border bg-surface px-3 text-[12px] font-medium hover:border-border-strong">Students</button></div></Panel>
          );
        })}
      </div>
    </div>
  );
}

function Students() {
  const { classKeys } = useTeacher();
  const cfg = React.useMemo<ResourceConfig<Student>>(() => ({
    key: "my-students", title: "Student Directory", singular: "Student", description: "Students in the classes you teach.", source: viewSource(C.students, (s) => classKeys.includes(s.classKey)),
    searchFields: ["name", "admissionNo", "classKey"], filters: [{ key: "classKey", label: "Class", options: classKeys }], initialSort: { key: "classKey", dir: "asc" }, allowCreate: false, allowEdit: false, allowDelete: false,
    columns: [col.text("name", "Student", { cell: (r) => <PersonCell name={r.name} sub={r.admissionNo} /> }), col.text("classKey", "Class"), col.num("rollNo", "Roll", { hideBelow: "md" }), col.text("gender", "Gender", { hideBelow: "lg" }), col.text("phone", "Guardian phone", { hideBelow: "md", cell: (r) => <span className="num">{r.phone}</span> }), col.status("status")],
    fields: [],
  }), [classKeys]);
  return <ResourceView config={cfg} />;
}

function Timetable() { const { me, mine } = useTeacher(); return <div className="space-y-5"><PageHeader title="My Timetable" description={`${mine.length} periods a week`} /><Panel className="p-3 sm:p-4"><TimetableGrid entries={mine} show="class" /></Panel><p className="text-[12px] text-muted-foreground">{me?.name}</p></div>; }

function Scoped({ kind }: { kind: "homework" | "assignments" | "lessons" }) {
  const { me } = useTeacher();
  const cfg = React.useMemo(() => {
    const name = me?.name ?? "";
    if (kind === "homework") return { ...homeworkConfig, key: "my-homework", description: "Homework you have assigned. Add new homework for any of your classes.", source: viewSource(C.homework, (h) => h.assignedBy === name), defaults: () => ({ ...(homeworkConfig.defaults?.() ?? {}), assignedBy: name }) };
    if (kind === "assignments") return { ...assignmentsConfig, key: "my-assignments", description: "Projects and assignments you have set.", source: viewSource(C.assignments, (h) => h.assignedBy === name), defaults: () => ({ ...(assignmentsConfig.defaults?.() ?? {}), assignedBy: name }) };
    return { ...lessonConfig, key: "my-lesson-plans", description: "Your weekly lesson plans.", source: viewSource(C.lessonPlans, (h) => h.teacher === name), defaults: () => ({ ...(lessonConfig.defaults?.() ?? {}), teacher: name }) };
  }, [kind, me?.name]);
  return <ResourceView config={cfg as unknown as ResourceConfig<{ id: string }>} />;
}

function Leave() {
  const { me } = useTeacher();
  const cfg = React.useMemo(() => {
    const id = me?.id ?? "";
    return { ...leavesConfig, key: "my-leave", title: "My Leave Requests", description: "Apply for leave and track approvals.", source: viewSource(C.leaves, (l) => l.empId === id, (r) => ({ ...r, empId: id })), allowDelete: true, statusKey: undefined, filters: [{ key: "status" as const, label: "Status" }], fields: leavesConfig.fields.filter((f) => f.name !== "empId" && f.name !== "status"), defaults: () => ({ type: "Casual Leave" as const, status: "Pending" as const }), onRowOpen: undefined, prepare: (v: Record<string, unknown>) => ({ ...leavesConfig.prepare?.({ ...v, empId: id }, "create", undefined, []), empId: id, status: "Pending" as const }) };
  }, [me?.id]);
  void toast;
  return <ResourceView config={cfg as unknown as ResourceConfig<{ id: string }>} />;
}

function MyAttendance() { const { me, classKeys, homeClass } = useTeacher(); return <StudentAttendanceMarker allowedClassKeys={classKeys} defaultClassKey={homeClass} title="Mark Attendance" description="Mark daily attendance for your classes." markedBy={me?.name} />; }
function MyMarks() { const { classKeys } = useTeacher(); return <MarksEntry allowedClassKeys={classKeys} title="Examination Marks" description="Enter marks for the classes you teach." />; }

const impl: ModuleImpl = {
  index: Dashboard, classes: Classes, students: Students, attendance: MyAttendance, timetable: Timetable,
  homework: () => <Scoped kind="homework" />, assignments: () => <Scoped kind="assignments" />, marks: MyMarks, "lesson-plans": () => <Scoped kind="lessons" />, leave: Leave,
  notices: () => <NoticesList audience={["Teachers", "Staff"]} />,
};
export default impl;
