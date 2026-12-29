"use client";

import { useCollection } from "@/lib/store";
import { C } from "@/data/collections";
import { gradeFor } from "@/data/institution";
import { subjectsOfStudent, type Student } from "@/data/people";
import { pct } from "@/lib/utils";
import { computeResults } from "./calc";

export function ReportCard({ s }: { s: Student }) {
  const { rows: sheets } = useCollection(C.marksheets);
  const { rows: exams } = useCollection(C.examTypes);
  const { rows: att } = useCollection(C.studentAttendance);
  const { rows: parents } = useCollection(C.parents);
  const done = exams.filter((e) => sheets.some((m) => m.examId === e.id && m.studentId === s.id));
  const subjects = subjectsOfStudent(s);
  const mine = sheets.filter((m) => m.studentId === s.id);
  const subjPct = (sub: string) => {
    let got = 0, tot = 0;
    for (const m of mine) if (m.marks[sub] !== undefined) { got += m.marks[sub]; tot += m.max; }
    return pct(got, tot);
  };
  const overall = (() => { let got = 0, tot = 0; for (const m of mine) for (const v of Object.values(m.marks)) { got += v; tot += m.max; } return Math.round((got / Math.max(1, tot)) * 1000) / 10; })();
  const g = gradeFor(overall);
  const hy = done.find((e) => e.id === "ex_hy") ?? done[done.length - 1];
  const rank = hy ? computeResults(sheets, hy.id, s.classKey).find((r) => r.sheet.studentId === s.id)?.rank : undefined;
  const days = att.filter((a) => a.classKey === s.classKey && a.marks[s.id]);
  const attPct = pct(days.filter((a) => a.marks[s.id] === "P").length + days.filter((a) => a.marks[s.id] === "HD").length * 0.5, days.length);
  const parent = parents.find((p) => p.id === s.parentId);
  const remark = overall >= 90 ? "An outstanding performer with consistent effort. Keep it up!" : overall >= 75 ? "Very good progress. Focus on revision to move into the top band." : overall >= 60 ? "Good effort. More regular practice will lift results further." : "Needs focused support. Please attend the remedial sessions.";
  return (
    <div className="print-area w-full max-w-[794px] rounded-xl border border-border bg-white p-6 text-[#111] shadow-card sm:p-8">
      <div className="flex items-center gap-4 border-b-2 border-[#1b2a6b] pb-4">
        <div className="grid h-14 w-14 place-items-center rounded-xl bg-[#1b2a6b] text-[18px] font-bold text-white">MV</div>
        <div className="flex-1"><div className="text-[18px] font-bold leading-tight">Meridian Valley International School</div><div className="text-[11.5px] text-[#555]">CBSE Affiliation No. 2730412 · Plot 14, Sector 21, Dwarka, New Delhi 110075</div></div>
        <div className="text-right"><div className="text-[13px] font-semibold uppercase tracking-wide text-[#1b2a6b]">Report Card</div><div className="text-[11.5px] text-[#555]">Session 2026-27</div></div>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-[12.5px] sm:grid-cols-4">
        {[["Student", s.name], ["Class", s.classKey], ["Roll no.", String(s.rollNo)], ["Admission no.", s.admissionNo], ["Date of birth", s.dob.split("-").reverse().join("/")], ["Guardian", parent?.name ?? "—"], ["Attendance", `${attPct}%`], ["House", s.house]].map(([k, v]) => (<div key={k}><dt className="text-[10.5px] uppercase tracking-wide text-[#777]">{k}</dt><dd className="font-semibold">{v}</dd></div>))}
      </dl>
      <table className="mt-5 w-full border-collapse text-[12.5px]">
        <thead><tr className="bg-[#eef0fa] text-left text-[11px] uppercase tracking-wide text-[#444]"><th className="border border-[#d6dbef] px-3 py-2">Subject</th>{done.map((e) => <th key={e.id} className="border border-[#d6dbef] px-3 py-2 text-center">{e.name}<div className="font-normal normal-case text-[10px] text-[#777]">out of {e.maxMarks}</div></th>)}<th className="border border-[#d6dbef] px-3 py-2 text-center">Overall %</th><th className="border border-[#d6dbef] px-3 py-2 text-center">Grade</th></tr></thead>
        <tbody>
          {subjects.map((sub) => (<tr key={sub}><td className="border border-[#d6dbef] px-3 py-1.5 font-medium">{sub}</td>{done.map((e) => <td key={e.id} className="num border border-[#d6dbef] px-3 py-1.5 text-center">{mine.find((m) => m.examId === e.id)?.marks[sub] ?? "—"}</td>)}<td className="num border border-[#d6dbef] px-3 py-1.5 text-center font-semibold">{subjPct(sub)}%</td><td className="border border-[#d6dbef] px-3 py-1.5 text-center font-semibold">{gradeFor(subjPct(sub)).grade}</td></tr>))}
          <tr className="bg-[#f5f6fc] font-semibold"><td className="border border-[#d6dbef] px-3 py-2" colSpan={done.length + 1}>Overall result</td><td className="num border border-[#d6dbef] px-3 py-2 text-center">{overall}%</td><td className="border border-[#d6dbef] px-3 py-2 text-center">{g.grade}</td></tr>
        </tbody>
      </table>
      <div className="mt-4 grid gap-4 text-[12.5px] sm:grid-cols-3">
        <div className="rounded-lg border border-[#d6dbef] p-3"><div className="text-[10.5px] uppercase tracking-wide text-[#777]">Class rank (Half Yearly)</div><div className="num text-[20px] font-bold">{rank ?? "—"}</div></div>
        <div className="rounded-lg border border-[#d6dbef] p-3"><div className="text-[10.5px] uppercase tracking-wide text-[#777]">Grade</div><div className="text-[20px] font-bold">{g.grade} <span className="text-[12px] font-medium text-[#555]">{g.remark}</span></div></div>
        <div className="rounded-lg border border-[#d6dbef] p-3"><div className="text-[10.5px] uppercase tracking-wide text-[#777]">Result</div><div className="text-[20px] font-bold text-[#1f7a4a]">{overall >= 33 ? "Promoted" : "Needs improvement"}</div></div>
      </div>
      <div className="mt-4 rounded-lg bg-[#f5f6fc] p-3 text-[12.5px]"><span className="font-semibold">Class teacher&apos;s remarks: </span>{remark}</div>
      <div className="mt-10 grid grid-cols-3 gap-6 text-center text-[11px] text-[#555]">{["Class Teacher", "Examination Coordinator", "Principal"].map((x) => <div key={x} className="border-t border-[#999] pt-1.5">{x}</div>)}</div>
    </div>
  );
}
