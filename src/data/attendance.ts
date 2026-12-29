import { hash01, makeRng, recentSchoolDays, addDays, TODAY } from "./seed-utils";
import { ALL_SECTIONS } from "./institution";
import { EMPLOYEES, STUDENTS } from "./people";

export type AttStatus = "P" | "A" | "L" | "HD";
export const ATT_LABEL: Record<AttStatus, string> = { P: "Present", A: "Absent", L: "Leave", HD: "Half Day" };

export interface AttendanceSession {
  id: string; // `${date}|${classKey}`
  date: string;
  classKey: string;
  markedBy: string;
  marks: Record<string, AttStatus>;
}

export const SCHOOL_DAYS = recentSchoolDays(20);

function studentRate(id: string) {
  const st = STUDENTS.find((x) => x.id === id);
  if (st && (st.name === "Aarav Sharma" || st.name === "Diya Sharma")) return 0.97;
  return 0.8 + hash01(id) * 0.19; // 80% - 99%
}

function buildStudentAttendance(): AttendanceSession[] {
  const out: AttendanceSession[] = [];
  const rng = makeRng(555);
  const notMarkedToday = new Set(["Class 7-B", "Class 9-B", "Class 11-B", "UKG-A"]);
  for (const day of SCHOOL_DAYS) {
    for (const sec of ALL_SECTIONS) {
      if (day === TODAY && notMarkedToday.has(sec.classKey)) continue;
      const kids = STUDENTS.filter((s) => s.classKey === sec.classKey);
      const marks: Record<string, AttStatus> = {};
      for (const k of kids) {
        const roll = rng.next();
        const rate = studentRate(k.id);
        marks[k.id] = roll < rate ? "P" : roll < rate + (1 - rate) * 0.25 ? "L" : roll < rate + (1 - rate) * 0.3 ? "HD" : "A";
      }
      out.push({ id: `${day}|${sec.classKey}`, date: day, classKey: sec.classKey, markedBy: sec.classTeacher, marks });
    }
  }
  return out;
}
export const STUDENT_ATTENDANCE: AttendanceSession[] = buildStudentAttendance();

export interface StaffAttendanceDay {
  id: string; // date
  date: string;
  marks: Record<string, AttStatus>;
}

function buildStaffAttendance(): StaffAttendanceDay[] {
  const rng = makeRng(909);
  return SCHOOL_DAYS.map((day) => ({
    id: day,
    date: day,
    marks: Object.fromEntries(
      EMPLOYEES.map((e) => {
        if (e.status === "On Leave" && day >= addDays(TODAY, -5)) return [e.id, "L" as AttStatus];
        const r = rng.next();
        return [e.id, (r < 0.94 ? "P" : r < 0.965 ? "L" : r < 0.98 ? "HD" : "A") as AttStatus];
      }),
    ),
  }));
}
export const STAFF_ATTENDANCE: StaffAttendanceDay[] = buildStaffAttendance();

/* ------------------------------- Leaves -------------------------------- */

export interface LeaveRequest {
  id: string;
  empId: string;
  employee: string;
  department: string;
  type: "Casual Leave" | "Sick Leave" | "Earned Leave" | "Maternity Leave" | "Duty Leave";
  from: string;
  to: string;
  days: number;
  reason: string;
  appliedOn: string;
  status: "Pending" | "Approved" | "Rejected";
}

const LEAVE_REASONS = ["Family function out of station", "Viral fever, doctor advised rest", "Attending a CBSE training workshop", "Medical procedure of a family member", "Personal work", "Wedding in family"];

export const LEAVES: LeaveRequest[] = Array.from({ length: 18 }, (_, i) => {
  const r = makeRng(1200 + i);
  const e = EMPLOYEES[r.int(0, EMPLOYEES.length - 1)];
  const days = r.int(1, 4);
  const from = addDays(TODAY, r.int(-20, 14));
  const status: LeaveRequest["status"] = from > TODAY ? (r.chance(0.7) ? "Pending" : "Approved") : r.chance(0.85) ? "Approved" : "Rejected";
  return {
    id: `lv_${i + 1}`,
    empId: e.id,
    employee: e.name,
    department: e.department,
    type: r.pick(["Casual Leave", "Sick Leave", "Earned Leave", "Duty Leave"] as const),
    from,
    to: addDays(from, days - 1),
    days,
    reason: r.pick(LEAVE_REASONS),
    appliedOn: addDays(from, -r.int(1, 7)),
    status,
  };
});
// Persona teacher (Kavita Sharma = emp_016) has a pending request for portal demo
LEAVES.unshift({
  id: "lv_persona",
  empId: "emp_016",
  employee: "Kavita Sharma",
  department: "English & Languages",
  type: "Casual Leave",
  from: addDays(TODAY, 6),
  to: addDays(TODAY, 7),
  days: 2,
  reason: "Family function out of station",
  appliedOn: addDays(TODAY, -1),
  status: "Pending",
});

export interface StudentLeave {
  id: string;
  studentId: string;
  student: string;
  classKey: string;
  from: string;
  to: string;
  reason: string;
  status: "Pending" | "Approved" | "Rejected";
  appliedBy: string;
}

export const STUDENT_LEAVES: StudentLeave[] = Array.from({ length: 14 }, (_, i) => {
  const r = makeRng(2200 + i);
  const s = STUDENTS[r.int(0, STUDENTS.length - 1)];
  const from = addDays(TODAY, r.int(-15, 8));
  return {
    id: `sl_${i + 1}`,
    studentId: s.id,
    student: s.name,
    classKey: s.classKey,
    from,
    to: addDays(from, r.int(0, 2)),
    reason: r.pick(["Fever and cold", "Family wedding", "Medical check-up", "Out of station", "Dental appointment", "Religious function"]),
    status: from > TODAY ? "Pending" : r.chance(0.9) ? "Approved" : "Rejected",
    appliedBy: "Parent",
  };
});

/* ------------------------------ Aggregates ----------------------------- */

export function studentAttendancePct(studentId: string, sessions = STUDENT_ATTENDANCE) {
  let present = 0, total = 0;
  for (const s of sessions) {
    const m = s.marks[studentId];
    if (!m) continue;
    total++;
    if (m === "P") present++;
    else if (m === "HD") present += 0.5;
  }
  return { present, total, pct: total ? Math.round((present / total) * 1000) / 10 : 0 };
}
