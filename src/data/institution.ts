import { TODAY } from "./seed-utils";

export interface Institution {
  id: string;
  name: string;
  shortName: string;
  tagline: string;
  type: string;
  board: string;
  established: number;
  affiliationNo: string;
  udiseCode: string;
  principal: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  medium: string;
  currentSession: string;
  logoUrl: string;
  timezone: string;
  currency: string;
  workingDays: string;
  schoolTiming: string;
  [k: string]: string | number;
}

export const INSTITUTION_SEED: Institution = {
  id: "inst_mvu",
  name: "Meridian Valley University",
  shortName: "MVU",
  tagline: "Learn. Lead. Leave a mark.",
  type: "University + K-12 School Wing",
  board: "UGC & AICTE approved · NAAC A+ · CBSE (school wing)",
  established: 2009,
  affiliationNo: "2730412",
  udiseCode: "03110503214",
  principal: "Dr. Sunita Rao",
  email: "info@mvu.edu.in",
  phone: "+91 172 450 8900",
  website: "www.mvu.edu.in",
  address: "Knowledge Park, Sector 82, JLPL Industrial Area",
  city: "Mohali",
  state: "Punjab",
  pincode: "140306",
  medium: "English",
  currentSession: "2026-27",
  logoUrl: "",
  timezone: "Asia/Kolkata (IST)",
  currency: "INR (₹)",
  workingDays: "Monday – Friday",
  schoolTiming: "08:00 AM – 02:30 PM",
};

export interface AcademicSession {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  terms: number;
  status: "Current" | "Completed" | "Upcoming";
}

export const SESSIONS: AcademicSession[] = [
  { id: "ses_2527", name: "2025-26", startDate: "2025-04-01", endDate: "2026-03-31", terms: 2, status: "Completed" },
  { id: "ses_2627", name: "2026-27", startDate: "2026-04-01", endDate: "2027-03-31", terms: 2, status: "Current" },
  { id: "ses_2728", name: "2027-28", startDate: "2027-04-01", endDate: "2028-03-31", terms: 2, status: "Upcoming" },
  { id: "ses_2425", name: "2024-25", startDate: "2024-04-01", endDate: "2025-03-31", terms: 2, status: "Completed" },
];

export interface Department {
  id: string;
  name: string;
  code: string;
  wing: "School" | "College" | "Administration";
  head: string;
  staffCount: number;
  description: string;
}

export const DEPARTMENTS: Department[] = [
  { id: "dep_eng", name: "English & Languages", code: "ENG", wing: "School", head: "Kavita Sharma", staffCount: 6, description: "English, Hindi and Sanskrit across all classes." },
  { id: "dep_mat", name: "Mathematics", code: "MAT", wing: "School", head: "Anil Verma", staffCount: 5, description: "Mathematics and applied maths, Class 1-12." },
  { id: "dep_sci", name: "Science", code: "SCI", wing: "School", head: "Sandeep Iyer", staffCount: 6, description: "Physics, Chemistry, Biology and integrated science." },
  { id: "dep_soc", name: "Social Science & Commerce", code: "SOC", wing: "School", head: "Deepak Yadav", staffCount: 4, description: "History, Geography, Civics, Economics, Accountancy." },
  { id: "dep_cs", name: "Computer Science & IT", code: "CSE", wing: "School", head: "Vivek Chopra", staffCount: 3, description: "Computer Science, Informatics Practices and robotics club." },
  { id: "dep_pre", name: "Pre-Primary & Primary", code: "PRI", wing: "School", head: "Ritu Khanna", staffCount: 8, description: "Foundational and primary years, Nursery to Class 5." },
  { id: "dep_art", name: "Arts, Music & Sports", code: "ASP", wing: "School", head: "Harish Naidu", staffCount: 4, description: "Visual arts, music, dance and physical education." },
  { id: "dep_bca", name: "Computer Applications (BCA)", code: "BCA", wing: "College", head: "Prof. Arvind Pandey", staffCount: 5, description: "Undergraduate programme in computer applications." },
  { id: "dep_com", name: "Commerce (B.Com)", code: "COM", wing: "College", head: "Dr. Smita Kulkarni", staffCount: 4, description: "B.Com (Hons.) with finance and taxation electives." },
  { id: "dep_bba", name: "Management (BBA / MBA)", code: "MGT", wing: "College", head: "Dr. Farhan Ansari", staffCount: 4, description: "Business administration at UG and PG levels." },
  { id: "dep_adm", name: "Administration & Accounts", code: "ADM", wing: "Administration", head: "Neha Kapoor", staffCount: 9, description: "Front office, accounts, admissions, HR and records." },
  { id: "dep_sup", name: "Support Services", code: "SUP", wing: "Administration", head: "Harpreet Singh", staffCount: 12, description: "Transport, hostel, library, labs, security and housekeeping." },
];

export const CLASS_NAMES = [
  "Nursery", "LKG", "UKG",
  "Class 1", "Class 2", "Class 3", "Class 4", "Class 5",
  "Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12",
] as const;
export type ClassName = (typeof CLASS_NAMES)[number];

export function levelOf(c: string) {
  if (["Nursery", "LKG", "UKG"].includes(c)) return "Pre-Primary";
  const n = Number(c.replace("Class ", ""));
  if (n <= 5) return "Primary";
  if (n <= 8) return "Middle";
  if (n <= 10) return "Secondary";
  return "Senior Secondary";
}

export interface SchoolClass {
  id: string;
  name: string;
  level: string;
  board: string;
  medium: string;
  sectionCount: number;
  feeGroup: string;
}

export const SECTIONS_BY_CLASS: Record<string, string[]> = Object.fromEntries(
  CLASS_NAMES.map((c) => [c, ["Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12"].includes(c) ? ["A", "B"] : ["A"]]),
);

export const CLASSES: SchoolClass[] = CLASS_NAMES.map((name, i) => ({
  id: `cls_${i + 1}`,
  name,
  level: levelOf(name),
  board: i < 3 ? "Early Years (NEP 2020)" : "CBSE",
  medium: "English",
  sectionCount: SECTIONS_BY_CLASS[name].length,
  feeGroup: i < 3 ? "Foundation" : i < 8 ? "Primary" : i < 13 ? "Middle & Secondary" : "Senior Secondary",
}));

export const CLASS_TEACHERS: Record<string, string> = {
  "Nursery-A": "Sudha Das", "LKG-A": "Renu Bhatia", "UKG-A": "Ritu Khanna",
  "Class 1-A": "Mamta Agarwal", "Class 2-A": "Geeta Patel", "Class 3-A": "Savita Jain",
  "Class 4-A": "Poonam Singh", "Class 5-A": "Nandini Shetty",
  "Class 6-A": "Pooja Joshi", "Class 6-B": "Seema Gupta",
  "Class 7-A": "Nitin Kulkarni", "Class 7-B": "Divya Reddy",
  "Class 8-A": "Kavita Sharma", "Class 8-B": "Rahul Thakur",
  "Class 9-A": "Deepak Yadav", "Class 9-B": "Swati Banerjee",
  "Class 10-A": "Anil Verma", "Class 10-B": "Mahesh Bansal",
  "Class 11-A": "Vivek Chopra", "Class 11-B": "Anjali Desai",
  "Class 12-A": "Sandeep Iyer", "Class 12-B": "Rekha Nair",
};

export interface Section {
  id: string;
  classKey: string;
  className: string;
  name: string;
  classTeacher: string;
  room: string;
  capacity: number;
}

export const ALL_SECTIONS: Section[] = CLASS_NAMES.flatMap((c, ci) =>
  SECTIONS_BY_CLASS[c].map((s, si) => ({
    id: `sec_${ci + 1}${s.toLowerCase()}`,
    classKey: `${c}-${s}`,
    className: c,
    name: s,
    classTeacher: CLASS_TEACHERS[`${c}-${s}`] ?? "Unassigned",
    room: `${ci < 3 ? "G" : ci < 8 ? "1" : ci < 11 ? "2" : "3"}${String(ci * 2 + si + 1).padStart(2, "0")}`,
    capacity: ci < 8 ? 20 : 32,
  })),
);

export const CLASS_KEYS = ALL_SECTIONS.map((s) => s.classKey);

export interface Subject {
  id: string;
  code: string;
  name: string;
  type: "Core" | "Language" | "Elective" | "Co-curricular";
  levels: string;
  periodsPerWeek: number;
  maxMarks: number;
  department: string;
}

export const SUBJECTS: Subject[] = [
  { id: "sub_eng", code: "ENG", name: "English", type: "Language", levels: "All", periodsPerWeek: 6, maxMarks: 100, department: "English & Languages" },
  { id: "sub_hin", code: "HIN", name: "Hindi", type: "Language", levels: "Nursery - Class 10", periodsPerWeek: 5, maxMarks: 100, department: "English & Languages" },
  { id: "sub_san", code: "SAN", name: "Sanskrit", type: "Language", levels: "Class 6 - 8", periodsPerWeek: 3, maxMarks: 100, department: "English & Languages" },
  { id: "sub_mat", code: "MAT", name: "Mathematics", type: "Core", levels: "All", periodsPerWeek: 7, maxMarks: 100, department: "Mathematics" },
  { id: "sub_evs", code: "EVS", name: "Environmental Studies", type: "Core", levels: "Class 1 - 5", periodsPerWeek: 4, maxMarks: 100, department: "Pre-Primary & Primary" },
  { id: "sub_sci", code: "SCI", name: "Science", type: "Core", levels: "Class 6 - 10", periodsPerWeek: 6, maxMarks: 100, department: "Science" },
  { id: "sub_sst", code: "SST", name: "Social Science", type: "Core", levels: "Class 6 - 10", periodsPerWeek: 5, maxMarks: 100, department: "Social Science & Commerce" },
  { id: "sub_phy", code: "PHY", name: "Physics", type: "Core", levels: "Class 11 - 12", periodsPerWeek: 6, maxMarks: 100, department: "Science" },
  { id: "sub_che", code: "CHE", name: "Chemistry", type: "Core", levels: "Class 11 - 12", periodsPerWeek: 6, maxMarks: 100, department: "Science" },
  { id: "sub_bio", code: "BIO", name: "Biology", type: "Elective", levels: "Class 11 - 12", periodsPerWeek: 6, maxMarks: 100, department: "Science" },
  { id: "sub_cs", code: "CSC", name: "Computer Science", type: "Elective", levels: "Class 3 - 12", periodsPerWeek: 3, maxMarks: 100, department: "Computer Science & IT" },
  { id: "sub_acc", code: "ACC", name: "Accountancy", type: "Elective", levels: "Class 11 - 12", periodsPerWeek: 6, maxMarks: 100, department: "Social Science & Commerce" },
  { id: "sub_bst", code: "BST", name: "Business Studies", type: "Elective", levels: "Class 11 - 12", periodsPerWeek: 5, maxMarks: 100, department: "Social Science & Commerce" },
  { id: "sub_eco", code: "ECO", name: "Economics", type: "Elective", levels: "Class 11 - 12", periodsPerWeek: 5, maxMarks: 100, department: "Social Science & Commerce" },
  { id: "sub_art", code: "ART", name: "Art & Craft", type: "Co-curricular", levels: "Nursery - Class 8", periodsPerWeek: 2, maxMarks: 50, department: "Arts, Music & Sports" },
  { id: "sub_pe", code: "PE", name: "Physical Education", type: "Co-curricular", levels: "All", periodsPerWeek: 2, maxMarks: 50, department: "Arts, Music & Sports" },
  { id: "sub_mus", code: "MUS", name: "Music & Dance", type: "Co-curricular", levels: "Nursery - Class 8", periodsPerWeek: 1, maxMarks: 50, department: "Arts, Music & Sports" },
  { id: "sub_gk", code: "GK", name: "General Knowledge", type: "Core", levels: "Nursery - Class 5", periodsPerWeek: 1, maxMarks: 50, department: "Pre-Primary & Primary" },
];

/** Subject names taught (and examined) for a class + optional stream. */
export function subjectsFor(className: string, stream?: string): string[] {
  const i = CLASS_NAMES.indexOf(className as ClassName);
  if (i < 0) return ["English", "Mathematics"];
  if (i < 3) return ["English", "Hindi", "Mathematics", "Environmental Studies"];
  if (i < 8) return ["English", "Hindi", "Mathematics", "Environmental Studies", "Computer Science"];
  if (i < 11) return ["English", "Hindi", "Mathematics", "Science", "Social Science", i === 8 ? "Sanskrit" : "Computer Science"];
  if (i < 13) return ["English", "Hindi", "Mathematics", "Science", "Social Science", "Computer Science"];
  return stream === "Commerce"
    ? ["English", "Accountancy", "Business Studies", "Economics", "Mathematics"]
    : ["English", "Physics", "Chemistry", "Mathematics", "Computer Science"];
}

export interface Classroom {
  id: string;
  name: string;
  building: string;
  floor: string;
  type: "Classroom" | "Laboratory" | "Library" | "Auditorium" | "Sports" | "Smart Class" | "Activity Room";
  capacity: number;
  status: "Available" | "In Use" | "Maintenance";
}

export const CLASSROOMS: Classroom[] = [
  { id: "rm_1", name: "G01 · Nursery Wing", building: "Foundation Block", floor: "Ground", type: "Activity Room", capacity: 24, status: "In Use" },
  { id: "rm_2", name: "G02 · LKG Room", building: "Foundation Block", floor: "Ground", type: "Classroom", capacity: 24, status: "In Use" },
  { id: "rm_3", name: "G03 · UKG Room", building: "Foundation Block", floor: "Ground", type: "Classroom", capacity: 24, status: "In Use" },
  { id: "rm_4", name: "101 · Class 1", building: "Primary Block", floor: "First", type: "Classroom", capacity: 30, status: "In Use" },
  { id: "rm_5", name: "205 · Class 8-A", building: "Main Block", floor: "Second", type: "Smart Class", capacity: 36, status: "In Use" },
  { id: "rm_6", name: "206 · Class 8-B", building: "Main Block", floor: "Second", type: "Classroom", capacity: 36, status: "In Use" },
  { id: "rm_7", name: "Physics Lab", building: "Science Block", floor: "First", type: "Laboratory", capacity: 40, status: "Available" },
  { id: "rm_8", name: "Chemistry Lab", building: "Science Block", floor: "First", type: "Laboratory", capacity: 40, status: "In Use" },
  { id: "rm_9", name: "Biology Lab", building: "Science Block", floor: "Second", type: "Laboratory", capacity: 36, status: "Available" },
  { id: "rm_10", name: "Computer Lab 1", building: "Tech Block", floor: "Ground", type: "Laboratory", capacity: 40, status: "In Use" },
  { id: "rm_11", name: "Computer Lab 2 (Robotics)", building: "Tech Block", floor: "First", type: "Laboratory", capacity: 30, status: "Maintenance" },
  { id: "rm_12", name: "Central Library", building: "Main Block", floor: "Third", type: "Library", capacity: 120, status: "In Use" },
  { id: "rm_13", name: "Aryabhatta Auditorium", building: "Main Block", floor: "Ground", type: "Auditorium", capacity: 450, status: "Available" },
  { id: "rm_14", name: "Indoor Sports Hall", building: "Sports Complex", floor: "Ground", type: "Sports", capacity: 200, status: "Available" },
  { id: "rm_15", name: "Smart Class 3 (Class 10)", building: "Main Block", floor: "Third", type: "Smart Class", capacity: 36, status: "In Use" },
  { id: "rm_16", name: "BCA Seminar Hall", building: "College Wing", floor: "First", type: "Smart Class", capacity: 80, status: "Available" },
];

export interface GradeBand {
  id: string;
  scheme: string;
  grade: string;
  minPct: number;
  maxPct: number;
  gradePoint: number;
  remark: string;
}

const cbse: [string, number, number, number, string][] = [
  ["A1", 91, 100, 10, "Outstanding"],
  ["A2", 81, 90, 9, "Excellent"],
  ["B1", 71, 80, 8, "Very Good"],
  ["B2", 61, 70, 7, "Good"],
  ["C1", 51, 60, 6, "Above Average"],
  ["C2", 41, 50, 5, "Average"],
  ["D", 33, 40, 4, "Needs Improvement"],
  ["E", 0, 32, 0, "Fail - Essential Repeat"],
];
const cgpa: [string, number, number, number, string][] = [
  ["O", 90, 100, 10, "Outstanding"],
  ["A+", 80, 89, 9, "Excellent"],
  ["A", 70, 79, 8, "Very Good"],
  ["B+", 60, 69, 7, "Good"],
  ["B", 50, 59, 6, "Average"],
  ["C", 40, 49, 5, "Pass"],
  ["F", 0, 39, 0, "Fail"],
];

export const GRADE_BANDS: GradeBand[] = [
  ...cbse.map((g, i) => ({ id: `gr_c${i}`, scheme: "CBSE Scholastic (9-point)", grade: g[0], minPct: g[1], maxPct: g[2], gradePoint: g[3], remark: g[4] })),
  ...cgpa.map((g, i) => ({ id: `gr_u${i}`, scheme: "College CGPA (10-point)", grade: g[0], minPct: g[1], maxPct: g[2], gradePoint: g[3], remark: g[4] })),
];

export function gradeFor(pct: number, scheme = "CBSE Scholastic (9-point)") {
  const bands = GRADE_BANDS.filter((b) => b.scheme === scheme);
  return bands.find((b) => pct >= b.minPct && pct <= b.maxPct) ?? bands[bands.length - 1];
}

export const SESSION_START = SESSIONS.find((s) => s.status === "Current")!.startDate;
export const DEMO_TODAY = TODAY;
