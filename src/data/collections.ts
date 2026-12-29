import { defineCollection } from "@/lib/store";
import * as inst from "./institution";
import * as ppl from "./people";
import * as acad from "./academics";
import * as att from "./attendance";
import * as ex from "./exams";
import * as fin from "./finance";
import * as ops from "./operations";
import * as com from "./comms";
import * as adm from "./admissions";
import * as xtr from "./extras";

export interface Submission { id: string; studentId: string; itemId: string; kind: "homework" | "assignment"; file: string; at: string }
export interface StudentDoc { id: string; studentId: string; name: string; type: string; size: string; uploadedOn: string; status: "Verified" | "Pending" }

export interface Designation { id: string; title: string; category: string; department: string; level: string; headcount: number; payBand: string }
const desigSeed: Designation[] = [...new Map(ppl.EMPLOYEES.map((e) => [e.designation, e])).values()].map((e, i) => ({
  id: `dsg_${i + 1}`, title: e.designation, category: e.category, department: e.department,
  level: /Principal|Vice|Head|Professor/.test(e.designation) ? "Leadership" : /PGT|Manager|Associate|Coordinator|Officer|Accountant/.test(e.designation) ? "Senior" : /TGT|Assistant|Librarian|Counsellor|Administrator/.test(e.designation) ? "Mid" : "Entry",
  headcount: ppl.EMPLOYEES.filter((x) => x.designation === e.designation).length,
  payBand: e.basicSalary >= 100000 ? "L4 · Leadership" : e.basicSalary >= 60000 ? "L3 · PGT / Professor" : e.basicSalary >= 45000 ? "L2 · TGT / Executive" : "L1 · PRT / Support",
}));

export interface SubjectAllocation { id: string; className: string; subject: string; teacher: string; periodsPerWeek: number; sections: string }
const allocSeed: SubjectAllocation[] = (() => {
  const m = new Map<string, { className: string; subject: string; teachers: Map<string, number>; periods: number; secs: Set<string> }>();
  for (const t of acad.TIMETABLE) {
    const className = t.classKey.split("-")[0];
    const k = `${className}|${t.subject}`;
    if (!m.has(k)) m.set(k, { className, subject: t.subject, teachers: new Map(), periods: 0, secs: new Set() });
    const e = m.get(k)!;
    e.teachers.set(t.teacher, (e.teachers.get(t.teacher) ?? 0) + 1);
    e.periods++;
    e.secs.add(t.classKey.split("-")[1]);
  }
  return [...m.values()].map((e, i) => ({ id: `sa_${i + 1}`, className: e.className, subject: e.subject, teacher: [...e.teachers.entries()].sort((a, b) => b[1] - a[1])[0][0], periodsPerWeek: Math.round(e.periods / e.secs.size), sections: [...e.secs].join(", ") }));
})();

/** Every persisted collection in the POC. Keys are stable localStorage names. */
export const C = {
  // institution
  sessions: defineCollection("sessions", inst.SESSIONS, "ses"),
  departments: defineCollection("departments", inst.DEPARTMENTS, "dep"),
  classes: defineCollection("classes", inst.CLASSES, "cls"),
  sections: defineCollection("sections", inst.ALL_SECTIONS, "sec"),
  subjects: defineCollection("subjects", inst.SUBJECTS, "sub"),
  classrooms: defineCollection("classrooms", inst.CLASSROOMS, "rm"),
  grading: defineCollection("grading", inst.GRADE_BANDS, "gr"),
  // people
  students: defineCollection("students", ppl.STUDENTS, "stu"),
  parents: defineCollection("parents", ppl.PARENTS, "par"),
  employees: defineCollection("employees", ppl.EMPLOYEES, "emp"),
  designations: defineCollection("designations", desigSeed, "dsg"),
  studentDocs: defineCollection<StudentDoc>("studentDocs", [], "sdoc"),
  submissions: defineCollection<Submission>("submissions", [], "sub"),
  // academics
  subjectAllocations: defineCollection("subjectAllocations", allocSeed, "sa"),
  timetable: defineCollection("timetable", acad.TIMETABLE, "tt"),
  lessonPlans: defineCollection("lessonPlans", acad.LESSON_PLANS, "lp"),
  syllabus: defineCollection("syllabus", acad.SYLLABUS, "syl"),
  homework: defineCollection("homework", acad.HOMEWORK, "hw"),
  assignments: defineCollection("assignments", acad.ASSIGNMENTS, "asg"),
  // attendance
  studentAttendance: defineCollection("studentAttendance", att.STUDENT_ATTENDANCE, "att"),
  staffAttendance: defineCollection("staffAttendance", att.STAFF_ATTENDANCE, "sa"),
  leaves: defineCollection("leaves", att.LEAVES, "lv"),
  studentLeaves: defineCollection("studentLeaves", att.STUDENT_LEAVES, "sl"),
  // exams
  examTypes: defineCollection("examTypes", ex.EXAM_TYPES, "ex"),
  examSchedule: defineCollection("examSchedule", ex.EXAM_SCHEDULE, "es"),
  marksheets: defineCollection("marksheets", ex.MARKSHEETS, "ms"),
  // finance
  feeCategories: defineCollection("feeCategories", fin.FEE_CATEGORIES, "fc"),
  feeStructures: defineCollection("feeStructures", fin.FEE_STRUCTURES, "fs"),
  classFees: defineCollection("classFees", fin.CLASS_FEES, "cf"),
  feeAssignments: defineCollection("feeAssignments", fin.FEE_ASSIGNMENTS, "fa"),
  invoices: defineCollection("invoices", fin.INVOICES, "inv"),
  receipts: defineCollection("receipts", fin.RECEIPTS, "rc"),
  discounts: defineCollection("discounts", fin.DISCOUNTS, "dc"),
  scholarships: defineCollection("scholarships", fin.SCHOLARSHIPS, "sc"),
  expenses: defineCollection("expenses", fin.EXPENSES, "exp"),
  salaryStructures: defineCollection("salaryStructures", fin.SALARY_STRUCTURES, "ss"),
  payroll: defineCollection("payroll", fin.PAYROLL, "pr"),
  // library
  books: defineCollection("books", ops.BOOK_LIST, "bk"),
  bookCategories: defineCollection("bookCategories", ops.BOOK_CATEGORIES, "bc"),
  authors: defineCollection("authors", ops.AUTHORS, "au"),
  bookIssues: defineCollection("bookIssues", ops.BOOK_ISSUES, "is"),
  // transport
  vehicles: defineCollection("vehicles", ops.VEHICLES, "vh"),
  drivers: defineCollection("drivers", ops.DRIVERS, "dr"),
  routes: defineCollection("routes", ops.ROUTES, "rt"),
  stops: defineCollection("stops", ops.STOPS, "st"),
  transportAllocations: defineCollection("transportAllocations", ops.TRANSPORT_ALLOCATIONS, "ta"),
  vehicleMaintenance: defineCollection("vehicleMaintenance", ops.VEHICLE_MAINTENANCE, "vm"),
  // hostel
  hostelBuildings: defineCollection("hostelBuildings", ops.HOSTEL_BUILDINGS, "hb"),
  hostelRooms: defineCollection("hostelRooms", ops.HOSTEL_ROOMS, "hr"),
  hostelResidents: defineCollection("hostelResidents", ops.HOSTEL_RESIDENTS, "hres"),
  hostelFees: defineCollection("hostelFees", ops.HOSTEL_FEES, "hf"),
  hostelVisitors: defineCollection("hostelVisitors", ops.HOSTEL_VISITORS, "hv"),
  // inventory
  invCategories: defineCollection("invCategories", ops.INV_CATEGORIES, "ic"),
  invItems: defineCollection("invItems", ops.INV_ITEMS, "it"),
  vendors: defineCollection("vendors", ops.VENDORS, "vn"),
  purchases: defineCollection("purchases", ops.PURCHASES, "po"),
  assets: defineCollection("assets", ops.ASSET_LIST, "as"),
  assetMaintenance: defineCollection("assetMaintenance", ops.ASSET_MAINTENANCE, "am"),
  // communication
  notices: defineCollection("notices", com.NOTICES, "nt"),
  announcements: defineCollection("announcements", com.ANNOUNCEMENTS, "an"),
  events: defineCollection("events", com.EVENTS, "ev"),
  messages: defineCollection("messages", com.MESSAGES, "ms"),
  templates: defineCollection("templates", com.TEMPLATES, "tp"),
  ptThreads: defineCollection("ptThreads", com.PT_THREADS, "pt"),
  parentComms: defineCollection("parentComms", com.PARENT_COMMS, "pc"),
  notifications: defineCollection("notifications", com.NOTIFICATIONS, "nf"),
  // admissions
  enquiries: defineCollection("enquiries", adm.ENQUIRIES, "enq"),
  applications: defineCollection("applications", adm.APPLICATIONS, "app"),
  admissionDocs: defineCollection("admissionDocs", adm.ADMISSION_DOCS, "ad"),
  // extras
  certificates: defineCollection("certificates", xtr.CERTIFICATES, "cert"),
  documents: defineCollection("documents", xtr.DOCUMENTS, "doc"),
  visitors: defineCollection("visitors", xtr.VISITORS, "vis"),
  complaints: defineCollection("complaints", xtr.COMPLAINTS, "cp"),
  discipline: defineCollection("discipline", xtr.DISCIPLINE, "dsc"),
  alumni: defineCollection("alumni", xtr.ALUMNI, "al"),
  placementDrives: defineCollection("placementDrives", xtr.PLACEMENT_DRIVES, "pd"),
  placementOffers: defineCollection("placementOffers", xtr.PLACEMENT_OFFERS, "pof"),
  accreditations: defineCollection("accreditations", xtr.ACCREDITATIONS, "ac"),
};

export type CollectionKey = keyof typeof C;
