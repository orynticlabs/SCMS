import {
  LayoutDashboard, User, CalendarCheck, Clock, NotebookPen, FileText, ClipboardList, Trophy, ScrollText, Wallet, Receipt, Library, Bell, CalendarDays, FolderOpen,
  Users, TrendingUp, MessageSquare, School, UserSquare, PenLine, BookMarked, Plane, type LucideIcon,
} from "lucide-react";

export type PortalRole = "student" | "parent" | "teacher";
export interface PortalItem { slug: string; title: string; icon: LucideIcon }

const i = (slug: string, title: string, icon: LucideIcon): PortalItem => ({ slug, title, icon });

export const PORTAL_NAV: Record<PortalRole, PortalItem[]> = {
  student: [
    i("", "Dashboard", LayoutDashboard), i("profile", "My Profile", User), i("attendance", "Attendance", CalendarCheck), i("timetable", "Timetable", Clock),
    i("homework", "Homework", NotebookPen), i("assignments", "Assignments", FileText), i("exams", "Examinations", ClipboardList), i("results", "Results", Trophy),
    i("report-cards", "Report Cards", ScrollText), i("fees", "Fees", Wallet), i("payments", "Payment History", Receipt), i("library", "Library", Library),
    i("notices", "Notices", Bell), i("events", "Events", CalendarDays), i("documents", "Documents", FolderOpen),
  ],
  parent: [
    i("", "Dashboard", LayoutDashboard), i("children", "Children", Users), i("attendance", "Attendance", CalendarCheck), i("performance", "Academic Performance", TrendingUp),
    i("timetable", "Timetable", Clock), i("fees", "Fee Details", Wallet), i("payments", "Payment History", Receipt), i("notices", "Notices", Bell),
    i("messages", "Teacher Communication", MessageSquare), i("events", "Events", CalendarDays),
  ],
  teacher: [
    i("", "Dashboard", LayoutDashboard), i("classes", "Assigned Classes", School), i("students", "Student Directory", UserSquare), i("attendance", "Mark Attendance", CalendarCheck),
    i("timetable", "Timetable", Clock), i("homework", "Homework", NotebookPen), i("assignments", "Assignments", FileText), i("marks", "Examination Marks", PenLine),
    i("lesson-plans", "Lesson Plans", BookMarked), i("leave", "Leave Requests", Plane), i("notices", "Notices", Bell),
  ],
};
