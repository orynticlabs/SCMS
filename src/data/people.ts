import {
  AREAS, BLOOD, FEMALE_ADULT, FEMALE_NAMES, MALE_ADULT, MALE_NAMES, OCCUPATIONS, SURNAMES,
  addDays, makeRng, phone, slugEmail, TODAY,
} from "./seed-utils";
import { CLASS_NAMES, SECTIONS_BY_CLASS, subjectsFor } from "./institution";

/* ------------------------------ Employees ------------------------------ */

export interface Employee {
  id: string;
  empCode: string;
  name: string;
  gender: "Male" | "Female";
  category: "Teaching" | "Non-Teaching" | "Administration";
  department: string;
  designation: string;
  qualification: string;
  experience: number;
  joiningDate: string;
  dob: string;
  phone: string;
  email: string;
  address: string;
  bloodGroup: string;
  basicSalary: number;
  status: "Active" | "On Leave" | "Resigned";
  subjects: string;
  classTeacherOf: string;
}

type Spec = [name: string, g: "Male" | "Female", cat: Employee["category"], dept: string, desig: string, qual: string, subjects: string, ct: string, salary: number];

const T = "Teaching", N = "Non-Teaching", A = "Administration";
const ROSTER: Spec[] = [
  ["Dr. Sunita Rao", "Female", A, "Administration & Accounts", "Principal", "Ph.D. (Education), M.Ed.", "", "", 185000],
  ["Rajesh Menon", "Male", A, "Administration & Accounts", "Vice Principal", "M.Sc., B.Ed.", "Physics", "", 142000],
  ["Neha Kapoor", "Female", A, "Administration & Accounts", "Institution Administrator", "MBA (Operations)", "", "", 78000],
  ["Pooja Bhatia", "Female", A, "Administration & Accounts", "Admission Officer", "MBA (Marketing)", "", "", 52000],
  ["Manoj Agarwal", "Male", A, "Administration & Accounts", "Accountant", "M.Com, Tally Certified", "", "", 58000],
  ["Shalini Iyer", "Female", A, "Administration & Accounts", "HR Manager", "MBA (HR)", "", "", 82000],
  ["Priya Das", "Female", A, "Administration & Accounts", "Receptionist", "B.A.", "", "", 28000],
  ["Dr. Alok Mishra", "Male", A, "Administration & Accounts", "Examination Coordinator", "Ph.D. (Chemistry), B.Ed.", "Chemistry", "", 98000],
  ["Ramesh Nair", "Male", N, "Support Services", "Librarian", "M.Lib.Sc.", "", "", 46000],
  ["Harpreet Singh", "Male", N, "Support Services", "Transport Manager", "B.A., Diploma in Logistics", "", "", 48000],
  ["Meenakshi Pillai", "Female", N, "Support Services", "Hostel Warden", "M.A. (Psychology)", "", "", 44000],
  ["Sunil Thakur", "Male", N, "Support Services", "Lab Assistant", "B.Sc.", "", "", 26000],
  ["Rashmi Joshi", "Female", N, "Support Services", "School Counsellor", "M.A. (Counselling Psychology)", "", "", 54000],
  ["Dinesh Pandey", "Male", N, "Support Services", "IT Administrator", "B.Tech (CSE)", "", "", 52000],
  ["Savitri Devi", "Female", N, "Support Services", "School Nurse", "GNM", "", "", 32000],
  ["Kavita Sharma", "Female", T, "English & Languages", "PGT English", "M.A. English, B.Ed.", "English", "Class 8-A", 68000],
  ["Anil Verma", "Male", T, "Mathematics", "Head of Mathematics", "M.Sc. Mathematics, B.Ed.", "Mathematics", "Class 10-A", 76000],
  ["Pooja Joshi", "Female", T, "English & Languages", "TGT Hindi", "M.A. Hindi, B.Ed.", "Hindi", "Class 6-A", 52000],
  ["Sandeep Iyer", "Male", T, "Science", "PGT Physics", "M.Sc. Physics, B.Ed.", "Physics", "Class 12-A", 74000],
  ["Rekha Nair", "Female", T, "Science", "PGT Chemistry", "M.Sc. Chemistry, B.Ed.", "Chemistry", "Class 12-B", 72000],
  ["Vivek Chopra", "Male", T, "Computer Science & IT", "PGT Computer Science", "MCA, B.Ed.", "Computer Science", "Class 11-A", 70000],
  ["Anjali Desai", "Female", T, "Science", "PGT Biology", "M.Sc. Zoology, B.Ed.", "Biology", "Class 11-B", 66000],
  ["Deepak Yadav", "Male", T, "Social Science & Commerce", "TGT Social Science", "M.A. History, B.Ed.", "Social Science", "Class 9-A", 56000],
  ["Swati Banerjee", "Female", T, "Science", "TGT Science", "M.Sc. Botany, B.Ed.", "Science", "Class 9-B", 55000],
  ["Nitin Kulkarni", "Male", T, "Mathematics", "TGT Mathematics", "M.Sc. Mathematics, B.Ed.", "Mathematics", "Class 7-A", 54000],
  ["Divya Reddy", "Female", T, "English & Languages", "TGT English", "M.A. English, B.Ed.", "English", "Class 7-B", 53000],
  ["Harish Naidu", "Male", T, "Arts, Music & Sports", "Head of Physical Education", "M.P.Ed.", "Physical Education", "", 58000],
  ["Radhika Mukherjee", "Female", T, "Arts, Music & Sports", "Art Teacher", "BFA, MFA", "Art & Craft", "", 46000],
  ["Gaurav Saxena", "Male", T, "Social Science & Commerce", "PGT Accountancy", "M.Com, B.Ed.", "Accountancy", "", 64000],
  ["Jyoti Mishra", "Female", T, "Social Science & Commerce", "PGT Economics", "M.A. Economics, B.Ed.", "Economics", "", 63000],
  ["Mahesh Bansal", "Male", T, "Science", "TGT Science", "M.Sc. Chemistry, B.Ed.", "Science", "Class 10-B", 57000],
  ["Seema Gupta", "Female", T, "Mathematics", "TGT Mathematics", "M.Sc. Mathematics, B.Ed.", "Mathematics", "Class 6-B", 52000],
  ["Rahul Thakur", "Male", T, "English & Languages", "TGT Sanskrit", "M.A. Sanskrit, B.Ed.", "Sanskrit", "Class 8-B", 51000],
  ["Nandini Shetty", "Female", T, "Pre-Primary & Primary", "PRT EVS", "B.A., B.Ed.", "Environmental Studies", "Class 5-A", 44000],
  ["Poonam Singh", "Female", T, "Pre-Primary & Primary", "PRT English", "B.A., B.Ed.", "English", "Class 4-A", 43000],
  ["Savita Jain", "Female", T, "Pre-Primary & Primary", "PRT", "B.Sc., B.Ed.", "Mathematics", "Class 3-A", 42000],
  ["Geeta Patel", "Female", T, "Pre-Primary & Primary", "PRT", "B.A., B.Ed.", "English", "Class 2-A", 41000],
  ["Mamta Agarwal", "Female", T, "Pre-Primary & Primary", "PRT", "B.A., B.Ed.", "Hindi", "Class 1-A", 40000],
  ["Ritu Khanna", "Female", T, "Pre-Primary & Primary", "Pre-Primary Teacher", "B.A., NTT", "Environmental Studies", "UKG-A", 36000],
  ["Renu Bhatia", "Female", T, "Pre-Primary & Primary", "Pre-Primary Teacher", "B.A., NTT", "English", "LKG-A", 35000],
  ["Sudha Das", "Female", T, "Pre-Primary & Primary", "Pre-Primary Teacher", "B.A., NTT", "English", "Nursery-A", 34000],
  ["Mohit Sinha", "Male", T, "Arts, Music & Sports", "Music & Dance Teacher", "Sangeet Visharad", "Music & Dance", "", 42000],
  ["Ajay Pandey", "Male", T, "Mathematics", "PGT Mathematics", "M.Sc. Mathematics, B.Ed.", "Mathematics", "", 66000],
  ["Ashok Chaudhary", "Male", T, "English & Languages", "PGT Hindi", "M.A. Hindi, B.Ed.", "Hindi", "", 60000],
  ["Prof. Arvind Pandey", "Male", T, "Computer Applications (BCA)", "Associate Professor", "M.Tech, Ph.D.", "Data Structures, DBMS", "", 92000],
  ["Dr. Smita Kulkarni", "Female", T, "Commerce (B.Com)", "Professor & Head", "M.Com, Ph.D.", "Corporate Accounting", "", 105000],
  ["Dr. Farhan Ansari", "Male", T, "Management (BBA / MBA)", "Professor & Head", "MBA, Ph.D.", "Marketing Management", "", 108000],
  ["Lakshmi Menon", "Female", T, "Computer Applications (BCA)", "Assistant Professor", "MCA, NET", "Web Technologies", "", 72000],
  ["Imran Siddiqui", "Male", T, "Management (BBA / MBA)", "Assistant Professor", "MBA (Finance)", "Financial Management", "", 70000],
];

export const EMPLOYEES: Employee[] = ROSTER.map((s, i) => {
  const r = makeRng(1000 + i);
  const [name, gender, category, department, designation, qualification, subjects, ct, salary] = s;
  const exp = category === "Administration" ? r.int(8, 24) : r.int(2, 22);
  const prefix = category === "Teaching" ? "T" : category === "Administration" ? "A" : "S";
  return {
    id: `emp_${String(i + 1).padStart(3, "0")}`,
    empCode: `MVU-${prefix}-${String(i + 1).padStart(3, "0")}`,
    name,
    gender,
    category,
    department,
    designation,
    qualification,
    experience: exp,
    joiningDate: addDays("2026-04-01", -Math.round(exp * 365 * 0.75) - r.int(0, 300)),
    dob: addDays("1990-01-01", -r.int(-3000, 5000)),
    phone: phone(r),
    email: slugEmail(name.replace(/^(Dr\.|Prof\.)\s*/, ""), "mvu.edu.in"),
    address: r.pick(AREAS),
    bloodGroup: r.pick(BLOOD),
    basicSalary: salary,
    status: i === 29 ? "On Leave" : i === 41 ? "On Leave" : "Active",
    subjects,
    classTeacherOf: ct,
  };
});

export const PERSONA_EMP = {
  principal: "emp_001",
  institutionAdmin: "emp_003",
  admissionOfficer: "emp_004",
  accountant: "emp_005",
  hr: "emp_006",
  receptionist: "emp_007",
  examCoordinator: "emp_008",
  librarian: "emp_009",
  transport: "emp_010",
  warden: "emp_011",
  teacher: "emp_016", // Kavita Sharma
};

/* ------------------------------ Students ------------------------------- */

export interface Student {
  id: string;
  admissionNo: string;
  name: string;
  gender: "Male" | "Female";
  dob: string;
  className: string;
  section: string;
  classKey: string;
  rollNo: number;
  stream: string;
  parentId: string;
  phone: string;
  email: string;
  address: string;
  bloodGroup: string;
  category: string;
  admissionDate: string;
  status: "Active" | "Inactive" | "Suspended" | "Transferred";
  house: string;
}

export interface Parent {
  id: string;
  name: string;
  relation: "Father" | "Mother" | "Guardian";
  phone: string;
  email: string;
  occupation: string;
  address: string;
  annualIncome: number;
  secondaryName: string;
  secondaryPhone: string;
}

const COUNT_PER_SECTION = (ci: number) => (ci < 8 ? 14 : 13);
const HOUSES = ["Aravali", "Nilgiri", "Himalaya", "Vindhya"];
const CATEGORIES = ["General", "General", "General", "OBC", "OBC", "SC", "EWS"];

function build() {
  const students: Student[] = [];
  const parents: Parent[] = [];
  const rng = makeRng(777);
  let sIdx = 0;
  let pIdx = 0;

  const makeParent = (surname: string, forcedName?: string): Parent => {
    pIdx++;
    const mother = !forcedName && rng.chance(0.22);
    const first = forcedName ?? (mother ? rng.pick(FEMALE_ADULT) : rng.pick(MALE_ADULT));
    const name = `${first} ${surname}`;
    const sec = mother ? `${rng.pick(MALE_ADULT)} ${surname}` : `${rng.pick(FEMALE_ADULT)} ${surname}`;
    const p: Parent = {
      id: `par_${String(pIdx).padStart(4, "0")}`,
      name,
      relation: mother ? "Mother" : "Father",
      phone: phone(rng),
      email: slugEmail(name),
      occupation: rng.pick(OCCUPATIONS),
      address: rng.pick(AREAS),
      annualIncome: rng.int(4, 38) * 50000,
      secondaryName: sec,
      secondaryPhone: phone(rng),
    };
    parents.push(p);
    return p;
  };

  // Personas first so they are stable: Aarav Sharma (8-A) + sibling Diya Sharma (4-A)
  const sharma = makeParent("Sharma", "Rakesh");
  sharma.occupation = "Software Engineer";
  sharma.address = "Sector 21, Dwarka, New Delhi";
  sharma.phone = "+91 98101 24680";
  sharma.email = "rakesh.sharma@gmail.com";
  sharma.secondaryName = "Anita Sharma";
  const personas: Record<string, { parent: Parent; name: string; gender: "Male" | "Female" }> = {
    "Class 8-A": { parent: sharma, name: "Aarav", gender: "Male" },
    "Class 4-A": { parent: sharma, name: "Diya", gender: "Female" },
  };

  const siblingPool: { parent: Parent; className: string }[] = [];

  const classesDesc = [...CLASS_NAMES].reverse();
  for (const className of classesDesc) {
    const ci = CLASS_NAMES.indexOf(className);
    for (const section of SECTIONS_BY_CLASS[className]) {
      const classKey = `${className}-${section}`;
      const n = COUNT_PER_SECTION(ci);
      for (let roll = 1; roll <= n; roll++) {
        sIdx++;
        const persona = roll === 1 ? personas[classKey] : undefined;
        const gender = persona?.gender ?? (rng.chance(0.5) ? "Male" : "Female");
        let parent: Parent;
        const sib = !persona && ci < 12 && rng.chance(0.07) ? siblingPool.find((p) => CLASS_NAMES.indexOf(p.className as never) > ci + 1) : undefined;
        if (persona) parent = persona.parent;
        else if (sib) parent = sib.parent;
        else parent = makeParent(rng.pick(SURNAMES));
        const surname = parent.name.split(" ").slice(-1)[0];
        const first = persona?.name ?? rng.pick(gender === "Male" ? MALE_NAMES : FEMALE_NAMES);
        const age = ci + 3 + (rng.chance(0.2) ? 1 : 0);
        const dob = `${2026 - age}-${String(rng.int(1, 12)).padStart(2, "0")}-${String(rng.int(1, 28)).padStart(2, "0")}`;
        const admYear = 2026 - Math.min(ci, rng.int(0, 8)) - (ci > 5 ? rng.int(0, 2) : 0);
        const name = `${first} ${surname}`;
        const stream = ci >= 13 ? (rng.chance(0.62) ? "Science" : "Commerce") : "";
        students.push({
          id: `stu_${String(sIdx).padStart(4, "0")}`,
          admissionNo: `MV${String(admYear).slice(2)}${String(1000 + sIdx)}`,
          name,
          gender,
          dob,
          className,
          section,
          classKey,
          rollNo: roll,
          stream,
          parentId: parent.id,
          phone: parent.phone,
          email: slugEmail(`${first}.${surname}`, "students.mvu.edu.in"),
          address: parent.address,
          bloodGroup: rng.pick(BLOOD),
          category: rng.pick(CATEGORIES),
          admissionDate: `${admYear}-04-${String(rng.int(1, 15)).padStart(2, "0")}`,
          status: rng.chance(0.012) ? "Suspended" : rng.chance(0.012) ? "Inactive" : "Active",
          house: rng.pick(HOUSES),
        });
        if (!persona && !sib && ci > 4 && rng.chance(0.3)) siblingPool.push({ parent, className });
      }
    }
  }
  // Order students by class ascending for friendlier default listing
  students.sort((a, b) => {
    const d = CLASS_NAMES.indexOf(a.className as never) - CLASS_NAMES.indexOf(b.className as never);
    return d || a.section.localeCompare(b.section) || a.rollNo - b.rollNo;
  });
  return { students, parents };
}

const built = build();
export const STUDENTS: Student[] = built.students;
export const PARENTS: Parent[] = built.parents;

export const PERSONA_STUDENT = STUDENTS.find((s) => s.name === "Aarav Sharma" && s.classKey === "Class 8-A")!.id;
export const PERSONA_CHILD2 = STUDENTS.find((s) => s.name === "Diya Sharma" && s.classKey === "Class 4-A")!.id;
export const PERSONA_PARENT = PARENTS[0].id;

export const studentById = (id: string) => STUDENTS.find((s) => s.id === id);
export const parentById = (id: string) => PARENTS.find((p) => p.id === id);
export const employeeByName = (n: string) => EMPLOYEES.find((e) => e.name === n);
export const subjectsOfStudent = (s: Student) => subjectsFor(s.className, s.stream);
export const DEMO_TODAY_STR = TODAY;

import { hash01 } from "./seed-utils";
export function usesTransport(s: Student) {
  return s.id === PERSONA_STUDENT || hash01(`tr${s.id}`) < 0.36;
}
export function isHostelResident(s: Student) {
  return CLASS_NAMES.indexOf(s.className as never) >= 11 && hash01(`ho${s.id}`) < 0.22;
}
