import { addDays, makeRng, phone, TODAY, MALE_NAMES, FEMALE_NAMES, SURNAMES } from "./seed-utils";
import { STUDENTS, EMPLOYEES } from "./people";

export interface Certificate { id: string; certNo: string; type: "Bonafide Certificate" | "Transfer Certificate" | "Character Certificate" | "Fee Certificate" | "Sports Participation" | "Merit Certificate" | "Migration Certificate"; studentId: string; student: string; classKey: string; purpose: string; requestedOn: string; issuedOn: string; issuedBy: string; status: "Requested" | "Issued" | "Rejected" }
export const CERTIFICATES: Certificate[] = Array.from({ length: 16 }, (_, i) => {
  const r = makeRng(41000 + i);
  const s = STUDENTS[r.int(0, STUDENTS.length - 1)];
  const status: Certificate["status"] = i < 4 ? "Requested" : i === 15 ? "Rejected" : "Issued";
  return { id: `cert_${i + 1}`, certNo: `MVU/CERT/26/${String(120 + i)}`, type: r.pick(["Bonafide Certificate", "Transfer Certificate", "Character Certificate", "Fee Certificate", "Sports Participation", "Merit Certificate"] as const), studentId: s.id, student: s.name, classKey: s.classKey, purpose: r.pick(["Passport application", "Bank account opening", "Scholarship application", "Admission in another school", "Visa application", "Inter-school competition"]), requestedOn: addDays(TODAY, -i - 1), issuedOn: status === "Issued" ? addDays(TODAY, -i) : "", issuedBy: status === "Issued" ? "Neha Kapoor" : "", status };
});

export interface DocumentRecord { id: string; name: string; category: "Policy" | "Circular" | "Form" | "Student Record" | "Staff Record" | "Compliance" | "Legal"; owner: string; uploadedBy: string; uploadedOn: string; size: string; fileType: "PDF" | "DOCX" | "XLSX" | "JPG"; access: "Public" | "Staff" | "Admin Only"; version: string; fileName?: string }
export const DOCUMENTS: DocumentRecord[] = [
  ["Student Code of Conduct 2026-27", "Policy", "Administration", "PDF", "Public", "2.1", "1.4 MB"],
  ["CBSE Affiliation Certificate", "Compliance", "Administration", "PDF", "Admin Only", "1.0", "820 KB"],
  ["Fire Safety NOC 2026", "Compliance", "Administration", "PDF", "Admin Only", "1.0", "1.1 MB"],
  ["Anti-Bullying & POCSO Policy", "Policy", "Principal's Office", "PDF", "Public", "1.3", "960 KB"],
  ["Admission Form 2027-28", "Form", "Admissions", "PDF", "Public", "3.0", "540 KB"],
  ["Leave Application Form (Staff)", "Form", "HR", "DOCX", "Staff", "1.2", "86 KB"],
  ["Staff Service Rules Handbook", "Policy", "HR", "PDF", "Staff", "4.0", "2.8 MB"],
  ["Circular: Winter Vacation 2026-27", "Circular", "Administration", "PDF", "Public", "1.0", "212 KB"],
  ["Fee Structure 2026-27", "Circular", "Accounts", "PDF", "Public", "1.1", "340 KB"],
  ["Teacher Duty Roster - Annual Exams", "Circular", "Examination Cell", "XLSX", "Staff", "1.0", "98 KB"],
  ["Transport Rules & Route Chart", "Policy", "Transport", "PDF", "Public", "2.0", "760 KB"],
  ["Land Use & Building Plan Approval", "Legal", "Administration", "PDF", "Admin Only", "1.0", "4.2 MB"],
  ["Student Health Records (Class 8)", "Student Record", "Medical Room", "XLSX", "Admin Only", "1.0", "310 KB"],
  ["EPF Registration Certificate", "Compliance", "HR", "PDF", "Admin Only", "1.0", "290 KB"],
].map((d, i) => ({ id: `doc_${i + 1}`, name: d[0], category: d[1] as DocumentRecord["category"], owner: d[2], uploadedBy: ["Neha Kapoor", "Shalini Iyer", "Manoj Agarwal"][i % 3], uploadedOn: addDays(TODAY, -i * 9 - 2), size: d[6], fileType: d[3] as DocumentRecord["fileType"], access: d[4] as DocumentRecord["access"], version: d[5] }));

export interface VisitorRecord { id: string; passNo: string; visitor: string; phone: string; purpose: string; meeting: string; date: string; inTime: string; outTime: string; idProof: string; status: "Checked In" | "Checked Out" | "Pre-approved" }
export const VISITORS: VisitorRecord[] = Array.from({ length: 16 }, (_, i) => {
  const r = makeRng(42000 + i);
  const status: VisitorRecord["status"] = i === 0 || i === 1 ? "Checked In" : i === 2 ? "Pre-approved" : "Checked Out";
  const inH = r.int(8, 14);
  return { id: `vis_${i + 1}`, passNo: `VP-${1200 + i}`, visitor: `${r.pick(["Anil", "Sudha", "Rajiv", "Kiran", "Farah", "Gurpreet", "Lata"])} ${r.pick(SURNAMES)}`, phone: phone(r), purpose: r.pick(["Admission enquiry", "Parent meeting", "Vendor delivery", "Official inspection", "Alumni visit", "Interview candidate", "Fee payment"]), meeting: r.pick(["Pooja Bhatia", "Dr. Sunita Rao", "Neha Kapoor", "Manoj Agarwal", "Rajesh Menon"]), date: status === "Pre-approved" ? addDays(TODAY, 1) : addDays(TODAY, -Math.floor(i / 3)), inTime: status === "Pre-approved" ? "" : `${String(inH).padStart(2, "0")}:${r.pick(["05", "20", "40"])}`, outTime: status === "Checked Out" ? `${String(inH + 1).padStart(2, "0")}:${r.pick(["10", "30", "45"])}` : "", idProof: r.pick(["Aadhaar", "Driving Licence", "PAN", "Voter ID"]), status };
});

export interface Complaint { id: string; ticketNo: string; raisedBy: string; role: "Parent" | "Student" | "Staff"; category: "Academic" | "Transport" | "Fees" | "Facilities" | "Staff Conduct" | "Safety" | "Hostel"; subject: string; description: string; priority: "Low" | "Medium" | "High"; assignedTo: string; createdOn: string; status: "Open" | "In Review" | "Resolved" | "Escalated" }
export const COMPLAINTS: Complaint[] = [
  ["Mr. Vikas Gill", "Parent", "Transport", "Bus arriving 25 minutes late on Route R3", "High", "Harpreet Singh", "In Review"],
  ["Mrs. Nisha Reddy", "Parent", "Fees", "Late fee charged despite payment on due date", "Medium", "Manoj Agarwal", "Open"],
  ["Class 10-B student", "Student", "Facilities", "Water cooler on 2nd floor not working", "Low", "Neha Kapoor", "Resolved"],
  ["Mr. Sunil Das", "Parent", "Academic", "Concerned about homework load in Class 6", "Medium", "Rajesh Menon", "In Review"],
  ["Ms. Poonam Singh", "Staff", "Facilities", "Projector in room 104 flickering", "Medium", "Dinesh Pandey", "Open"],
  ["Mr. Arjun Mehta", "Parent", "Safety", "Unauthorised vehicle parked near gate during dispersal", "High", "Dr. Sunita Rao", "Escalated"],
  ["Hostel resident (Class 11)", "Student", "Hostel", "Mess food quality, repeated complaints about dinner", "Medium", "Meenakshi Pillai", "In Review"],
  ["Mrs. Kavya Joshi", "Parent", "Staff Conduct", "Teacher publicly scolded a student", "High", "Dr. Sunita Rao", "In Review"],
  ["Mr. Ravi Naidu", "Parent", "Transport", "Request for additional stop at Sector 12 Park", "Low", "Harpreet Singh", "Resolved"],
].map((c, i) => ({ id: `cp_${i + 1}`, ticketNo: `GRV-26-${400 + i}`, raisedBy: c[0], role: c[1] as Complaint["role"], category: c[2] as Complaint["category"], subject: c[3], description: `${c[3]}. Raised via ${["Parent Portal", "Front office", "Email", "Suggestion box"][i % 4]}; details recorded in the grievance register.`, priority: c[4] as Complaint["priority"], assignedTo: c[5], createdOn: addDays(TODAY, -i * 3 - 1), status: c[6] as Complaint["status"] }));

export interface DisciplineRecord { id: string; studentId: string; student: string; classKey: string; incident: string; category: "Minor" | "Major" | "Critical"; date: string; reportedBy: string; action: "Verbal Warning" | "Written Warning" | "Parent Meeting" | "Detention" | "Counselling" | "Suspension"; status: "Open" | "Under Review" | "Closed"; remarks: string }
export const DISCIPLINE: DisciplineRecord[] = [
  ["Repeatedly late to assembly", "Minor", "Verbal Warning", "Closed"], ["Mobile phone found during class", "Major", "Parent Meeting", "Closed"], ["Altercation in the playground", "Major", "Counselling", "Under Review"],
  ["Defacing classroom desk", "Minor", "Written Warning", "Closed"], ["Skipping lab session", "Minor", "Detention", "Open"], ["Bullying a junior student", "Critical", "Suspension", "Under Review"],
  ["Copying in unit test", "Major", "Parent Meeting", "Closed"], ["Uniform violation (repeated)", "Minor", "Verbal Warning", "Closed"],
].map((d, i) => {
  const s = STUDENTS[(i * 29 + 40) % STUDENTS.length];
  return { id: `dc_${i + 1}`, studentId: s.id, student: s.name, classKey: s.classKey, incident: d[0], category: d[1] as DisciplineRecord["category"], date: addDays(TODAY, -i * 6 - 2), reportedBy: EMPLOYEES[15 + (i % 12)].name, action: d[2] as DisciplineRecord["action"], status: d[3] as DisciplineRecord["status"], remarks: "Discussed with the student; parents informed through the diary." };
});

export interface Alumnus { id: string; name: string; batch: string; stream: string; currentRole: string; organization: string; city: string; email: string; phone: string; achievement: string; membership: "Life Member" | "Member" | "Not Enrolled" }
export const ALUMNI: Alumnus[] = [
  ["Rohan Malhotra", "2012", "Science", "Senior Software Engineer", "Google", "Bengaluru", "Alumnus of the Year 2023"], ["Ishita Banerjee", "2014", "Science", "Resident Doctor", "AIIMS, New Delhi", "New Delhi", "MBBS Gold Medallist"],
  ["Aditya Chopra", "2010", "Commerce", "Chartered Accountant", "Deloitte India", "Mumbai", "CA All India Rank 14"], ["Meera Nair", "2015", "Humanities", "IAS Officer", "Government of Kerala", "Thiruvananthapuram", "UPSC CSE 2021 Rank 87"],
  ["Karan Bhatia", "2013", "Commerce", "Founder & CEO", "FreshBasket Foods", "Gurugram", "Forbes 30 Under 30"], ["Sanya Gupta", "2016", "Science", "Research Scholar", "IISc Bengaluru", "Bengaluru", "Published in Nature Communications"],
  ["Vihaan Kapoor", "2011", "Science", "Product Manager", "Microsoft", "Hyderabad", ""], ["Tara Menon", "2017", "Commerce", "Investment Analyst", "Goldman Sachs", "Mumbai", ""],
  ["Arnav Sharma", "2018", "Science", "B.Tech Student", "IIT Delhi", "New Delhi", "JEE Advanced AIR 412"], ["Diya Joshi", "2009", "Humanities", "Journalist", "The Hindu", "Chennai", "Ramnath Goenka Award"],
  ["Pranav Iyer", "2014", "Science", "Cardiologist", "Apollo Hospitals", "Chennai", ""], ["Naina Saxena", "2019", "Commerce", "Management Trainee", "Hindustan Unilever", "Mumbai", ""],
].map((a, i) => ({ id: `al_${i + 1}`, name: a[0], batch: a[1], stream: a[2], currentRole: a[3], organization: a[4], city: a[5], email: `${a[0].toLowerCase().replace(" ", ".")}@alumni.mvu.edu.in`, phone: phone(makeRng(43000 + i)), achievement: a[6], membership: (i % 3 === 0 ? "Life Member" : i % 3 === 1 ? "Member" : "Not Enrolled") as Alumnus["membership"] }));

export interface PlacementDrive { id: string; company: string; role: string; packageLpa: number; driveDate: string; mode: "On-campus" | "Virtual" | "Off-campus"; eligibility: string; program: string; registered: number; shortlisted: number; offers: number; status: "Upcoming" | "Ongoing" | "Completed" }
export const PLACEMENT_DRIVES: PlacementDrive[] = [
  ["Zenith Systems", "Assistant System Engineer", 3.6, "BCA", "Completed", 48, 22, 14], ["Orbitech Solutions", "Systems Executive", 3.8, "BCA", "Completed", 42, 18, 11], ["Aurum Capital", "Relationship Executive", 3.2, "B.Com", "Completed", 36, 15, 9],
  ["BlueArc Consulting", "Analyst (Audit)", 6.5, "B.Com", "Upcoming", 28, 0, 0], ["Nimbus Retail", "Associate (Operations)", 5.4, "BBA", "Upcoming", 30, 0, 0], ["Kavach Technologies", "Project Engineer", 3.5, "BCA", "Ongoing", 40, 12, 0],
  ["Pravaah Foods", "Business Analyst Intern", 4.8, "BBA", "Completed", 25, 8, 5], ["Lumina Life", "Financial Advisor", 3.0, "B.Com", "Completed", 22, 9, 6],
].map((d, i) => ({ id: `pd_${i + 1}`, company: d[0] as string, role: d[1] as string, packageLpa: d[2] as number, driveDate: addDays(TODAY, d[4] === "Upcoming" ? 12 + i * 4 : -20 - i * 9), mode: (i % 3 === 0 ? "On-campus" : i % 3 === 1 ? "Virtual" : "On-campus") as PlacementDrive["mode"], eligibility: "60% aggregate, no active backlogs", program: d[3] as string, registered: d[5] as number, shortlisted: d[6] as number, offers: d[7] as number, status: d[4] as PlacementDrive["status"] }));

export interface PlacementOffer { id: string; student: string; program: string; company: string; role: string; ctcLpa: number; offerDate: string; status: "Offered" | "Accepted" | "Joined" | "Declined" }
export const PLACEMENT_OFFERS: PlacementOffer[] = Array.from({ length: 14 }, (_, i) => {
  const r = makeRng(44000 + i);
  const d = PLACEMENT_DRIVES.filter((x) => x.offers > 0)[i % 5];
  const male = r.chance(0.5);
  return { id: `po_${i + 1}`, student: `${r.pick(male ? MALE_NAMES : FEMALE_NAMES)} ${r.pick(SURNAMES)}`, program: d.program, company: d.company, role: d.role, ctcLpa: Math.round((d.packageLpa + r.next() * 0.8) * 10) / 10, offerDate: addDays(d.driveDate, 5), status: r.pick(["Offered", "Accepted", "Accepted", "Joined", "Declined"] as const) };
});

export interface Accreditation { id: string; item: string; body: string; applicableTo: "School" | "College" | "Both"; referenceNo: string; validFrom: string; validTo: string; owner: string; status: "Valid" | "Expiring Soon" | "Expired" | "In Progress"; remarks: string }
export const ACCREDITATIONS: Accreditation[] = [
  ["CBSE Affiliation (Senior Secondary)", "CBSE", "School", "2730412", "2023-04-01", "2028-03-31", "Dr. Sunita Rao", "Valid", "Next inspection due 2027-28."],
  ["Fire Safety NOC", "Delhi Fire Service", "Both", "DFS/NOC/2026/8841", "2026-02-01", "2027-01-31", "Neha Kapoor", "Expiring Soon", "Renewal application to be filed by 5 January."],
  ["Building Safety Certificate", "MCD", "Both", "MCD/BSC/22/1190", "2022-06-15", "2027-06-14", "Neha Kapoor", "Valid", ""],
  ["Water Quality Test Report", "NABL Lab", "Both", "WQ-26-0917", "2026-09-17", "2027-03-16", "Savitri Devi", "Valid", "Six-monthly test."],
  ["POCSO & Safety Committee", "CBSE", "School", "Committee 2026-27", "2026-04-01", "2027-03-31", "Rashmi Joshi", "Valid", "Quarterly meetings held."],
  ["NAAC Accreditation (College Wing)", "NAAC", "College", "Cycle 1", "2025-08-01", "2030-07-31", "Dr. Smita Kulkarni", "In Progress", "SSR submission under review. Peer team visit expected Mar 2027."],
  ["NBA (BCA Programme)", "NBA", "College", "Pending", "2027-01-01", "2030-12-31", "Prof. Arvind Pandey", "In Progress", "Self-assessment report 60% complete."],
  ["ISO 9001:2015 Quality Management", "Bureau Veritas", "Both", "ISO-IN-77421", "2023-12-10", "2026-12-09", "Rajesh Menon", "Expired", "Recertification audit scheduled for January."],
  ["Pollution Control NOC (DG Set)", "DPCC", "Both", "DPCC/DG/4419", "2025-05-01", "2027-04-30", "Harpreet Singh", "Valid", ""],
  ["EPF & ESI Registration", "EPFO", "Both", "DLCPM0099812", "2018-01-01", "2099-12-31", "Shalini Iyer", "Valid", "Perpetual registration. Monthly returns filed."],
].map((a, i) => ({ id: `ac_${i + 1}`, item: a[0], body: a[1], applicableTo: a[2] as Accreditation["applicableTo"], referenceNo: a[3], validFrom: a[4], validTo: a[5], owner: a[6], status: a[7] as Accreditation["status"], remarks: a[8] }));
