import { addDays, makeRng, phone, slugEmail, TODAY, MALE_NAMES, FEMALE_NAMES, SURNAMES, MALE_ADULT, FEMALE_ADULT } from "./seed-utils";

export interface Enquiry {
  id: string;
  enquiryNo: string;
  studentName: string;
  parentName: string;
  phone: string;
  email: string;
  classApplying: string;
  source: "Website" | "Walk-in" | "Referral" | "Social Media" | "Phone" | "Education Fair";
  date: string;
  followUp: string;
  assignedTo: string;
  status: "New" | "Contacted" | "Visit Scheduled" | "Converted" | "Closed";
  notes: string;
}

const CLASS_OPTS = ["Nursery", "LKG", "UKG", "Class 1", "Class 2", "Class 3", "Class 5", "Class 6", "Class 9", "Class 11 (Science)", "Class 11 (Commerce)", "BCA - Sem 1", "B.Com - Sem 1", "BBA - Sem 1", "B.Sc - Sem 1"];

export const ENQUIRIES: Enquiry[] = Array.from({ length: 30 }, (_, i) => {
  const r = makeRng(31000 + i);
  const male = r.chance(0.5);
  const sur = r.pick(SURNAMES);
  const parent = `${r.pick(r.chance(0.7) ? MALE_ADULT : FEMALE_ADULT)} ${sur}`;
  const status: Enquiry["status"] = i < 6 ? "New" : r.pick(["Contacted", "Contacted", "Visit Scheduled", "Converted", "Closed"] as const);
  return {
    id: `enq_${i + 1}`,
    enquiryNo: `ENQ-27-${String(101 + i)}`,
    studentName: `${r.pick(male ? MALE_NAMES : FEMALE_NAMES)} ${sur}`,
    parentName: parent,
    phone: phone(r),
    email: slugEmail(parent),
    classApplying: r.pick(CLASS_OPTS),
    source: r.pick(["Website", "Walk-in", "Referral", "Social Media", "Phone", "Education Fair"] as const),
    date: addDays(TODAY, -i * 2 - r.int(0, 1)),
    followUp: addDays(TODAY, r.int(-2, 9)),
    assignedTo: "Pooja Bhatia",
    status,
    notes: r.pick(["Interested in transport facility.", "Asked about scholarship options.", "Sibling already studying here.", "Wants campus visit on weekend.", "Comparing with two other schools.", "Relocating from Bengaluru."]),
  };
});

export interface Application {
  id: string;
  applicationNo: string;
  applicant: string;
  gender: "Male" | "Female";
  dob: string;
  classApplying: string;
  wing: "School" | "College";
  previousSchool: string;
  guardian: string;
  phone: string;
  email: string;
  appliedOn: string;
  entranceScore: number | null;
  interview: "Pending" | "Cleared" | "Not Cleared";
  documents: "Pending" | "Partial" | "Verified" | "Rejected";
  status: "Submitted" | "Under Review" | "Shortlisted" | "Approved" | "Waitlisted" | "Rejected" | "Enrolled";
}

const APP_CLASSES = ["Nursery", "Nursery", "LKG", "UKG", "Class 1", "Class 2", "Class 3", "Class 6", "Class 6", "Class 9", "Class 11", "BCA - Sem 1", "BCA - Sem 1", "B.Com - Sem 1", "B.Com - Sem 1", "BBA - Sem 1", "B.Sc - Sem 1"];
const PREV = ["Little Angels Preschool", "DPS Dwarka", "Ryan International, Rohini", "Kendriya Vidyalaya, Janakpuri", "Modern Public School", "St. Xavier's, Delhi", "Delhi Public School, Noida", "Amity International"];

export const APPLICATIONS: Application[] = Array.from({ length: 42 }, (_, i) => {
  const r = makeRng(32000 + i);
  const male = r.chance(0.5);
  const sur = r.pick(SURNAMES);
  const cls = APP_CLASSES[i % APP_CLASSES.length];
  const college = /Sem/.test(cls);
  const guardian = `${r.pick(MALE_ADULT)} ${sur}`;
  const score = r.chance(0.82) ? r.int(42, 98) : null;
  const status: Application["status"] = i < 8 ? "Submitted" : i < 14 ? "Under Review" : r.pick(["Shortlisted", "Shortlisted", "Approved", "Approved", "Waitlisted", "Rejected", "Enrolled"] as const);
  const docs: Application["documents"] = status === "Submitted" ? "Pending" : status === "Under Review" ? "Partial" : status === "Rejected" ? r.pick(["Rejected", "Verified"] as const) : "Verified";
  return {
    id: `app_${i + 1}`,
    applicationNo: `APP-27-${String(2001 + i)}`,
    applicant: `${r.pick(male ? MALE_NAMES : FEMALE_NAMES)} ${sur}`,
    gender: male ? "Male" : "Female",
    dob: college ? `${2008 - r.int(0, 1)}-${String(r.int(1, 12)).padStart(2, "0")}-${String(r.int(1, 28)).padStart(2, "0")}` : `${2026 - (3 + ["Nursery", "LKG", "UKG", "Class 1", "Class 2", "Class 3", "Class 6", "Class 9", "Class 11"].indexOf(cls) * 1 - 0 + (cls === "Class 6" ? 3 : cls === "Class 9" ? 5 : cls === "Class 11" ? 6 : 0))}-${String(r.int(1, 12)).padStart(2, "0")}-${String(r.int(1, 28)).padStart(2, "0")}`,
    classApplying: cls,
    wing: college ? "College" : "School",
    previousSchool: college ? r.pick(["Senior Secondary School, Delhi", "DAV Public School", "Sardar Patel Vidyalaya", "Cambridge School, Noida"]) : cls.match(/Nursery|LKG/) ? "—" : r.pick(PREV),
    guardian,
    phone: phone(r),
    email: slugEmail(guardian),
    appliedOn: addDays(TODAY, -i - r.int(0, 2)),
    entranceScore: status === "Submitted" ? null : score,
    interview: status === "Submitted" || status === "Under Review" ? "Pending" : status === "Rejected" ? r.pick(["Not Cleared", "Cleared"] as const) : "Cleared",
    documents: docs,
    status,
  };
});

export interface AdmissionDocument { id: string; applicationId: string; applicationNo: string; applicant: string; document: string; status: "Pending" | "Verified" | "Rejected"; verifiedBy: string; verifiedOn: string; remarks: string }
const DOC_TYPES = ["Birth Certificate", "Aadhaar Card (Student)", "Previous Marksheet / Report Card", "Transfer Certificate", "Passport-size Photographs", "Address Proof", "Category Certificate"];
export const ADMISSION_DOCS: AdmissionDocument[] = APPLICATIONS.slice(0, 20).flatMap((a, ai) =>
  DOC_TYPES.slice(0, 3 + (ai % 3)).map((d, di) => {
    const r = makeRng(33000 + ai * 10 + di);
    const st: AdmissionDocument["status"] = a.documents === "Verified" ? "Verified" : a.documents === "Pending" ? "Pending" : a.documents === "Rejected" && di === 1 ? "Rejected" : di === 0 ? "Verified" : r.pick(["Verified", "Pending"] as const);
    return {
      id: `ad_${ai}_${di}`,
      applicationId: a.id,
      applicationNo: a.applicationNo,
      applicant: a.applicant,
      document: d,
      status: st,
      verifiedBy: st === "Pending" ? "" : "Pooja Bhatia",
      verifiedOn: st === "Pending" ? "" : addDays(a.appliedOn, 2),
      remarks: st === "Rejected" ? "Scan is blurred; please re-upload a clear copy." : "",
    };
  }),
);
