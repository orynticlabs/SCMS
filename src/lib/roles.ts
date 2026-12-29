import {
  ShieldCheck, Crown, Building, UserPlus, GraduationCap, BookUser, Users, Wallet, UserCog, Library, Bus, BedDouble, Contact, ClipboardList, type LucideIcon,
} from "lucide-react";
import { PERSONA_EMP, PERSONA_PARENT, PERSONA_STUDENT } from "@/data/people";

export type RoleId =
  | "super-admin" | "principal" | "institution-admin" | "admission-officer" | "teacher" | "student" | "parent"
  | "accountant" | "hr-manager" | "librarian" | "transport-manager" | "hostel-warden" | "receptionist" | "exam-coordinator";

/** true = every section, array = only these sections */
export type Access = true | string[];

export interface RoleDef {
  id: RoleId;
  label: string;
  icon: LucideIcon;
  group: "Administration" | "Staff" | "Portals";
  shell: "admin" | "portal";
  home: string;
  persona: { name: string; title: string; email: string; entityId?: string };
  blurb: string;
  access: Record<string, Access>;
}

const ALL = "*";

export const ROLES: RoleDef[] = [
  {
    id: "super-admin", label: "Super Admin", icon: Crown, group: "Administration", shell: "admin", home: "/admin",
    persona: { name: "Vikram Malhotra", title: "Owner & Super Admin", email: "vikram@mvu.edu.in" },
    blurb: "Full control of the institution, website, finance and settings.",
    access: { [ALL]: true },
  },
  {
    id: "principal", label: "Principal", icon: ShieldCheck, group: "Administration", shell: "admin", home: "/admin",
    persona: { name: "Dr. Sunita Rao", title: "Principal", email: "principal@mvu.edu.in", entityId: PERSONA_EMP.principal },
    blurb: "Academic leadership: approvals, performance, staff and reports.",
    access: {
      admissions: true, students: true, parents: true, staff: true, academics: true, attendance: true, exams: true,
      fees: ["invoices", "pending", "reports", "scholarships", "discounts", "expenses"], hr: ["leave-requests", "reports"], library: ["reports"],
      communication: true, records: true, reports: true, frontstore: ["overview", "preview", "pages", "news", "events"], institution: ["profile", "sessions", "departments", "classes", "subjects", "grading"],
    },
  },
  {
    id: "institution-admin", label: "Institution Admin", icon: Building, group: "Administration", shell: "admin", home: "/admin",
    persona: { name: "Neha Kapoor", title: "Institution Administrator", email: "neha.kapoor@mvu.edu.in", entityId: PERSONA_EMP.institutionAdmin },
    blurb: "Day-to-day operations, records, website and campus services.",
    access: {
      institution: true, frontstore: true, admissions: true, students: true, parents: true, staff: ["directory", "profile", "departments", "designations"], academics: true, communication: true,
      transport: true, hostel: true, inventory: true, records: true, library: ["books", "categories", "authors"], reports: ["overview", "operations"],
    },
  },
  {
    id: "admission-officer", label: "Admission Officer", icon: UserPlus, group: "Staff", shell: "admin", home: "/admin",
    persona: { name: "Pooja Bhatia", title: "Admission Officer", email: "admissions@mvu.edu.in", entityId: PERSONA_EMP.admissionOfficer },
    blurb: "Enquiries, applications, verification and enrolment.",
    access: { admissions: true, students: ["directory", "profile"], communication: ["email", "sms", "whatsapp"], frontstore: ["enquiries"], records: ["visitors"] },
  },
  {
    id: "teacher", label: "Teacher", icon: BookUser, group: "Portals", shell: "portal", home: "/portal/teacher",
    persona: { name: "Kavita Sharma", title: "PGT English · Class Teacher 8-A", email: "kavita.sharma@mvu.edu.in", entityId: PERSONA_EMP.teacher },
    blurb: "Classes, attendance, marks, homework and lesson plans.",
    access: {},
  },
  {
    id: "student", label: "Student", icon: GraduationCap, group: "Portals", shell: "portal", home: "/portal/student",
    persona: { name: "Aarav Sharma", title: "Class 8-A · Roll 1", email: "aarav.sharma@students.mvu.edu.in", entityId: PERSONA_STUDENT },
    blurb: "Timetable, homework, results, fees and library.",
    access: {},
  },
  {
    id: "parent", label: "Parent", icon: Users, group: "Portals", shell: "portal", home: "/portal/parent",
    persona: { name: "Rakesh Sharma", title: "Parent of Aarav (8-A) & Diya (4-A)", email: "rakesh.sharma@gmail.com", entityId: PERSONA_PARENT },
    blurb: "Children's progress, attendance, fees and teacher chat.",
    access: {},
  },
  {
    id: "accountant", label: "Accountant", icon: Wallet, group: "Staff", shell: "admin", home: "/admin",
    persona: { name: "Manoj Agarwal", title: "Accountant", email: "accounts@mvu.edu.in", entityId: PERSONA_EMP.accountant },
    blurb: "Invoicing, collections, receipts, expenses and reports.",
    access: { fees: true, students: ["directory", "profile"], reports: ["finance"], communication: ["sms", "email"] },
  },
  {
    id: "hr-manager", label: "HR Manager", icon: UserCog, group: "Staff", shell: "admin", home: "/admin",
    persona: { name: "Shalini Iyer", title: "HR Manager", email: "hr@mvu.edu.in", entityId: PERSONA_EMP.hr },
    blurb: "Employees, leave, staff attendance and payroll.",
    access: { staff: true, hr: true, attendance: ["staff", "leaves"], records: ["documents"], reports: ["overview"] },
  },
  {
    id: "librarian", label: "Librarian", icon: Library, group: "Staff", shell: "admin", home: "/admin",
    persona: { name: "Ramesh Nair", title: "Librarian", email: "library@mvu.edu.in", entityId: PERSONA_EMP.librarian },
    blurb: "Catalogue, circulation, overdue books and fines.",
    access: { library: true, students: ["directory"] },
  },
  {
    id: "transport-manager", label: "Transport Manager", icon: Bus, group: "Staff", shell: "admin", home: "/admin",
    persona: { name: "Harpreet Singh", title: "Transport Manager", email: "transport@mvu.edu.in", entityId: PERSONA_EMP.transport },
    blurb: "Fleet, drivers, routes and student allocation.",
    access: { transport: true, students: ["directory"], communication: ["sms", "notices"] },
  },
  {
    id: "hostel-warden", label: "Hostel Warden", icon: BedDouble, group: "Staff", shell: "admin", home: "/admin",
    persona: { name: "Meenakshi Pillai", title: "Hostel Warden", email: "hostel@mvu.edu.in", entityId: PERSONA_EMP.warden },
    blurb: "Rooms, residents, hostel fees and visitors.",
    access: { hostel: true, students: ["directory"], records: ["complaints"] },
  },
  {
    id: "receptionist", label: "Receptionist", icon: Contact, group: "Staff", shell: "admin", home: "/admin",
    persona: { name: "Priya Das", title: "Front Office", email: "frontoffice@mvu.edu.in", entityId: PERSONA_EMP.receptionist },
    blurb: "Visitors, enquiries, notices and front-desk tasks.",
    access: { admissions: ["enquiries"], records: ["visitors", "certificates"], communication: ["notices", "events", "notifications"], students: ["directory"], staff: ["directory"] },
  },
  {
    id: "exam-coordinator", label: "Exam Coordinator", icon: ClipboardList, group: "Staff", shell: "admin", home: "/admin",
    persona: { name: "Dr. Alok Mishra", title: "Examination Coordinator", email: "exams@mvu.edu.in", entityId: PERSONA_EMP.examCoordinator },
    blurb: "Schedules, marks, results and report cards.",
    access: { exams: true, academics: ["timetable", "syllabus", "classes", "subjects"], students: ["directory"], attendance: ["students", "reports"], reports: ["academic"] },
  },
];

export const DEFAULT_ROLE: RoleId = "super-admin";
export const roleById = (id: string) => ROLES.find((r) => r.id === id) ?? ROLES[0];

export function canAccessModule(role: RoleDef, module: string): boolean {
  if (role.access[ALL]) return true;
  return !!role.access[module];
}
export function canAccessSection(role: RoleDef, module: string, section: string): boolean {
  if (role.access[ALL]) return true;
  const a = role.access[module];
  if (!a) return false;
  return a === true || a.includes(section);
}
