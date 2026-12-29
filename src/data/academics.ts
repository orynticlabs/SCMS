import { makeRng, addDays, TODAY, hash01 } from "./seed-utils";
import { ALL_SECTIONS, CLASS_NAMES, SUBJECTS, subjectsFor } from "./institution";
import { EMPLOYEES, STUDENTS } from "./people";

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"] as const;
export const PERIODS = [
  { n: 1, time: "08:00 – 08:45" },
  { n: 2, time: "08:45 – 09:30" },
  { n: 3, time: "09:30 – 10:15" },
  { n: 4, time: "10:30 – 11:15" },
  { n: 5, time: "11:15 – 12:00" },
  { n: 6, time: "12:30 – 13:15" },
  { n: 7, time: "13:15 – 14:00" },
] as const;

export interface TimetableEntry {
  id: string;
  classKey: string;
  day: (typeof DAYS)[number];
  period: number;
  subject: string;
  teacher: string;
  room: string;
}

const teachers = EMPLOYEES.filter((e) => e.category === "Teaching" && e.subjects);

function teacherPool(subject: string) {
  return teachers.filter((t) => t.subjects.split(",").map((x) => x.trim()).includes(subject));
}

function buildTimetable(): TimetableEntry[] {
  const out: TimetableEntry[] = [];
  const busy = new Map<string, Set<string>>();
  const rng = makeRng(4242);
  for (const sec of ALL_SECTIONS) {
    const ci = CLASS_NAMES.indexOf(sec.className as never);
    const base = subjectsFor(sec.className, "Science");
    const weights: Record<string, number> = {};
    for (const s of base) weights[s] = SUBJECTS.find((x) => x.name === s)?.periodsPerWeek ?? 4;
    weights["Physical Education"] = 2;
    if (ci <= 10) weights["Art & Craft"] = 2;
    if (ci <= 10) weights["Music & Dance"] = 1;
    const total = Object.values(weights).reduce((a, b) => a + b, 0);
    const exact = Object.entries(weights).map(([s, w]) => ({ s, v: (w * 35) / total }));
    const counts: Record<string, number> = {};
    let used = 0;
    exact.forEach((e) => {
      counts[e.s] = Math.floor(e.v);
      used += counts[e.s];
    });
    [...exact].sort((a, b) => (b.v % 1) - (a.v % 1)).slice(0, 35 - used).forEach((e) => (counts[e.s] += 1));
    const order: string[] = [];
    const rem = { ...counts };
    while (order.length < 35) {
      for (const s of Object.keys(rem)) {
        if (rem[s] > 0) {
          order.push(s);
          rem[s]--;
        }
      }
    }
    const ct = sec.classTeacher;
    order.forEach((subject, k) => {
      const day = DAYS[k % 5];
      const period = Math.floor(k / 5) + 1;
      const slot = `${day}|${period}`;
      if (!busy.has(slot)) busy.set(slot, new Set());
      const used = busy.get(slot)!;
      let pool = teacherPool(subject);
      const classTeacherEmp = EMPLOYEES.find((e) => e.name === ct);
      if (ci < 8 && !["Physical Education", "Art & Craft", "Music & Dance", "Computer Science"].includes(subject) && classTeacherEmp) {
        pool = [classTeacherEmp];
      } else if (classTeacherEmp?.subjects.split(",").map((x) => x.trim()).includes(subject)) {
        pool = [classTeacherEmp]; // a class teacher teaches their own subject to their class
      } else if (ci >= 8) {
        pool = pool.filter((t) => /^(PGT|TGT)/.test(t.designation)).length ? pool.filter((t) => /^(PGT|TGT)/.test(t.designation)) : pool;
      }
      if (pool.length === 0) pool = teachers;
      const free = pool.filter((t) => !used.has(t.name));
      const t = (free.length ? free : pool)[rng.int(0, (free.length ? free : pool).length - 1)];
      used.add(t.name);
      out.push({ id: `tt_${sec.classKey.replace(/\W/g, "")}_${day}_${period}`, classKey: sec.classKey, day, period, subject, teacher: t.name, room: sec.room });
    });
  }
  return out;
}
export const TIMETABLE: TimetableEntry[] = buildTimetable();

/* ----------------------------- Lesson plans ---------------------------- */

export interface LessonPlan {
  id: string;
  classKey: string;
  subject: string;
  topic: string;
  teacher: string;
  weekOf: string;
  periods: number;
  objectives: string;
  status: "Planned" | "In Progress" | "Completed";
}

const TOPICS: Record<string, string[]> = {
  English: ["Prose: The Best Christmas Present in the World", "Grammar: Reported Speech", "Poem: The Ant and the Cricket", "Letter Writing - Formal", "Reading Comprehension Workshop", "Notice & Message Writing"],
  Hindi: ["गद्य: ध्वनि", "व्याकरण: संधि", "पद्य: लाख की चूड़ियाँ", "पत्र लेखन", "अनुच्छेद लेखन", "मुहावरे और लोकोक्तियाँ"],
  Mathematics: ["Linear Equations in One Variable", "Understanding Quadrilaterals", "Squares and Square Roots", "Data Handling", "Mensuration: Area of Trapezium", "Algebraic Identities", "Comparing Quantities"],
  Science: ["Force and Pressure", "Chemical Effects of Electric Current", "Combustion and Flame", "Cell: Structure and Functions", "Reproduction in Animals", "Light and Reflection"],
  "Social Science": ["The Indian Constitution", "Resources and Development", "Colonialism and the City", "Judiciary", "Industries"],
  Physics: ["Electrostatics: Gauss's Law", "Current Electricity", "Magnetic Effects of Current", "Ray Optics"],
  Chemistry: ["Solutions", "Electrochemistry", "Chemical Kinetics", "Haloalkanes"],
  "Computer Science": ["Python: Functions", "File Handling", "SQL Joins", "Networking Basics"],
  "Environmental Studies": ["Plants Around Us", "Water Cycle", "Our Helpers", "Safety Rules"],
};

function buildLessonPlans(): LessonPlan[] {
  const out: LessonPlan[] = [];
  const rng = makeRng(31);
  const picks = ["Class 8-A", "Class 8-B", "Class 10-A", "Class 12-A", "Class 7-A", "Class 5-A"];
  let n = 0;
  for (const classKey of picks) {
    const subs = subjectsFor(classKey.split("-")[0], "Science").slice(0, 4);
    for (const subject of subs) {
      const tt = TIMETABLE.find((t) => t.classKey === classKey && t.subject === subject);
      const topics = TOPICS[subject] ?? TOPICS.English;
      for (let w = 0; w < 2; w++) {
        n++;
        const weekOf = addDays("2026-12-28", (w - 1) * 7 + (w === 0 ? 0 : 7));
        out.push({
          id: `lp_${n}`,
          classKey,
          subject,
          topic: topics[(n + w) % topics.length],
          teacher: tt?.teacher ?? "Kavita Sharma",
          weekOf,
          periods: rng.int(3, 6),
          objectives: "Concept clarity, worked examples, guided practice and a 5-question exit quiz.",
          status: w === 0 ? "In Progress" : "Planned",
        });
      }
    }
  }
  return out;
}
export const LESSON_PLANS: LessonPlan[] = buildLessonPlans();

/* ------------------------------- Syllabus ------------------------------ */

export interface SyllabusUnit {
  id: string;
  className: string;
  subject: string;
  unit: string;
  term: "Term 1" | "Term 2";
  hours: number;
  completion: number;
}

function buildSyllabus(): SyllabusUnit[] {
  const out: SyllabusUnit[] = [];
  const rng = makeRng(61);
  let n = 0;
  for (const className of CLASS_NAMES.slice(3)) {
    for (const subject of subjectsFor(className, "Science")) {
      const topics = TOPICS[subject] ?? TOPICS.English;
      for (let u = 0; u < 3; u++) {
        n++;
        const term = u < 2 ? "Term 1" : "Term 2";
        out.push({
          id: `syl_${n}`,
          className,
          subject,
          unit: `Unit ${u + 1}: ${topics[(u + CLASS_NAMES.indexOf(className as never)) % topics.length]}`,
          term,
          hours: rng.int(8, 22),
          completion: term === "Term 1" ? 100 : u === 2 ? rng.int(0, 45) : 100,
        });
      }
    }
  }
  return out;
}
export const SYLLABUS: SyllabusUnit[] = buildSyllabus();

/* --------------------------- Homework / Assignments --------------------- */

export interface Homework {
  id: string;
  classKey: string;
  subject: string;
  title: string;
  description: string;
  assignedBy: string;
  assignedOn: string;
  dueDate: string;
  status: "Active" | "Closed";
}

const HW_TITLES: Record<string, string[]> = {
  English: ["Write a diary entry on your winter break", "Reading log: Chapter 6 summary", "Grammar worksheet: Tenses"],
  Hindi: ["अपठित गद्यांश अभ्यास", "पत्र लेखन: अवकाश के लिए प्रार्थना पत्र", "शब्द भंडार: 20 नए शब्द"],
  Mathematics: ["Exercise 9.2 Q1-12", "Practice set: Linear equations word problems", "Revision worksheet: Mensuration"],
  Science: ["Draw & label animal cell", "Chapter 11 intext questions", "Prepare a model: Electric circuit"],
  "Social Science": ["Map work: Natural resources of India", "Notes: Judiciary", "Prepare a timeline of 1857 events"],
  "Computer Science": ["Python programs 5-8", "Create a slide deck on cyber safety"],
  "Environmental Studies": ["Collect 5 leaves and paste them", "Draw the water cycle"],
  Physics: ["Numericals: Gauss's law", "Derivation practice set"],
  Chemistry: ["Numericals on molarity", "Draw reaction mechanisms"],
};

function buildHomework(): Homework[] {
  const out: Homework[] = [];
  const rng = makeRng(88);
  let n = 0;
  const secs = ALL_SECTIONS.filter((s) => ["Class 8-A", "Class 8-B", "Class 10-A", "Class 5-A", "Class 4-A", "Class 12-A", "Class 7-A", "Class 6-A", "Class 9-A"].includes(s.classKey));
  for (const sec of secs) {
    const subs = subjectsFor(sec.className, "Science");
    const count = sec.classKey === "Class 8-A" ? 8 : 4;
    for (let i = 0; i < count; i++) {
      n++;
      const subject = subs[i % subs.length];
      const tt = TIMETABLE.find((t) => t.classKey === sec.classKey && t.subject === subject);
      const titles = HW_TITLES[subject] ?? HW_TITLES.English;
      const offset = rng.int(-6, 1);
      out.push({
        id: `hw_${n}`,
        classKey: sec.classKey,
        subject,
        title: titles[i % titles.length],
        description: "Complete in your notebook, neatly, and submit on the due date. Parents may help with research but not with writing.",
        assignedBy: tt?.teacher ?? sec.classTeacher,
        assignedOn: addDays(TODAY, offset - 2),
        dueDate: addDays(TODAY, offset + 3),
        status: offset + 3 < 0 ? "Closed" : "Active",
      });
    }
  }
  return out;
}
export const HOMEWORK: Homework[] = buildHomework();

export interface Assignment {
  id: string;
  classKey: string;
  subject: string;
  title: string;
  type: "Project" | "Lab Record" | "Presentation" | "Research" | "Portfolio";
  maxMarks: number;
  assignedOn: string;
  dueDate: string;
  submitted: number;
  total: number;
  status: "Open" | "Closed" | "Graded";
  assignedBy: string;
}

const ASG: [string, string, Assignment["type"], string][] = [
  ["Science", "Working model: Water purification", "Project", "Class 8-A"],
  ["English", "Book review: The Story of My Experiments with Truth", "Research", "Class 8-A"],
  ["Social Science", "Heritage site presentation", "Presentation", "Class 8-A"],
  ["Mathematics", "Math in daily life: portfolio", "Portfolio", "Class 8-A"],
  ["Computer Science", "Mini project: Student marks calculator in Python", "Project", "Class 10-A"],
  ["Physics", "Practical file: Experiments 1-10", "Lab Record", "Class 12-A"],
  ["Chemistry", "Investigatory project: Water hardness", "Project", "Class 12-A"],
  ["English", "Speech: My idea of a smart city", "Presentation", "Class 10-A"],
  ["Environmental Studies", "My Plant diary", "Portfolio", "Class 5-A"],
  ["Science", "Solar system chart", "Project", "Class 6-A"],
];

export const ASSIGNMENTS: Assignment[] = ASG.map((a, i) => {
  const sec = ALL_SECTIONS.find((s) => s.classKey === a[3])!;
  const total = STUDENTS.filter((s) => s.classKey === sec.classKey).length;
  const closed = i % 4 === 3;
  const tt = TIMETABLE.find((t) => t.classKey === a[3] && t.subject === a[0]);
  return {
    id: `asg_${i + 1}`,
    classKey: a[3],
    subject: a[0],
    title: a[1],
    type: a[2],
    maxMarks: a[2] === "Project" ? 20 : 10,
    assignedOn: addDays(TODAY, -12 + i),
    dueDate: addDays(TODAY, closed ? -3 : 4 + i),
    submitted: closed ? total : Math.round(total * (0.3 + 0.07 * i)),
    total,
    status: closed ? (i % 8 === 3 ? "Graded" : "Closed") : "Open",
    assignedBy: tt?.teacher ?? sec.classTeacher,
  };
});

export function submissionStatus(studentId: string, itemId: string, dueDate: string): "Submitted" | "Pending" | "Late" {
  const h = hash01(studentId + itemId);
  if (h < 0.7) return "Submitted";
  return dueDate < TODAY ? "Late" : "Pending";
}
