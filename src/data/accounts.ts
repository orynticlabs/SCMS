import type { RoleId } from "@/lib/roles";

/**
 * Demo credentials. This is a frontend-only proof of concept: there is no server,
 * so sign-in is validated against this list in the browser and nothing is secret.
 */
export interface DemoAccount { roleId: RoleId; loginId: string; password: string }

export const ACCOUNTS: DemoAccount[] = [
  { roleId: "super-admin", loginId: "MVU-SA-001", password: "Super@123" },
  { roleId: "principal", loginId: "MVU-PR-001", password: "Principal@123" },
  { roleId: "institution-admin", loginId: "MVU-IA-001", password: "Instadmin@123" },
  { roleId: "admission-officer", loginId: "MVU-AO-001", password: "Admission@123" },
  { roleId: "accountant", loginId: "MVU-AC-001", password: "Accounts@123" },
  { roleId: "hr-manager", loginId: "MVU-HR-001", password: "Hrmanager@123" },
  { roleId: "librarian", loginId: "MVU-LB-001", password: "Library@123" },
  { roleId: "transport-manager", loginId: "MVU-TM-001", password: "Transport@123" },
  { roleId: "hostel-warden", loginId: "MVU-HW-001", password: "Hostel@123" },
  { roleId: "receptionist", loginId: "MVU-RC-001", password: "Reception@123" },
  { roleId: "exam-coordinator", loginId: "MVU-EX-001", password: "Exams@123" },
  { roleId: "teacher", loginId: "MVU-T-016", password: "Teacher@123" },
  { roleId: "student", loginId: "MVS-2026-0105", password: "Student@123" },
  { roleId: "parent", loginId: "MVP-0001", password: "Parent@123" },
];

export function findAccount(loginId: string, password: string) {
  return ACCOUNTS.find((a) => a.loginId.toLowerCase() === loginId.trim().toLowerCase() && a.password === password);
}
export const accountFor = (roleId: string) => ACCOUNTS.find((a) => a.roleId === roleId);
