import { hash01, makeRng, addDays, TODAY } from "./seed-utils";
import { CLASS_NAMES } from "./institution";
import { EMPLOYEES, STUDENTS, PERSONA_STUDENT, PERSONA_CHILD2, usesTransport, isHostelResident } from "./people";

export interface FeeCategory {
  id: string;
  name: string;
  code: string;
  frequency: "One-time" | "Monthly" | "Termly" | "Annual";
  mandatory: boolean;
  taxable: boolean;
  description: string;
}

export const FEE_CATEGORIES: FeeCategory[] = [
  { id: "fc_adm", name: "Admission Fee", code: "ADM", frequency: "One-time", mandatory: true, taxable: false, description: "Charged once at the time of enrolment." },
  { id: "fc_tui", name: "Tuition Fee", code: "TUI", frequency: "Termly", mandatory: true, taxable: false, description: "Core academic instruction fee." },
  { id: "fc_ann", name: "Annual Charges", code: "ANN", frequency: "Annual", mandatory: true, taxable: false, description: "Infrastructure, digital learning, diary and ID." },
  { id: "fc_lab", name: "Laboratory & Computer Fee", code: "LAB", frequency: "Annual", mandatory: true, taxable: false, description: "Science and computer lab consumables." },
  { id: "fc_act", name: "Activity & Sports Fee", code: "ACT", frequency: "Annual", mandatory: false, taxable: false, description: "Clubs, sports coaching and events." },
  { id: "fc_exa", name: "Examination Fee", code: "EXA", frequency: "Annual", mandatory: true, taxable: false, description: "Internal and board exam stationery and processing." },
  { id: "fc_tra", name: "Transport Fee", code: "TRA", frequency: "Termly", mandatory: false, taxable: false, description: "School bus service, zone based." },
  { id: "fc_hos", name: "Hostel Fee", code: "HOS", frequency: "Termly", mandatory: false, taxable: false, description: "Boarding, lodging and mess." },
  { id: "fc_lib", name: "Library Fee", code: "LIB", frequency: "Annual", mandatory: false, taxable: false, description: "Library membership and periodicals." },
  { id: "fc_lat", name: "Late Fee", code: "LAT", frequency: "One-time", mandatory: false, taxable: false, description: "₹50 per day after due date, capped at ₹1,000." },
];

export interface FeeStructure {
  id: string;
  name: string;
  appliesTo: string;
  components: string;
  frequency: string;
  installments: number;
  dueDay: string;
  lateFee: string;
  status: "Active" | "Draft" | "Archived";
}

export const FEE_STRUCTURES: FeeStructure[] = [
  { id: "fs_1", name: "Day Scholar - Foundation", appliesTo: "Nursery - UKG", components: "Tuition, Annual, Activity", frequency: "Termly", installments: 2, dueDay: "20th Apr / 20th Oct", lateFee: "₹50/day (max ₹1,000)", status: "Active" },
  { id: "fs_2", name: "Day Scholar - Primary", appliesTo: "Class 1 - 5", components: "Tuition, Annual, Lab, Activity, Exam", frequency: "Termly", installments: 2, dueDay: "20th Apr / 20th Oct", lateFee: "₹50/day (max ₹1,000)", status: "Active" },
  { id: "fs_3", name: "Day Scholar - Middle & Secondary", appliesTo: "Class 6 - 10", components: "Tuition, Annual, Lab, Activity, Exam", frequency: "Termly", installments: 2, dueDay: "20th Apr / 20th Oct", lateFee: "₹50/day (max ₹1,000)", status: "Active" },
  { id: "fs_4", name: "Day Scholar - Senior Secondary", appliesTo: "Class 11 - 12", components: "Tuition, Annual, Lab, Exam", frequency: "Termly", installments: 2, dueDay: "20th Apr / 20th Oct", lateFee: "₹50/day (max ₹1,000)", status: "Active" },
  { id: "fs_5", name: "Transport Add-on (Zone 1-3)", appliesTo: "All classes", components: "Transport", frequency: "Termly", installments: 2, dueDay: "20th Apr / 20th Oct", lateFee: "None", status: "Active" },
  { id: "fs_6", name: "Hostel Boarding Plan", appliesTo: "Class 9 - 12", components: "Hostel", frequency: "Termly", installments: 2, dueDay: "10th Apr / 10th Oct", lateFee: "₹100/day (max ₹2,000)", status: "Active" },
  { id: "fs_7", name: "Day Scholar - 2027-28 (draft)", appliesTo: "All classes", components: "Tuition, Annual, Lab, Activity, Exam", frequency: "Termly", installments: 2, dueDay: "20th Apr / 20th Oct", lateFee: "₹50/day (max ₹1,000)", status: "Draft" },
];

export interface ClassFee {
  id: string;
  className: string;
  tuition: number;
  annual: number;
  lab: number;
  activity: number;
  exam: number;
  total: number;
}

const TUITION = [42000, 44000, 46000, 52000, 54000, 56000, 58000, 60000, 66000, 69000, 72000, 78000, 84000, 90000, 96000];
export const CLASS_FEES: ClassFee[] = CLASS_NAMES.map((c, i) => {
  const lab = i < 3 ? 0 : i < 8 ? 2000 : 4000;
  const base = { tuition: TUITION[i], annual: 12000, lab, activity: 3000, exam: i < 3 ? 1000 : 2000 };
  return { id: `cf_${i + 1}`, className: c, ...base, total: Object.values(base).reduce((a, b) => a + b, 0) };
});

export interface FeeAssignment {
  id: string;
  studentId: string;
  student: string;
  classKey: string;
  structure: string;
  transport: "Yes" | "No";
  hostel: "Yes" | "No";
  concession: string;
  discountPct: number;
  annualPayable: number;
  status: "Active" | "On Hold";
}

const CONCESSIONS: [string, number][] = [["None", 0], ["Sibling Concession", 10], ["Staff Ward", 50], ["Merit Scholarship", 25], ["EWS Concession", 100 / 4]];

function concessionOf(id: string): [string, number] {
  const h = hash01(`cn${id}`);
  if (h < 0.78) return CONCESSIONS[0];
  if (h < 0.88) return CONCESSIONS[1];
  if (h < 0.91) return CONCESSIONS[2];
  if (h < 0.97) return CONCESSIONS[3];
  return CONCESSIONS[4];
}

const TRANSPORT_ANNUAL = 18000;
const HOSTEL_ANNUAL = 96000;

export const FEE_ASSIGNMENTS: FeeAssignment[] = STUDENTS.map((s) => {
  const cf = CLASS_FEES.find((c) => c.className === s.className)!;
  const [concession, discountPct] = s.id === PERSONA_STUDENT || s.id === PERSONA_CHILD2 ? CONCESSIONS[0] : concessionOf(s.id);
  const tr = usesTransport(s);
  const ho = isHostelResident(s);
  const gross = cf.total + (tr ? TRANSPORT_ANNUAL : 0) + (ho ? HOSTEL_ANNUAL : 0);
  const net = Math.round((gross - (cf.tuition * discountPct) / 100) / 10) * 10;
  const i = CLASS_NAMES.indexOf(s.className as never);
  return {
    id: `fa_${s.id}`,
    studentId: s.id,
    student: s.name,
    classKey: s.classKey,
    structure: ["Day Scholar - Foundation", "Day Scholar - Primary", "Day Scholar - Middle & Secondary", "Day Scholar - Senior Secondary"][i < 3 ? 0 : i < 8 ? 1 : i < 13 ? 2 : 3],
    transport: tr ? "Yes" : "No",
    hostel: ho ? "Yes" : "No",
    concession,
    discountPct,
    annualPayable: net,
    status: "Active",
  };
});

/* ------------------------------ Invoices -------------------------------- */

export type InvoiceStatus = "Paid" | "Partial" | "Pending" | "Overdue";

export interface Invoice {
  id: string;
  invoiceNo: string;
  studentId: string;
  student: string;
  classKey: string;
  title: string;
  amount: number;
  discount: number;
  paid: number;
  balance: number;
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
}

export interface Receipt {
  id: string;
  receiptNo: string;
  invoiceId: string;
  invoiceNo: string;
  studentId: string;
  student: string;
  classKey: string;
  amount: number;
  mode: "UPI" | "Card" | "Net Banking" | "Cash" | "Cheque" | "Bank Transfer";
  date: string;
  collectedBy: string;
  reference: string;
}

function build() {
  const invoices: Invoice[] = [];
  const receipts: Receipt[] = [];
  const rng = makeRng(8080);
  let inv = 1000, rc = 5000;
  const collectors = ["Manoj Agarwal", "Manoj Agarwal", "Manoj Agarwal", "Priya Das", "Online Portal"];
  for (const a of FEE_ASSIGNMENTS) {
    for (const term of [1, 2] as const) {
      inv++;
      const persona = a.studentId === PERSONA_STUDENT || a.studentId === PERSONA_CHILD2;
      const half = Math.round(a.annualPayable / 2 / 10) * 10;
      const discount = Math.round(((half * a.discountPct) / 100) / 10) * 10 * 0; // already netted in annualPayable
      const issueDate = term === 1 ? "2026-04-01" : "2026-10-01";
      const dueDate = persona && term === 2 ? "2027-01-10" : term === 1 ? "2026-04-20" : "2026-10-20";
      const h = hash01(`${a.studentId}t${term}`);
      let paid = 0;
      if (persona && term === 2) paid = a.studentId === PERSONA_CHILD2 ? Math.round(half * 0.5 / 10) * 10 : 0;
      else if (term === 1) paid = h < 0.95 ? half : h < 0.98 ? Math.round(half * (0.4 + (h % 0.1) * 5) / 10) * 10 : 0;
      else paid = h < 0.62 ? half : h < 0.76 ? Math.round(half * (0.3 + (h % 0.2) * 2) / 10) * 10 : 0;
      const balance = half - paid;
      const status: InvoiceStatus = balance === 0 ? "Paid" : paid > 0 ? (dueDate < TODAY ? "Overdue" : "Partial") : dueDate < TODAY ? "Overdue" : "Pending";
      const invoiceNo = `INV-26-${inv}`;
      invoices.push({
        id: `inv_${inv}`,
        invoiceNo,
        studentId: a.studentId,
        student: a.student,
        classKey: a.classKey,
        title: `Term ${term} Fee · 2026-27`,
        amount: half,
        discount,
        paid,
        balance,
        issueDate,
        dueDate,
        status,
      });
      if (paid > 0) {
        rc++;
        const base = term === 1 ? "2026-04-02" : "2026-10-02";
        // Most families pay near the due date; a long tail pays late (skewed, deterministic).
        const spread = term === 1 ? 150 : 84;
        const date = addDays(base, Math.floor(Math.pow(hash01(`${a.studentId}d${term}`), 2.2) * spread));
        receipts.push({
          id: `rc_${rc}`,
          receiptNo: `RCT-26-${rc}`,
          invoiceId: `inv_${inv}`,
          invoiceNo,
          studentId: a.studentId,
          student: a.student,
          classKey: a.classKey,
          amount: paid,
          mode: rng.pick(["UPI", "UPI", "Card", "Net Banking", "Cash", "Cheque", "Bank Transfer"] as const),
          date: date > TODAY ? addDays(TODAY, -rng.int(1, 20)) : date,
          collectedBy: rng.pick(collectors),
          reference: `TXN${rng.int(10000000, 99999999)}`,
        });
      }
    }
  }
  // A few payments land "today" and "yesterday" so the accounts desk always has live activity.
  receipts.forEach((r, i) => { if (i % 83 === 0) r.date = TODAY; else if (i % 61 === 0) r.date = addDays(TODAY, -1); });
  return { invoices, receipts };
}
const fin = build();
export const INVOICES: Invoice[] = fin.invoices;
export const RECEIPTS: Receipt[] = fin.receipts;

/* ---------------------------- Discounts etc. ----------------------------- */

export interface Discount {
  id: string;
  name: string;
  type: "Percentage" | "Flat";
  value: number;
  appliesTo: string;
  criteria: string;
  validTill: string;
  beneficiaries: number;
  status: "Active" | "Inactive";
}

export const DISCOUNTS: Discount[] = [
  { id: "dc_1", name: "Sibling Concession", type: "Percentage", value: 10, appliesTo: "Tuition Fee", criteria: "Second child onwards studying together", validTill: "2027-03-31", beneficiaries: FEE_ASSIGNMENTS.filter((a) => a.concession === "Sibling Concession").length, status: "Active" },
  { id: "dc_2", name: "Staff Ward Concession", type: "Percentage", value: 50, appliesTo: "Tuition Fee", criteria: "Children of confirmed staff", validTill: "2027-03-31", beneficiaries: FEE_ASSIGNMENTS.filter((a) => a.concession === "Staff Ward").length, status: "Active" },
  { id: "dc_3", name: "Early Bird Payment", type: "Flat", value: 1500, appliesTo: "Term Fee", criteria: "Paid within 7 days of invoice", validTill: "2026-10-31", beneficiaries: 118, status: "Inactive" },
  { id: "dc_4", name: "Annual Upfront Payment", type: "Percentage", value: 3, appliesTo: "Total Annual Fee", criteria: "Both terms paid together in April", validTill: "2027-04-30", beneficiaries: 0, status: "Active" },
  { id: "dc_5", name: "EWS Seat Concession (RTE)", type: "Percentage", value: 25, appliesTo: "Tuition Fee", criteria: "Verified EWS certificate", validTill: "2027-03-31", beneficiaries: FEE_ASSIGNMENTS.filter((a) => a.concession === "EWS Concession").length, status: "Active" },
];

export interface Scholarship {
  id: string;
  name: string;
  provider: string;
  coverage: string;
  criteria: string;
  budget: number;
  awarded: number;
  recipients: number;
  status: "Open" | "Awarded" | "Closed";
}

export const SCHOLARSHIPS: Scholarship[] = [
  { id: "sc_1", name: "Meridian Valley Merit Scholarship", provider: "Institution", coverage: "25% tuition", criteria: "≥ 90% in previous annual exam", budget: 600000, awarded: FEE_ASSIGNMENTS.filter((a) => a.concession === "Merit Scholarship").length * 14000, recipients: FEE_ASSIGNMENTS.filter((a) => a.concession === "Merit Scholarship").length, status: "Awarded" },
  { id: "sc_2", name: "Sports Excellence Award", provider: "Institution", coverage: "Up to 50% tuition", criteria: "State / national level medallists", budget: 250000, awarded: 96000, recipients: 4, status: "Awarded" },
  { id: "sc_3", name: "NTSE Scholarship Support", provider: "Government of India", coverage: "₹1,250 / month", criteria: "NTSE Stage-2 qualifiers (Class 10 - 12)", budget: 0, awarded: 0, recipients: 3, status: "Open" },
  { id: "sc_4", name: "Dr. Radhakrishnan Foundation Grant", provider: "Private Trust", coverage: "Full tuition", criteria: "Family income below ₹2.5 lakh p.a.", budget: 400000, awarded: 240000, recipients: 5, status: "Open" },
  { id: "sc_5", name: "Alumni Endowment 2025", provider: "MVU Alumni Association", coverage: "₹20,000 one-time", criteria: "Class 12 toppers going to higher studies", budget: 100000, awarded: 100000, recipients: 5, status: "Closed" },
];

export interface Expense {
  id: string;
  voucherNo: string;
  category: string;
  description: string;
  vendor: string;
  amount: number;
  date: string;
  paymentMode: string;
  status: "Paid" | "Approved" | "Pending";
  approvedBy: string;
}

const EXP: [string, string, string, number][] = [
  ["Utilities", "Electricity bill", "BSES Rajdhani Power", 142000],
  ["Utilities", "Water & sewage charges", "Delhi Jal Board", 28000],
  ["Maintenance", "AC servicing - 24 units", "CoolCare Services", 54000],
  ["Maintenance", "Playground resurfacing", "Sportex Infra", 186000],
  ["Stationery", "Notebooks, chalk, markers", "Navbharat Stationers", 64500],
  ["IT & Software", "Google Workspace licences", "Google India", 96000],
  ["IT & Software", "Smart board AMC", "Promethean India", 120000],
  ["Events", "Annual Day sound & lights", "StageCraft Events", 85000],
  ["Events", "Sports Day arrangements", "Champion Events", 62000],
  ["Transport Fuel", "Diesel for school buses", "Indian Oil - Dwarka", 112000],
  ["Housekeeping", "Housekeeping contract", "CleanPro Facility", 98000],
  ["Library", "New book purchase", "Pragati Book Depot", 74000],
  ["Sports", "Cricket & football kits", "Decathlon Sports", 48000],
  ["Security", "Guard services", "SIS Security", 76000],
  ["Insurance", "Student accident insurance", "New India Assurance", 132000],
];

export const EXPENSES: Expense[] = Array.from({ length: 45 }, (_, i) => {
  const r = makeRng(3100 + i);
  const e = EXP[i % EXP.length];
  const date = addDays("2026-04-05", Math.floor((i / 45) * 265) + r.int(0, 3));
  return {
    id: `ex_${i + 1}`,
    voucherNo: `VCH-26-${200 + i}`,
    category: e[0],
    description: e[1],
    vendor: e[2],
    amount: Math.round(e[3] * (0.85 + r.next() * 0.3) / 100) * 100,
    date: date > TODAY ? addDays(TODAY, -r.int(1, 5)) : date,
    paymentMode: r.pick(["Bank Transfer", "Cheque", "UPI", "Cash"]),
    status: (date > addDays(TODAY, -6) ? r.pick(["Pending", "Approved"] as const) : "Paid") as Expense["status"],
    approvedBy: "Dr. Sunita Rao",
  };
}).sort((a, b) => b.date.localeCompare(a.date));

/* ------------------------------ Payroll -------------------------------- */

export interface SalaryStructure {
  id: string;
  grade: string;
  basicRange: string;
  hraPct: number;
  daPct: number;
  allowance: number;
  pfPct: number;
  applicableTo: string;
}

export const SALARY_STRUCTURES: SalaryStructure[] = [
  { id: "ss_1", grade: "Leadership", basicRange: "₹1.4L - ₹1.9L", hraPct: 40, daPct: 12, allowance: 12000, pfPct: 12, applicableTo: "Principal, Vice Principal" },
  { id: "ss_2", grade: "PGT / Professor", basicRange: "₹62k - ₹1.1L", hraPct: 40, daPct: 12, allowance: 6000, pfPct: 12, applicableTo: "PGT, Associate & Full Professors" },
  { id: "ss_3", grade: "TGT / Asst. Professor", basicRange: "₹50k - ₹72k", hraPct: 40, daPct: 12, allowance: 4000, pfPct: 12, applicableTo: "TGT, Assistant Professors" },
  { id: "ss_4", grade: "PRT / Pre-Primary", basicRange: "₹34k - ₹44k", hraPct: 35, daPct: 10, allowance: 3000, pfPct: 12, applicableTo: "PRT, NTT" },
  { id: "ss_5", grade: "Administration", basicRange: "₹28k - ₹98k", hraPct: 40, daPct: 12, allowance: 3500, pfPct: 12, applicableTo: "Office, Accounts, HR, Exams" },
  { id: "ss_6", grade: "Support Staff", basicRange: "₹26k - ₹54k", hraPct: 30, daPct: 10, allowance: 2000, pfPct: 12, applicableTo: "Library, Transport, Hostel, Labs" },
];

export interface PayrollRow {
  id: string; // `${month}|${empId}`
  month: string;
  empId: string;
  name: string;
  designation: string;
  basic: number;
  hra: number;
  da: number;
  allowances: number;
  gross: number;
  pf: number;
  tds: number;
  otherDeductions: number;
  net: number;
  workingDays: number;
  daysPaid: number;
  status: "Draft" | "Processed" | "Paid";
  paidOn: string;
}

export function computePayroll(month: string, status: PayrollRow["status"], e: (typeof EMPLOYEES)[number], paidOn = ""): PayrollRow {
  const hraPct = e.category === "Teaching" ? 0.4 : 0.35;
  const basic = e.basicSalary;
  const hra = Math.round(basic * hraPct);
  const da = Math.round(basic * 0.12);
  const allowances = e.category === "Teaching" ? 4000 : 3000;
  const gross = basic + hra + da + allowances;
  const pf = Math.round(basic * 0.12);
  const tds = gross > 100000 ? Math.round((gross - 100000) * 0.1) : 0;
  const other = 200;
  const absent = e.status === "On Leave" && month === "2026-12" ? 3 : 0;
  const workingDays = 22;
  const net = Math.round(gross * ((workingDays - absent) / workingDays)) - pf - tds - other;
  return { id: `${month}|${e.id}`, month, empId: e.id, name: e.name, designation: e.designation, basic, hra, da, allowances, gross, pf, tds, otherDeductions: other, net, workingDays, daysPaid: workingDays - absent, status, paidOn };
}

export const PAYROLL: PayrollRow[] = [
  ...EMPLOYEES.map((e) => computePayroll("2026-12", "Draft", e)),
  ...EMPLOYEES.map((e) => computePayroll("2026-11", "Paid", e, "2026-11-30")),
  ...EMPLOYEES.map((e) => computePayroll("2026-10", "Paid", e, "2026-10-31")),
];
