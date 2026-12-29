import {
  LayoutDashboard, Building2, Globe, UserPlus, GraduationCap, Users, Briefcase, BookOpen, CalendarCheck, ClipboardList,
  Wallet, UserCog, Library, Bus, BedDouble, Boxes, Megaphone, ShieldCheck, BarChart3, type LucideIcon,
} from "lucide-react";

export interface NavSection { slug: string; title: string; hidden?: boolean }
export interface NavModule {
  slug: string;
  title: string;
  description: string;
  icon: LucideIcon;
  group: string;
  sections: NavSection[];
}

const s = (slug: string, title: string, hidden = false): NavSection => ({ slug, title, hidden });

export const NAV_MODULES: NavModule[] = [
  {
    slug: "institution", title: "Institution", icon: Building2, group: "Institution",
    description: "Profile, academic structure, rooms, grading and global settings.",
    sections: [s("profile", "Institution Profile"), s("sessions", "Academic Sessions"), s("departments", "Departments"), s("classes", "Classes & Sections"), s("subjects", "Subjects"), s("classrooms", "Classrooms & Labs"), s("grading", "Grading Systems"), s("settings", "Institution Settings")],
  },
  {
    slug: "frontstore", title: "Frontstore", icon: Globe, group: "Website",
    description: "Manage the public school website: themes, content, SEO and publishing.",
    sections: [s("overview", "Website Overview"), s("pages", "Pages"), s("themes", "Theme Hub"), s("branding", "Branding"), s("layout", "Header & Footer"), s("menus", "Navigation Menus"), s("homepage", "Homepage Sections"), s("hero", "Hero Banners"), s("about", "About Section"), s("programs", "Courses & Programs"), s("schools", "Schools"), s("rankings", "Rankings & Accreditation"), s("placements", "Placements"), s("scholarships", "Scholarships"), s("faqs", "FAQs"), s("tour", "Campus Tour Banner"), s("faculty", "Faculty"), s("testimonials", "Testimonials"), s("gallery", "Gallery"), s("events", "Events"), s("news", "News & Announcements"), s("facilities", "Infrastructure"), s("contact", "Contact Information"), s("media", "Media Library"), s("seo", "SEO Settings"), s("enquiries", "Website Enquiries"), s("preview", "Preview & Publish")],
  },
  {
    slug: "admissions", title: "Admissions", icon: UserPlus, group: "People",
    description: "Enquiries to enrolment: applications, verification and merit lists.",
    sections: [s("enquiries", "Admission Enquiries"), s("applications", "Online Applications"), s("review", "Application Review"), s("documents", "Document Verification"), s("merit", "Merit Lists"), s("enrollment", "Approval & Enrollment"), s("reports", "Admission Reports")],
  },
  {
    slug: "students", title: "Students", icon: GraduationCap, group: "People",
    description: "Directory, profiles, documents, history and ID cards.",
    sections: [s("directory", "Student Directory"), s("profile", "Student Profile", true), s("id-cards", "ID Cards")],
  },
  {
    slug: "parents", title: "Parents", icon: Users, group: "People",
    description: "Guardians, linked students and communication history.",
    sections: [s("directory", "Parent Directory"), s("communication", "Communication History")],
  },
  {
    slug: "staff", title: "Teachers & Staff", icon: Briefcase, group: "People",
    description: "Employee directory, designations, attendance, leave and salary.",
    sections: [s("directory", "Employee Directory"), s("profile", "Employee Profile", true), s("departments", "Departments"), s("designations", "Designations"), s("attendance", "Staff Attendance"), s("leaves", "Leave Management"), s("salary", "Salary Information")],
  },
  {
    slug: "academics", title: "Academics", icon: BookOpen, group: "Academics",
    description: "Classes, allocation, timetable, lesson plans, syllabus and homework.",
    sections: [s("sessions", "Academic Sessions"), s("classes", "Classes & Sections"), s("subjects", "Subjects"), s("allocation", "Class & Subject Allocation"), s("timetable", "Timetables"), s("lesson-plans", "Lesson Plans"), s("syllabus", "Syllabus"), s("homework", "Homework"), s("assignments", "Assignments")],
  },
  {
    slug: "attendance", title: "Attendance", icon: CalendarCheck, group: "Academics",
    description: "Daily marking, monthly registers, reports and leave records.",
    sections: [s("students", "Student Attendance"), s("staff", "Teacher & Staff Attendance"), s("monthly", "Monthly Attendance"), s("reports", "Attendance Reports"), s("leaves", "Leave Records")],
  },
  {
    slug: "exams", title: "Examinations", icon: ClipboardList, group: "Academics",
    description: "Exam types, schedules, marks, results and report cards.",
    sections: [s("types", "Examination Types"), s("schedule", "Examination Schedules"), s("marks", "Subject-wise Marks"), s("grading", "Grading"), s("results", "Results"), s("report-cards", "Report Cards"), s("analytics", "Performance Analytics")],
  },
  {
    slug: "fees", title: "Fees & Finance", icon: Wallet, group: "Finance & HR",
    description: "Fee structures, invoicing, collection, concessions and expenses.",
    sections: [s("categories", "Fee Categories"), s("structures", "Fee Structures"), s("class-fees", "Class-wise Fees"), s("assignments", "Student Fee Assignments"), s("invoices", "Invoices"), s("collection", "Fee Collection"), s("pending", "Pending Payments"), s("discounts", "Discounts"), s("scholarships", "Scholarships"), s("receipts", "Receipts"), s("expenses", "Expenses"), s("reports", "Financial Reports")],
  },
  {
    slug: "hr", title: "HR & Payroll", icon: UserCog, group: "Finance & HR",
    description: "Leave approvals, payroll, salary structures and payslips.",
    sections: [s("employees", "Employee Management"), s("departments", "Departments"), s("leave-requests", "Leave Requests & Approvals"), s("payroll", "Payroll"), s("structures", "Salary Structures"), s("payslips", "Payslips"), s("reports", "HR Reports")],
  },
  {
    slug: "library", title: "Library", icon: Library, group: "Campus Services",
    description: "Inventory, circulation, due dates and fines.",
    sections: [s("books", "Book Inventory"), s("categories", "Categories"), s("authors", "Authors"), s("circulation", "Issue & Return"), s("fines", "Due Dates & Fines"), s("reports", "Library Reports")],
  },
  {
    slug: "transport", title: "Transport", icon: Bus, group: "Campus Services",
    description: "Fleet, drivers, routes, stops and student allocation.",
    sections: [s("vehicles", "Vehicles"), s("drivers", "Drivers"), s("routes", "Routes"), s("stops", "Stops"), s("allocations", "Student Route Allocation"), s("maintenance", "Vehicle Maintenance")],
  },
  {
    slug: "hostel", title: "Hostel", icon: BedDouble, group: "Campus Services",
    description: "Buildings, rooms, allocation, residents, fees and visitors.",
    sections: [s("buildings", "Hostel Buildings"), s("rooms", "Rooms"), s("allocation", "Room Allocation"), s("residents", "Residents"), s("fees", "Hostel Fees"), s("visitors", "Visitor Records")],
  },
  {
    slug: "inventory", title: "Inventory & Assets", icon: Boxes, group: "Campus Services",
    description: "Stock, purchases, vendors, assets and maintenance.",
    sections: [s("categories", "Categories"), s("items", "Products & Supplies"), s("stock", "Stock Management"), s("purchases", "Purchase Records"), s("vendors", "Vendors"), s("assets", "Asset Allocation"), s("maintenance", "Maintenance Records")],
  },
  {
    slug: "communication", title: "Communication", icon: Megaphone, group: "Engagement",
    description: "Notices, broadcasts, events and multi-channel messaging.",
    sections: [s("notices", "Notices"), s("announcements", "Announcements"), s("events", "Events"), s("email", "Email"), s("sms", "SMS"), s("whatsapp", "WhatsApp"), s("parent-teacher", "Parent-Teacher Messages"), s("notifications", "Notification Center")],
  },
  {
    slug: "records", title: "Records & Compliance", icon: ShieldCheck, group: "Engagement",
    description: "Certificates, documents, visitors, grievances, alumni and accreditation.",
    sections: [s("certificates", "Certificates"), s("documents", "Document Management"), s("visitors", "Visitor Management"), s("complaints", "Complaints & Grievances"), s("discipline", "Student Discipline"), s("alumni", "Alumni"), s("placements", "Placements"), s("accreditation", "Accreditation & Compliance")],
  },
  {
    slug: "reports", title: "Reports & Analytics", icon: BarChart3, group: "Engagement",
    description: "Cross-module analytics for leadership.",
    sections: [s("overview", "Overview"), s("academic", "Academic"), s("finance", "Finance"), s("operations", "Operations")],
  },
];

export const DASHBOARD_ITEM = { slug: "dashboard", title: "Dashboard", icon: LayoutDashboard };

export const GROUP_ORDER = ["Institution", "Website", "People", "Academics", "Finance & HR", "Campus Services", "Engagement"];

export function getModule(slug: string) {
  return NAV_MODULES.find((m) => m.slug === slug);
}
export function modulePath(slug: string, section?: string) {
  const m = getModule(slug);
  const first = m?.sections.find((x) => !x.hidden)?.slug;
  return `/admin/${slug}/${section ?? first ?? ""}`.replace(/\/$/, "");
}
