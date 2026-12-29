import { addDays, makeRng, TODAY, hash01, phone, slugEmail } from "./seed-utils";
import { EMPLOYEES, PARENTS, STUDENTS, PERSONA_PARENT, PERSONA_STUDENT } from "./people";
import { CLASS_NAMES, ALL_SECTIONS } from "./institution";

export interface Notice {
  id: string;
  title: string;
  category: "General" | "Academic" | "Holiday" | "Exam" | "Fee" | "Event" | "Urgent";
  audience: string;
  body: string;
  postedBy: string;
  date: string;
  expiresOn: string;
  pinned: "Yes" | "No";
  status: "Published" | "Draft" | "Archived";
}

export const NOTICES: Notice[] = [
  { id: "nt_1", title: "Winter Vacation: 1 January to 10 January 2027", category: "Holiday", audience: "All", body: "School will remain closed for winter vacation from Friday, 1 January to Sunday, 10 January 2027. Classes resume on Monday, 11 January 2027. Students of Class 10 and 12 should use the break for revision; the Pre-Board 1 datesheet has been shared.", postedBy: "Dr. Sunita Rao", date: addDays(TODAY, -3), expiresOn: "2027-01-11", pinned: "Yes", status: "Published" },
  { id: "nt_2", title: "Pre-Board 1 Datesheet: Class 10 & 12", category: "Exam", audience: "Class 10, Class 12", body: "The Pre-Board 1 examinations will begin on 12 January 2027. The detailed datesheet and seating plan are attached. Students must carry their school ID and admit card.", postedBy: "Dr. Alok Mishra", date: addDays(TODAY, -5), expiresOn: "2027-01-24", pinned: "Yes", status: "Published" },
  { id: "nt_3", title: "Term 2 Fee: Last Date Extended", category: "Fee", audience: "Parents", body: "The last date for payment of Term 2 fee without late fine has been extended to 10 January 2027. Parents may pay online via the Parent Portal or at the accounts counter between 9 AM and 1 PM.", postedBy: "Manoj Agarwal", date: addDays(TODAY, -7), expiresOn: "2027-01-10", pinned: "No", status: "Published" },
  { id: "nt_4", title: "Parent-Teacher Meeting: Term 2 Progress", category: "Academic", audience: "Parents", body: "PTM for Classes 1 to 8 will be held on Saturday, 16 January 2027 from 9:00 AM to 12:30 PM. Please book your slot with the class teacher through the Parent Portal.", postedBy: "Neha Kapoor", date: addDays(TODAY, -2), expiresOn: "2027-01-16", pinned: "No", status: "Published" },
  { id: "nt_5", title: "Republic Day Celebration: Rehearsal Schedule", category: "Event", audience: "Students", body: "Rehearsals for the Republic Day cultural programme begin on 11 January. Selected students will receive a separate circular from the Arts department.", postedBy: "Harish Naidu", date: addDays(TODAY, -1), expiresOn: "2027-01-26", pinned: "No", status: "Published" },
  { id: "nt_6", title: "Staff Meeting: Annual Exam Duty Roster", category: "General", audience: "Teachers, Staff", body: "A staff meeting will be held on 11 January at 8:15 AM in the Aryabhatta Auditorium to finalise the Annual Examination duty roster.", postedBy: "Rajesh Menon", date: addDays(TODAY, -1), expiresOn: "2027-01-11", pinned: "No", status: "Published" },
  { id: "nt_7", title: "Fog Advisory: Revised Bus Timings", category: "Urgent", audience: "All", body: "Due to dense fog, school buses may start 15 minutes later on affected mornings. The transport office will send an SMS before 6 AM on such days.", postedBy: "Harpreet Singh", date: addDays(TODAY, -9), expiresOn: "2027-01-31", pinned: "No", status: "Published" },
  { id: "nt_8", title: "Science Exhibition 2027: Project Registration", category: "Academic", audience: "Class 6 - 12", body: "Students interested in participating in the inter-house Science Exhibition on 20 January should register their project title with their science teacher by 8 January.", postedBy: "Sandeep Iyer", date: addDays(TODAY, -4), expiresOn: "2027-01-08", pinned: "No", status: "Draft" },
  { id: "nt_9", title: "Annual Day 2027: Save the Date", category: "Event", audience: "All", body: "Annual Day will be celebrated on 5 February 2027 at the Aryabhatta Auditorium. Invitations will be sent separately.", postedBy: "Dr. Sunita Rao", date: addDays(TODAY, -15), expiresOn: "2027-02-05", pinned: "No", status: "Published" },
  { id: "nt_10", title: "Diwali Break Circular", category: "Holiday", audience: "All", body: "School remained closed for Diwali from 8 to 12 November.", postedBy: "Neha Kapoor", date: "2026-11-02", expiresOn: "2026-11-13", pinned: "No", status: "Archived" },
];

export interface Announcement { id: string; title: string; message: string; priority: "Normal" | "High" | "Urgent"; channel: "App" | "Email" | "SMS" | "WhatsApp"; audience: string; publishOn: string; status: "Scheduled" | "Published" | "Draft" }
export const ANNOUNCEMENTS: Announcement[] = [
  { id: "an_1", title: "School closed tomorrow due to cold wave", message: "Due to the IMD cold wave alert, school will remain closed on 30 December for Nursery to Class 5.", priority: "Urgent", channel: "SMS", audience: "Parents of Nursery - Class 5", publishOn: addDays(TODAY, 0), status: "Published" },
  { id: "an_2", title: "Winter uniform reminder", message: "Students may wear the school-approved blazer or sweater. Bright coloured mufflers are not permitted.", priority: "Normal", channel: "App", audience: "Students, Parents", publishOn: addDays(TODAY, -6), status: "Published" },
  { id: "an_3", title: "Pre-Board admit cards available", message: "Admit cards for Class 10 and 12 can be downloaded from the portal from 5 January.", priority: "High", channel: "WhatsApp", audience: "Class 10, Class 12", publishOn: addDays(TODAY, 7), status: "Scheduled" },
  { id: "an_4", title: "Library closed during vacation", message: "The Central Library will remain closed from 1 to 10 January. Books due in this period can be returned on 11 January without fine.", priority: "Normal", channel: "Email", audience: "All", publishOn: addDays(TODAY, 1), status: "Scheduled" },
];

export interface SchoolEvent { id: string; title: string; type: "Academic" | "Cultural" | "Sports" | "Holiday" | "PTM" | "Exam" | "Workshop"; date: string; endDate: string; time: string; venue: string; audience: string; organizer: string; description: string; status: "Upcoming" | "Ongoing" | "Completed" | "Cancelled" }
export const EVENTS: SchoolEvent[] = [
  { id: "ev_1", title: "Winter Vacation", type: "Holiday", date: "2027-01-01", endDate: "2027-01-10", time: "All day", venue: "-", audience: "All", organizer: "Administration", description: "Winter break. Classes resume 11 January.", status: "Upcoming" },
  { id: "ev_2", title: "Pre-Board 1 Examinations (Class 10 & 12)", type: "Exam", date: "2027-01-12", endDate: "2027-01-23", time: "09:00 AM", venue: "Main Block", audience: "Class 10, Class 12", organizer: "Examination Cell", description: "First pre-board examinations as per datesheet.", status: "Upcoming" },
  { id: "ev_3", title: "Parent-Teacher Meeting (Term 2)", type: "PTM", date: "2027-01-16", endDate: "2027-01-16", time: "09:00 AM", venue: "Respective classrooms", audience: "Parents (Class 1 - 8)", organizer: "Neha Kapoor", description: "Term 2 progress discussion.", status: "Upcoming" },
  { id: "ev_4", title: "Inter-House Science Exhibition", type: "Academic", date: "2027-01-20", endDate: "2027-01-20", time: "10:00 AM", venue: "Aryabhatta Auditorium", audience: "Class 6 - 12", organizer: "Science Department", description: "Student models and experiments judged by external experts.", status: "Upcoming" },
  { id: "ev_5", title: "Republic Day Celebration", type: "Cultural", date: "2027-01-26", endDate: "2027-01-26", time: "08:30 AM", venue: "School Ground", audience: "All", organizer: "Harish Naidu", description: "Flag hoisting, march past and cultural performances.", status: "Upcoming" },
  { id: "ev_6", title: "Annual Day 2027", type: "Cultural", date: "2027-02-05", endDate: "2027-02-05", time: "05:00 PM", venue: "Aryabhatta Auditorium", audience: "All, with parents", organizer: "Dr. Sunita Rao", description: "Annual Day showcasing academic and co-curricular achievements.", status: "Upcoming" },
  { id: "ev_7", title: "Annual Sports Day", type: "Sports", date: "2027-02-12", endDate: "2027-02-12", time: "08:00 AM", venue: "School Ground", audience: "All", organizer: "Harish Naidu", description: "Track and field events, house relay and prize distribution.", status: "Upcoming" },
  { id: "ev_8", title: "Annual Examination", type: "Exam", date: "2027-02-23", endDate: "2027-03-12", time: "09:00 AM", venue: "Main Block", audience: "Nursery - Class 12", organizer: "Examination Cell", description: "Annual examinations for all classes.", status: "Upcoming" },
  { id: "ev_9", title: "Christmas Carol & Celebration", type: "Cultural", date: "2026-12-23", endDate: "2026-12-23", time: "11:00 AM", venue: "Assembly Ground", audience: "All", organizer: "Mohit Sinha", description: "Carol singing and Santa activities for primary classes.", status: "Completed" },
  { id: "ev_10", title: "Career Counselling Workshop (Class 11 & 12)", type: "Workshop", date: addDays(TODAY, 0), endDate: addDays(TODAY, 0), time: "11:30 AM", venue: "Seminar Hall", audience: "Class 11, Class 12", organizer: "Rashmi Joshi", description: "Stream-wise guidance by industry mentors.", status: "Ongoing" },
];

export interface MessageLog { id: string; channel: "Email" | "SMS" | "WhatsApp"; subject: string; body: string; audience: string; recipients: number; sentBy: string; sentAt: string; deliveredPct: number; status: "Sent" | "Scheduled" | "Draft" | "Failed" }
export const MESSAGES: MessageLog[] = [
  { id: "ms_1", channel: "SMS", subject: "Cold wave closure", body: "Dear Parent, school will remain closed on 30 Dec for Nursery-Class 5 due to the cold wave. - MVU", audience: "Parents of Nursery - Class 5", recipients: 112, sentBy: "Neha Kapoor", sentAt: `${TODAY}T08:05:00`, deliveredPct: 98, status: "Sent" },
  { id: "ms_2", channel: "Email", subject: "Term 2 fee reminder", body: "Dear Parent, this is a reminder that Term 2 fee is pending for your ward. Kindly pay by 10 January 2027.", audience: "Parents with pending fees", recipients: 118, sentBy: "Manoj Agarwal", sentAt: `${addDays(TODAY, -2)}T10:20:00`, deliveredPct: 94, status: "Sent" },
  { id: "ms_3", channel: "WhatsApp", subject: "PTM slot booking", body: "Hello! PTM slots for 16 Jan are open. Book on the Parent Portal.", audience: "Parents of Class 1 - 8", recipients: 196, sentBy: "Neha Kapoor", sentAt: `${addDays(TODAY, -2)}T16:40:00`, deliveredPct: 91, status: "Sent" },
  { id: "ms_4", channel: "Email", subject: "Pre-Board 1 datesheet", body: "Please find attached the datesheet for Pre-Board 1.", audience: "Class 10, 12 students & parents", recipients: 108, sentBy: "Dr. Alok Mishra", sentAt: `${addDays(TODAY, -5)}T12:00:00`, deliveredPct: 97, status: "Sent" },
  { id: "ms_5", channel: "WhatsApp", subject: "Admit card release", body: "Admit cards will be available from 5 January.", audience: "Class 10, 12", recipients: 108, sentBy: "Dr. Alok Mishra", sentAt: `${addDays(TODAY, 7)}T09:00:00`, deliveredPct: 0, status: "Scheduled" },
  { id: "ms_6", channel: "SMS", subject: "Bus delay - fog", body: "Bus on Route R3 will be delayed by 20 mins due to fog.", audience: "Route R3 parents", recipients: 31, sentBy: "Harpreet Singh", sentAt: `${addDays(TODAY, -4)}T06:10:00`, deliveredPct: 100, status: "Sent" },
  { id: "ms_7", channel: "SMS", subject: "OTP gateway test", body: "Test message", audience: "Test group", recipients: 4, sentBy: "Dinesh Pandey", sentAt: `${addDays(TODAY, -12)}T14:00:00`, deliveredPct: 25, status: "Failed" },
];

export interface MessageTemplate { id: string; name: string; channel: "Email" | "SMS" | "WhatsApp"; body: string }
export const TEMPLATES: MessageTemplate[] = [
  { id: "tp_1", name: "Fee reminder", channel: "SMS", body: "Dear {parent}, fee of {amount} for {student} is pending. Please pay by {date}. - Meridian Valley University" },
  { id: "tp_2", name: "Absence alert", channel: "SMS", body: "Dear {parent}, {student} was marked absent today ({date}). Please send a leave note if applicable. - MVU" },
  { id: "tp_3", name: "PTM invitation", channel: "WhatsApp", body: "Hello {parent}, the Parent-Teacher Meeting is on {date}. Please book your slot on the Parent Portal. - MVU" },
  { id: "tp_4", name: "Result published", channel: "Email", body: "Dear {parent},\n\nThe {exam} results for {student} are now available on the Parent Portal.\n\nWarm regards,\nExamination Cell, MVU" },
  { id: "tp_5", name: "Holiday notice", channel: "Email", body: "Dear Parents,\n\nSchool will remain closed on {date}. Classes will resume as per schedule.\n\nRegards,\nPrincipal" },
];

export interface PtThread { id: string; parentId: string; parent: string; student: string; teacher: string; subject: string; status: "Open" | "Awaiting Reply" | "Resolved"; lastAt: string; messages: { from: "Parent" | "Teacher"; text: string; at: string }[] }
export const PT_THREADS: PtThread[] = [
  { id: "pt_1", parentId: PERSONA_PARENT, parent: "Rakesh Sharma", student: "Aarav Sharma (8-A)", teacher: "Kavita Sharma", subject: "Aarav's English project", status: "Open", lastAt: `${addDays(TODAY, -1)}T17:30:00`, messages: [
    { from: "Parent", text: "Good evening ma'am, Aarav is a little unsure about the book review format. Could you share a sample?", at: `${addDays(TODAY, -1)}T16:10:00` },
    { from: "Teacher", text: "Hello Mr. Sharma, I've uploaded a sample review in the Documents section. The word limit is 400-500 words.", at: `${addDays(TODAY, -1)}T17:30:00` },
  ] },
  { id: "pt_2", parentId: PERSONA_PARENT, parent: "Rakesh Sharma", student: "Diya Sharma (4-A)", teacher: "Poonam Singh", subject: "Diya's absence on Friday", status: "Resolved", lastAt: `${addDays(TODAY, -9)}T11:15:00`, messages: [
    { from: "Parent", text: "Diya was unwell on Friday. Attaching the doctor's note.", at: `${addDays(TODAY, -10)}T09:00:00` },
    { from: "Teacher", text: "Noted, hope she is better now. Please ensure she completes the missed worksheet.", at: `${addDays(TODAY, -9)}T11:15:00` },
  ] },
  ...[3, 11, 27, 45, 61, 78].map((n, i): PtThread => {
    const s = STUDENTS[n];
    const par = PARENTS.find((p) => p.id === s.parentId)!;
    const sec = ALL_SECTIONS.find((x) => x.classKey === s.classKey)!;
    const topics = ["Request for extra help in Mathematics", "Seat change request", "Concern about homework load", "Bus pick-up change", "Participation in Science Exhibition", "Leave for family function"];
    return { id: `pt_${i + 3}`, parentId: par.id, parent: par.name, student: `${s.name} (${s.classKey.replace("Class ", "")})`, teacher: sec.classTeacher, subject: topics[i], status: (["Awaiting Reply", "Open", "Resolved"] as const)[i % 3], lastAt: `${addDays(TODAY, -i - 1)}T1${i}:20:00`, messages: [
      { from: "Parent", text: `Hello ma'am/sir, ${topics[i].toLowerCase()}. Please advise.`, at: `${addDays(TODAY, -i - 1)}T0${8 + i}:45:00` },
      ...(i % 3 === 0 ? [] : [{ from: "Teacher" as const, text: "Thanks for reaching out. We'll look into this and get back to you shortly.", at: `${addDays(TODAY, -i - 1)}T1${i}:20:00` }]),
    ] };
  }),
];

export interface ParentComm { id: string; parentId: string; parent: string; student: string; channel: "Email" | "SMS" | "WhatsApp" | "Phone Call" | "In-person" | "App"; direction: "Outbound" | "Inbound"; subject: string; summary: string; by: string; date: string }
export const PARENT_COMMS: ParentComm[] = Array.from({ length: 24 }, (_, i) => {
  const r = makeRng(1700 + i);
  const s = STUDENTS[r.int(0, STUDENTS.length - 1)];
  const p = PARENTS.find((x) => x.id === s.parentId)!;
  const subj = [["Fee reminder", "Reminder sent for pending Term 2 fee", "Manoj Agarwal"], ["Absence follow-up", "Called to enquire about 3 consecutive absences", "Class Teacher"], ["PTM slot", "Confirmed slot for the PTM", "Neha Kapoor"], ["Transport query", "Requested change of pick-up stop", "Harpreet Singh"], ["Result discussion", "Discussed half-yearly performance", "Class Teacher"], ["Admission documents", "Asked to submit pending documents", "Pooja Bhatia"]][i % 6];
  return { id: `pc_${i + 1}`, parentId: p.id, parent: p.name, student: s.name, channel: r.pick(["Email", "SMS", "WhatsApp", "Phone Call", "In-person", "App"] as const), direction: (i % 4 === 3 ? "Inbound" : "Outbound") as ParentComm["direction"], subject: subj[0], summary: subj[1], by: subj[2] === "Class Teacher" ? ALL_SECTIONS.find((x) => x.classKey === s.classKey)!.classTeacher : subj[2], date: addDays(TODAY, -r.int(0, 40)) };
}).sort((a, b) => b.date.localeCompare(a.date));

export interface AppNotification { id: string; title: string; body: string; type: "info" | "success" | "warning" | "danger"; module: string; href: string; time: string; read: boolean }
export const NOTIFICATIONS: AppNotification[] = [
  { id: "nf_1", title: "12 new admission applications", body: "Applications for 2027-28 received in the last 24 hours.", type: "info", module: "Admissions", href: "/admin/admissions/applications", time: `${TODAY}T09:10:00`, read: false },
  { id: "nf_2", title: "Term 2 fee: overdue invoices need follow-up", body: "Outstanding dues crossed the collection target for this month.", type: "warning", module: "Fees", href: "/admin/fees/pending", time: `${TODAY}T08:45:00`, read: false },
  { id: "nf_3", title: "Leave request awaiting approval", body: "Kavita Sharma requested 2 days of casual leave.", type: "info", module: "HR", href: "/admin/hr/leave-requests", time: `${addDays(TODAY, -1)}T18:20:00`, read: false },
  { id: "nf_4", title: "Attendance not marked", body: "Class 7-B, 9-B, 11-B and UKG-A have no attendance for today.", type: "danger", module: "Attendance", href: "/admin/attendance/students", time: `${TODAY}T10:05:00`, read: false },
  { id: "nf_5", title: "Vehicle DL 1P 2152 insurance expiring", body: "Renew within 15 days to stay compliant.", type: "warning", module: "Transport", href: "/admin/transport/vehicles", time: `${addDays(TODAY, -2)}T11:00:00`, read: true },
  { id: "nf_6", title: "Payroll for December ready to process", body: "48 payslips are in draft.", type: "success", module: "HR", href: "/admin/hr/payroll", time: `${addDays(TODAY, -1)}T15:30:00`, read: true },
  { id: "nf_7", title: "Stock below reorder level", body: "Whiteboard markers, cricket kits, floor cleaner and 3 more items.", type: "warning", module: "Inventory", href: "/admin/inventory/stock", time: `${addDays(TODAY, -3)}T09:00:00`, read: true },
];

export const ALL_CLASS_NAMES = CLASS_NAMES;
export const COMMS_REF = { phone, slugEmail, hash01, EMPLOYEES, PERSONA_STUDENT };
