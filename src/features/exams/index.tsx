"use client";

import * as React from "react";
import { Download, FileText, Printer, Save } from "lucide-react";
import { toast } from "sonner";
import { C } from "@/data/collections";
import { useCollection } from "@/lib/store";
import type { ExamSchedule, ExamType, MarkSheet } from "@/data/exams";
import { CLASS_NAMES, subjectsFor } from "@/data/institution";
import { TODAY } from "@/data/seed-utils";
import { downloadCsv, pct } from "@/lib/utils";
import { EmptyState, PageHeader, Panel, PanelHeader, PersonCell, Pill, StatStrip, StatusBadge, ToolButton } from "@/components/erp/primitives";
import { col } from "@/components/erp/resource-view";
import type { ResourceConfig } from "@/components/erp/types";
import { BarsChart, Donut, Legend, LineTrend, SERIES } from "@/components/erp/charts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Resource, classNameOpts, subjectOpts, teacherOpts } from "../shared";
import type { ModuleImpl } from "../types";
import { gradingConfig } from "../institution/configs";
import { computeResults } from "./calc";
import { ReportCard } from "./report-card";

const typesConfig: ResourceConfig<ExamType> = {
  key: "exam-types", title: "Examination Types", singular: "Exam type", source: C.examTypes,
  description: "Unit tests, terminal and annual exams with maximum marks and weightage.",
  searchFields: ["name", "term"], filters: [{ key: "term", label: "Term" }, { key: "status", label: "Status" }],
  statusKey: "status", statusOptions: ["Scheduled", "Ongoing", "Completed"], initialSort: { key: "startDate", dir: "asc" },
  columns: [col.text("name", "Examination", { cell: (r) => <span className="font-medium">{r.name}</span> }), col.text("term", "Term", { hideBelow: "md" }), col.num("maxMarks", "Max marks"), col.num("weightage", "Weightage %", { hideBelow: "md" }), col.date("startDate", "Starts"), col.date("endDate", "Ends", { hideBelow: "lg" }), col.text("applicableTo", "Classes", { hideBelow: "lg" }), col.status("status")],
  fields: [
    { name: "name", label: "Exam name", required: true }, { name: "term", label: "Term", type: "select", options: ["Term 1", "Term 2", "Periodic"], required: true },
    { name: "maxMarks", label: "Maximum marks", type: "number", min: 10, max: 200, required: true }, { name: "weightage", label: "Weightage %", type: "number", min: 0, max: 100, required: true },
    { name: "startDate", label: "Start date", type: "date", required: true }, { name: "endDate", label: "End date", type: "date", required: true, validate: (v, f) => (String(v) < String(f.startDate) ? "End date is before start date" : undefined) },
    { name: "applicableTo", label: "Applicable to", required: true, placeholder: "Class 1 - 12" }, { name: "status", label: "Status", type: "select", options: ["Scheduled", "Ongoing", "Completed"], required: true },
  ],
  defaults: () => ({ status: "Scheduled", maxMarks: 100, weightage: 20 }),
};

const scheduleConfig: ResourceConfig<ExamSchedule> = {
  key: "exam-schedule", title: "Examination Schedules", singular: "Exam slot", source: C.examSchedule,
  description: "Date sheet by class and subject with invigilators.",
  searchFields: ["exam", "className", "subject", "invigilator"], filters: [{ key: "exam", label: "Exam" }, { key: "className", label: "Class", options: [...CLASS_NAMES] }, { key: "subject", label: "Subject" }],
  initialSort: { key: "date", dir: "asc" }, formWidth: "lg",
  columns: [col.date("date", "Date"), col.text("exam", "Exam", { hideBelow: "md" }), col.text("className", "Class", { cell: (r) => <span className="font-medium">{r.className}</span> }), col.text("subject", "Subject"), col.text("startTime", "Time", { cell: (r) => <span className="num whitespace-nowrap">{r.startTime} – {r.endTime}</span> }), col.text("room", "Room", { hideBelow: "lg" }), col.text("invigilator", "Invigilator", { hideBelow: "md" }), col.num("maxMarks", "Max", { hideBelow: "lg" })],
  fields: [
    { name: "exam", label: "Examination", type: "select", options: () => C.examTypes.getAll().map((e) => e.name), required: true }, { name: "className", label: "Class", type: "select", options: classNameOpts, required: true },
    { name: "subject", label: "Subject", type: "select", options: subjectOpts, required: true }, { name: "date", label: "Date", type: "date", required: true },
    { name: "startTime", label: "Start time", type: "time", required: true }, { name: "endTime", label: "End time", type: "time", required: true, validate: (v, f) => (String(v) <= String(f.startTime) ? "End must be after start" : undefined) },
    { name: "room", label: "Room", required: true }, { name: "maxMarks", label: "Max marks", type: "number", min: 1, max: 200, required: true }, { name: "invigilator", label: "Invigilator", type: "select", options: teacherOpts, required: true },
  ],
  defaults: () => ({ startTime: "09:00", endTime: "12:00", maxMarks: 100 }),
};

/* -------- Marks entry -------- */
export function MarksEntry({ allowedClassKeys, title = "Subject-wise Marks", description = "Enter marks per subject. Values are validated against the exam maximum." }: { allowedClassKeys?: string[]; title?: string; description?: string }) {
  const { rows: sheets } = useCollection(C.marksheets);
  const { rows: students } = useCollection(C.students);
  const { rows: sections } = useCollection(C.sections);
  const { rows: exams } = useCollection(C.examTypes);
  const keys = (allowedClassKeys ?? sections.map((s) => s.classKey));
  const [examId, setExamId] = React.useState("ex_ut2");
  const [classKey, setClassKey] = React.useState(keys.includes("Class 8-A") ? "Class 8-A" : keys[0]);
  const exam = exams.find((e) => e.id === examId)!;
  const kids = students.filter((s) => s.classKey === classKey).sort((a, b) => a.rollNo - b.rollNo);
  const subs = subjectsFor(classKey.split("-")[0], kids[0]?.stream || "Science");
  const [vals, setVals] = React.useState<Record<string, Record<string, string>>>({});
  const [errs, setErrs] = React.useState<Record<string, string>>({});
  React.useEffect(() => {
    const v: Record<string, Record<string, string>> = {};
    for (const k of kids) { const m = sheets.find((x) => x.id === `${examId}|${k.id}`); const subsK = subjectsFor(k.className, k.stream); v[k.id] = Object.fromEntries(subsK.map((s) => [s, m?.marks[s] !== undefined ? String(m.marks[s]) : ""])); }
    setVals(v); setErrs({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examId, classKey, sheets.length]);
  const set = (sid: string, sub: string, v: string) => {
    setVals((p) => ({ ...p, [sid]: { ...p[sid], [sub]: v } }));
    const n = Number(v);
    setErrs((e) => ({ ...e, [`${sid}|${sub}`]: v !== "" && (Number.isNaN(n) || n < 0 || n > exam.maxMarks) ? `0–${exam.maxMarks}` : "" }));
  };
  const save = () => {
    if (Object.values(errs).some(Boolean)) return toast.error("Fix the highlighted marks first");
    let saved = 0;
    for (const k of kids) {
      const marks: Record<string, number> = {};
      for (const [sub, v] of Object.entries(vals[k.id] ?? {})) if (v !== "") marks[sub] = Number(v);
      if (!Object.keys(marks).length) continue;
      const id = `${examId}|${k.id}`;
      const row: MarkSheet = { id, examId, examName: exam.name, studentId: k.id, classKey, max: exam.maxMarks, marks };
      if (sheets.find((x) => x.id === id)) C.marksheets.update(id, { marks, max: exam.maxMarks }); else C.marksheets.create(row);
      saved++;
    }
    toast.success(`Marks saved for ${saved} students`, { description: `${exam.name} · ${classKey}` });
  };
  const missing = kids.filter((k) => Object.values(vals[k.id] ?? {}).some((x) => x === "")).length;
  return (
    <div className="space-y-5">
      <PageHeader title={title} description={description} actions={[{ label: "Save marks", icon: Save, variant: "primary", onClick: save }]} extra={
        <>
          <Select value={examId} onValueChange={setExamId}><SelectTrigger aria-label="Exam" className="h-9 w-[170px] text-[12.5px]"><SelectValue /></SelectTrigger><SelectContent>{exams.map((e) => <SelectItem key={e.id} value={e.id}>{e.name} (/{e.maxMarks})</SelectItem>)}</SelectContent></Select>
          <Select value={classKey} onValueChange={setClassKey}><SelectTrigger aria-label="Class" className="h-9 w-[140px] text-[12.5px]"><SelectValue /></SelectTrigger><SelectContent className="max-h-72">{keys.map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}</SelectContent></Select>
        </>
      } />
      <Panel className="overflow-x-auto">
        <table className="w-full text-[13px]">
          <thead><tr className="border-b border-border bg-surface-muted/60 text-left text-[11px] uppercase tracking-wide text-muted-foreground"><th className="px-4 py-2.5 font-medium">Student</th>{subs.map((s) => <th key={s} className="px-2 py-2.5 text-center font-medium">{s}</th>)}<th className="px-3 py-2.5 text-right font-medium">Total</th></tr></thead>
          <tbody>
            {kids.map((k) => {
              const total = Object.values(vals[k.id] ?? {}).reduce((a, v) => a + (Number(v) || 0), 0);
              return (
                <tr key={k.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-1.5"><PersonCell name={k.name} sub={`Roll ${k.rollNo}`} size={26} /></td>
                  {subs.map((sub) => { const bad = errs[`${k.id}|${sub}`]; return (
                    <td key={sub} className="px-1.5 py-1.5 text-center"><input aria-label={`${k.name} ${sub} marks`} inputMode="numeric" value={vals[k.id]?.[sub] ?? ""} onChange={(e) => set(k.id, sub, e.target.value)} title={bad || undefined} className={`num h-8 w-16 rounded-md border bg-transparent px-2 text-center text-[13px] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring ${bad ? "border-destructive text-destructive" : "border-input"}`} /></td>
                  ); })}
                  <td className="num px-3 py-1.5 text-right font-semibold">{total}<span className="text-muted-foreground">/{subs.length * exam.maxMarks}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Panel>
      {missing > 0 && <p className="text-[12px] text-muted-foreground">{missing} students have blank subjects. Blank marks are skipped when saving.</p>}
    </div>
  );
}

/* -------- Results -------- */
export function ResultsView({ allowedClassKeys }: { allowedClassKeys?: string[] }) {
  const { rows: sheets } = useCollection(C.marksheets);
  const { rows: students } = useCollection(C.students);
  const { rows: exams } = useCollection(C.examTypes);
  const { rows: sections } = useCollection(C.sections);
  const keys = allowedClassKeys ?? sections.map((s) => s.classKey);
  const completed = exams.filter((e) => sheets.some((m) => m.examId === e.id));
  const [examId, setExamId] = React.useState("ex_hy");
  const [classKey, setClassKey] = React.useState(keys.includes("Class 8-A") ? "Class 8-A" : keys[0]);
  const [open, setOpen] = React.useState<string | null>(null);
  const res = computeResults(sheets, examId, classKey);
  const avg = Math.round((res.reduce((a, r) => a + r.pct, 0) / Math.max(1, res.length)) * 10) / 10;
  const st = students.find((s) => s.id === open);
  return (
    <div className="space-y-5">
      <PageHeader title="Results" description="Class results with rank, grade and pass status. Open a student for their report card." actions={[{ label: "Export", icon: Download, onClick: () => downloadCsv(`results-${classKey}.csv`, res.map((r) => ({ Rank: r.rank, Student: students.find((s) => s.id === r.sheet.studentId)?.name, Total: r.total, Max: r.max, Percent: r.pct, Grade: r.grade, Result: r.passed ? "Pass" : "Fail" }))) }]} extra={
        <>
          <Select value={examId} onValueChange={setExamId}><SelectTrigger aria-label="Exam" className="h-9 w-[160px] text-[12.5px]"><SelectValue /></SelectTrigger><SelectContent>{completed.map((e) => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}</SelectContent></Select>
          <Select value={classKey} onValueChange={setClassKey}><SelectTrigger aria-label="Class" className="h-9 w-[140px] text-[12.5px]"><SelectValue /></SelectTrigger><SelectContent className="max-h-72">{keys.map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}</SelectContent></Select>
        </>
      } />
      <StatStrip items={[{ label: "Students", value: res.length }, { label: "Pass percentage", value: `${pct(res.filter((r) => r.passed).length, res.length)}%`, foot: `${res.filter((r) => !r.passed).length} need support` }, { label: "Class average", value: `${avg}%` }, { label: "Topper", value: students.find((s) => s.id === res[0]?.sheet.studentId)?.name.split(" ")[0] ?? "—", foot: res[0] ? `${res[0].pct}%` : undefined }]} />
      <Panel className="overflow-x-auto">
        {res.length === 0 ? <EmptyState title="No results for this selection" /> : (
          <table className="w-full text-[13px]"><thead><tr className="border-b border-border bg-surface-muted/60 text-left text-[11px] uppercase tracking-wide text-muted-foreground"><th className="px-4 py-2.5 font-medium">Rank</th><th className="px-3 py-2.5 font-medium">Student</th><th className="px-3 py-2.5 text-right font-medium">Total</th><th className="px-3 py-2.5 text-right font-medium">%</th><th className="px-3 py-2.5 font-medium">Grade</th><th className="px-3 py-2.5 font-medium">Result</th><th /></tr></thead>
            <tbody>{res.map((r) => { const s = students.find((x) => x.id === r.sheet.studentId); return (
              <tr key={r.sheet.id} className="border-b border-border last:border-0 hover:bg-surface-muted/50"><td className="num px-4 py-2.5 font-semibold">{r.rank}</td><td className="px-3 py-2.5"><PersonCell name={s?.name ?? "—"} sub={`Roll ${s?.rollNo}`} size={28} /></td><td className="num px-3 py-2.5 text-right">{r.total}/{r.max}</td><td className="num px-3 py-2.5 text-right font-semibold">{r.pct}%</td><td className="px-3 py-2.5"><Pill tone={r.pct >= 75 ? "success" : r.pct >= 50 ? "info" : "warning"} dot={false}>{r.grade}</Pill></td><td className="px-3 py-2.5">{r.passed ? <StatusBadge value="Approved" tones={{ Approved: "success" }} /> : <Pill tone="danger">Fail: {r.failed.join(", ")}</Pill>}</td><td className="px-3 py-2.5 text-right"><ToolButton icon={FileText} onClick={() => setOpen(r.sheet.studentId)}>Report card</ToolButton></td></tr>
            ); })}</tbody></table>
        )}
      </Panel>
      <Dialog open={!!st} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[92vh] w-fit max-w-[95vw] overflow-y-auto">
          <DialogHeader><DialogTitle>Report card</DialogTitle><DialogDescription>{st?.name} · {st?.classKey}</DialogDescription></DialogHeader>
          {st && <ReportCard s={st} />}
          <div className="no-print flex justify-end"><ToolButton variant="primary" icon={Printer} onClick={() => window.print()}>Print</ToolButton></div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ReportCards() {
  const { rows: students } = useCollection(C.students);
  const { rows: sections } = useCollection(C.sections);
  const [classKey, setClassKey] = React.useState("Class 8-A");
  const [open, setOpen] = React.useState<string | null>(null);
  const kids = students.filter((s) => s.classKey === classKey).sort((a, b) => a.rollNo - b.rollNo);
  const st = students.find((s) => s.id === open);
  return (
    <div className="space-y-5">
      <PageHeader title="Report Cards" description="Preview and print consolidated report cards for each student." extra={
        <Select value={classKey} onValueChange={setClassKey}><SelectTrigger aria-label="Class" className="h-9 w-[150px] text-[12.5px]"><SelectValue /></SelectTrigger><SelectContent className="max-h-72">{sections.map((s) => <SelectItem key={s.id} value={s.classKey}>{s.classKey}</SelectItem>)}</SelectContent></Select>
      } />
      <Panel>
        <PanelHeader title={`${classKey} · ${kids.length} students`} />
        <ul className="divide-y divide-border">{kids.map((k) => <li key={k.id} className="flex items-center justify-between px-5 py-2.5"><PersonCell name={k.name} sub={`Roll ${k.rollNo} · ${k.admissionNo}`} size={30} /><div className="flex gap-2"><ToolButton icon={FileText} onClick={() => setOpen(k.id)}>Preview</ToolButton><ToolButton icon={Printer} onClick={() => { setOpen(k.id); setTimeout(() => window.print(), 400); }}>Print</ToolButton></div></li>)}</ul>
      </Panel>
      <Dialog open={!!st} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[92vh] w-fit max-w-[95vw] overflow-y-auto">
          <DialogHeader><DialogTitle>Report card</DialogTitle><DialogDescription>{st?.name}</DialogDescription></DialogHeader>
          {st && <ReportCard s={st} />}
          <div className="no-print flex justify-end"><ToolButton variant="primary" icon={Printer} onClick={() => window.print()}>Print</ToolButton></div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Analytics() {
  const { rows: sheets } = useCollection(C.marksheets);
  const { rows: exams } = useCollection(C.examTypes);
  const [examId, setExamId] = React.useState("ex_hy");
  const all = computeResults(sheets, examId);
  const byClass = CLASS_NAMES.map((c) => { const r = all.filter((x) => x.sheet.classKey.startsWith(c + "-")); return { cls: c.replace("Class ", "C"), avg: r.length ? Math.round((r.reduce((a, x) => a + x.pct, 0) / r.length) * 10) / 10 : 0, pass: pct(r.filter((x) => x.passed).length, r.length) }; }).filter((x) => x.avg > 0);
  const subj: Record<string, { sum: number; n: number }> = {};
  for (const r of all) for (const [k, v] of Object.entries(r.sheet.marks)) { subj[k] ??= { sum: 0, n: 0 }; subj[k].sum += (v / r.sheet.max) * 100; subj[k].n++; }
  const subjData = Object.entries(subj).map(([k, v]) => ({ subject: k, avg: Math.round(v.sum / v.n) })).sort((a, b) => b.avg - a.avg);
  const grades = ["A1", "A2", "B1", "B2", "C1", "C2", "D", "E"].map((g, i) => ({ name: g, value: all.filter((r) => r.grade === g).length, color: ["var(--chart-2)", "oklch(0.7 0.14 160)", "var(--chart-1)", "oklch(0.65 0.12 250)", "var(--chart-3)", "oklch(0.75 0.13 85)", "oklch(0.65 0.17 40)", "var(--chart-4)"][i] })).filter((g) => g.value);
  const trend = exams.filter((e) => sheets.some((m) => m.examId === e.id)).map((e) => { const r = computeResults(sheets, e.id); return { exam: e.name, avg: Math.round((r.reduce((a, x) => a + x.pct, 0) / Math.max(1, r.length)) * 10) / 10 }; });
  const top = all.slice(0, 8);
  const students = C.students.getAll();
  return (
    <div className="space-y-5">
      <PageHeader title="Performance Analytics" description="School-wide results by class, subject and grade." extra={<Select value={examId} onValueChange={setExamId}><SelectTrigger aria-label="Exam" className="h-9 w-[170px] text-[12.5px]"><SelectValue /></SelectTrigger><SelectContent>{exams.filter((e) => sheets.some((m) => m.examId === e.id)).map((e) => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}</SelectContent></Select>} />
      <StatStrip items={[{ label: "Students assessed", value: all.length }, { label: "School average", value: `${Math.round((all.reduce((a, x) => a + x.pct, 0) / Math.max(1, all.length)) * 10) / 10}%` }, { label: "Pass rate", value: `${pct(all.filter((x) => x.passed).length, all.length)}%` }, { label: "Distinction (≥ 75%)", value: all.filter((x) => x.pct >= 75).length }]} />
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel><PanelHeader title="Average % by class" /><div className="p-4"><BarsChart data={byClass} xKey="cls" series={[{ key: "avg", label: "Average %" }, { key: "pass", label: "Pass %", color: "var(--chart-2)" }]} fmt={(v) => `${v}%`} yFmt={(v) => `${v}%`} /></div></Panel>
        <Panel><PanelHeader title="Subject-wise average" /><div className="p-4"><BarsChart data={subjData} xKey="subject" horizontal series={[{ key: "avg", label: "Average %", color: "var(--chart-5)" }]} fmt={(v) => `${v}%`} height={250} /></div></Panel>
        <Panel><PanelHeader title="Grade distribution" /><div className="space-y-3 p-4"><Donut data={grades} center={<div><div className="num text-[22px] font-semibold">{all.length}</div><div className="text-[11px] text-muted-foreground">students</div></div>} /><Legend items={grades.map((g) => ({ label: g.name, color: g.color, value: g.value }))} /></div></Panel>
        <Panel><PanelHeader title="School average across exams" /><div className="p-4"><LineTrend data={trend} xKey="exam" series={[{ key: "avg", label: "Average %" }]} yDomain={[0, 100]} fmt={(v) => `${v}%`} /></div></Panel>
      </div>
      <Panel><PanelHeader title="Top performers" /><ul className="divide-y divide-border">{top.map((r) => { const s = students.find((x) => x.id === r.sheet.studentId); return <li key={r.sheet.id} className="flex items-center gap-3 px-5 py-2.5"><span className="num w-6 text-[12px] font-semibold text-muted-foreground">{r.rank}</span><PersonCell name={s?.name ?? ""} sub={s?.classKey} size={28} /><span className="num ml-auto text-[13px] font-semibold">{r.pct}%</span></li>; })}</ul></Panel>
      <Legend items={[{ label: "Chart colours follow the OryCMS palette", color: SERIES[0] }]} className="opacity-0" />
    </div>
  );
}

const impl: ModuleImpl = {
  types: () => <Resource config={typesConfig} />, schedule: () => <Resource config={scheduleConfig} />, marks: () => <MarksEntry />,
  grading: () => <Resource config={gradingConfig} />, results: () => <ResultsView />, "report-cards": ReportCards, analytics: Analytics,
};
export default impl;
export { TODAY };
