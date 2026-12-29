import { hash01, makeRng, addDays, TODAY } from "./seed-utils";
import { CLASS_NAMES, ALL_SECTIONS, subjectsFor, gradeFor } from "./institution";
import { EMPLOYEES, STUDENTS, type Student } from "./people";
import { TIMETABLE } from "./academics";

export interface ExamType {
  id: string;
  name: string;
  term: "Term 1" | "Term 2" | "Periodic";
  maxMarks: number;
  weightage: number;
  startDate: string;
  endDate: string;
  applicableTo: string;
  status: "Completed" | "Ongoing" | "Scheduled";
}

export const EXAM_TYPES: ExamType[] = [
  { id: "ex_ut1", name: "Unit Test 1", term: "Periodic", maxMarks: 40, weightage: 10, startDate: "2026-07-20", endDate: "2026-07-29", applicableTo: "Class 1 - 12", status: "Completed" },
  { id: "ex_hy", name: "Half Yearly", term: "Term 1", maxMarks: 100, weightage: 30, startDate: "2026-09-14", endDate: "2026-09-28", applicableTo: "Nursery - Class 12", status: "Completed" },
  { id: "ex_ut2", name: "Unit Test 2", term: "Periodic", maxMarks: 40, weightage: 10, startDate: "2026-11-16", endDate: "2026-11-24", applicableTo: "Class 1 - 12", status: "Completed" },
  { id: "ex_pb1", name: "Pre-Board 1", term: "Term 2", maxMarks: 100, weightage: 20, startDate: "2027-01-12", endDate: "2027-01-23", applicableTo: "Class 10, Class 12", status: "Scheduled" },
  { id: "ex_an", name: "Annual Examination", term: "Term 2", maxMarks: 100, weightage: 50, startDate: "2027-02-23", endDate: "2027-03-12", applicableTo: "Nursery - Class 12", status: "Scheduled" },
];

export interface ExamSchedule {
  id: string;
  exam: string;
  className: string;
  subject: string;
  date: string;
  startTime: string;
  endTime: string;
  room: string;
  maxMarks: number;
  invigilator: string;
}

function buildSchedule(): ExamSchedule[] {
  const out: ExamSchedule[] = [];
  const teachers = EMPLOYEES.filter((e) => e.category === "Teaching");
  const rng = makeRng(131);
  let n = 0;
  const add = (exam: string, start: string, classes: string[], max: number, step = 2) => {
    for (const className of classes) {
      const subs = subjectsFor(className, "Science");
      let d = start;
      subs.forEach((subject) => {
        while (new Date(`${d}T12:00:00Z`).getUTCDay() % 6 === 0) d = addDays(d, 1);
        n++;
        const sec = ALL_SECTIONS.find((s) => s.className === className)!;
        out.push({
          id: `es_${n}`,
          exam,
          className,
          subject,
          date: d,
          startTime: "09:00",
          endTime: max === 100 ? "12:00" : "10:30",
          room: sec.room,
          maxMarks: max,
          invigilator: rng.pick(teachers).name,
        });
        d = addDays(d, step);
      });
    }
  };
  add("Pre-Board 1", "2027-01-12", ["Class 10", "Class 12"], 100);
  add("Annual Examination", "2027-02-23", CLASS_NAMES.filter((c) => c !== "Class 10" && c !== "Class 12") as unknown as string[], 100, 1);
  add("Annual Examination", "2027-02-25", ["Class 10", "Class 12"], 100);
  return out;
}
export const EXAM_SCHEDULE: ExamSchedule[] = buildSchedule();

export interface MarkSheet {
  id: string; // `${examId}|${studentId}`
  examId: string;
  examName: string;
  studentId: string;
  classKey: string;
  max: number;
  marks: Record<string, number>;
}

function ability(s: Student) {
  if (s.name === "Aarav Sharma") return 0.88;
  if (s.name === "Diya Sharma") return 0.9;
  if (hash01(`weak${s.id}`) < 0.055) return 0.2 + hash01(`wk${s.id}`) * 0.16; // a few students are struggling
  return 0.48 + hash01(s.id) * 0.5; // 48% - 98%
}

function buildMarks(): MarkSheet[] {
  const out: MarkSheet[] = [];
  const rng = makeRng(2468);
  const done = EXAM_TYPES.filter((e) => e.status === "Completed");
  for (const ex of done) {
    for (const s of STUDENTS) {
      if (ex.maxMarks === 40 && s.className.match(/Nursery|LKG|UKG/)) continue;
      const a = ability(s);
      const marks: Record<string, number> = {};
      for (const sub of subjectsFor(s.className, s.stream)) {
        const bias = hash01(s.id + sub) * 0.16 - 0.08;
        const pct = Math.min(0.99, Math.max(0.2, a + bias + (rng.next() - 0.5) * 0.12 + (ex.id === "ex_ut2" ? 0.02 : 0)));
        marks[sub] = Math.round(pct * ex.maxMarks);
      }
      out.push({ id: `${ex.id}|${s.id}`, examId: ex.id, examName: ex.name, studentId: s.id, classKey: s.classKey, max: ex.maxMarks, marks });
    }
  }
  return out;
}
export const MARKSHEETS: MarkSheet[] = buildMarks();

export function resultOf(ms: MarkSheet) {
  const entries = Object.entries(ms.marks);
  const total = entries.reduce((a, [, v]) => a + v, 0);
  const max = entries.length * ms.max;
  const pct = max ? Math.round((total / max) * 1000) / 10 : 0;
  const failed = entries.filter(([, v]) => (v / ms.max) * 100 < 33).map(([k]) => k);
  return { total, max, pct, grade: gradeFor(pct).grade, remark: gradeFor(pct).remark, passed: failed.length === 0, failed };
}

export const TIMETABLE_LINK = TIMETABLE.length; // keep module graph stable
export const DEMO_DATE = TODAY;
