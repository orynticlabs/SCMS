"use client";

import * as React from "react";
import { Award, LogOut, Printer } from "lucide-react";
import { toast } from "sonner";
import { C } from "@/data/collections";
import type { Accreditation, Alumnus, Certificate, Complaint, DisciplineRecord, DocumentRecord, PlacementDrive, PlacementOffer, VisitorRecord } from "@/data/extras";
import { TODAY } from "@/data/seed-utils";
import { formatDate, sum } from "@/lib/utils";
import { PersonCell, Pill, ToolButton } from "@/components/erp/primitives";
import { col } from "@/components/erp/resource-view";
import type { ResourceConfig } from "@/components/erp/types";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Resource, TabbedResources, studentOpts } from "../shared";
import type { ModuleImpl } from "../types";

function CertificatePreview({ c, onClose }: { c: Certificate | null; onClose: () => void }) {
  const text = (x: Certificate) => ({
    "Bonafide Certificate": `This is to certify that ${x.student} is a bonafide student of this school, currently studying in ${x.classKey} for the academic session 2026-27. This certificate is issued for the purpose of ${x.purpose.toLowerCase()}.`,
    "Transfer Certificate": `This is to certify that ${x.student} was a student of this school up to ${x.classKey}. The student bears a good moral character and is entitled to admission in the next higher class. Issued for: ${x.purpose.toLowerCase()}.`,
    "Character Certificate": `This is to certify that ${x.student} of ${x.classKey} has maintained good conduct and character during their stay at this institution. Issued for: ${x.purpose.toLowerCase()}.`,
    "Fee Certificate": `This is to certify that the fees for ${x.student} (${x.classKey}) for the session 2026-27 have been paid as per school records. Issued for: ${x.purpose.toLowerCase()}.`,
    "Sports Participation": `This is to certify that ${x.student} of ${x.classKey} actively participated in inter-school sports events organised in 2026-27.`,
    "Merit Certificate": `This certificate of merit is awarded to ${x.student} of ${x.classKey} for outstanding academic performance in the session 2026-27.`,
    "Migration Certificate": `This is to certify that ${x.student} has passed from this school and is permitted to migrate to another board. Issued for: ${x.purpose.toLowerCase()}.`,
  }[x.type]);
  return (
    <Dialog open={!!c} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl"><DialogHeader><DialogTitle>{c?.type}</DialogTitle><DialogDescription>{c?.certNo}</DialogDescription></DialogHeader>
        {c && (
          <div className="print-area rounded-xl border-4 border-double border-[#1b2a6b] bg-white p-8 text-center text-[#111]">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#1b2a6b] text-[16px] font-bold text-white">MV</div>
            <div className="mt-2 text-[18px] font-bold">Meridian Valley International School</div><div className="text-[11px] text-[#666]">CBSE Affiliation No. 2730412 · Sector 21, Dwarka, New Delhi</div>
            <div className="mt-5 text-[20px] font-bold uppercase tracking-wide text-[#1b2a6b]">{c.type}</div><div className="num mt-1 text-[11px] text-[#666]">Certificate no. {c.certNo} · Date {formatDate(c.issuedOn || TODAY)}</div>
            <p className="mx-auto mt-6 max-w-lg text-[13.5px] leading-relaxed">{text(c)}</p>
            <div className="mt-12 flex justify-between px-6 text-[11px] text-[#555]"><div className="border-t border-[#999] px-4 pt-1.5">Class Teacher</div><div className="border-t border-[#999] px-4 pt-1.5">Principal</div></div>
            {c.status !== "Issued" && <div className="mt-3 text-[11px] font-semibold uppercase text-destructive">Draft preview · not yet issued</div>}
          </div>
        )}
        <div className="no-print flex justify-end"><ToolButton variant="primary" icon={Printer} onClick={() => window.print()}>Print</ToolButton></div>
      </DialogContent>
    </Dialog>
  );
}

function Certificates() {
  const [sel, setSel] = React.useState<Certificate | null>(null);
  const cfg = React.useMemo<ResourceConfig<Certificate>>(() => ({
    key: "certificates", title: "Certificates", singular: "Certificate", source: C.certificates, description: "Issue bonafide, transfer, character and other certificates. Preview and print any record.", searchFields: ["certNo", "student", "type", "purpose"],
    filters: [{ key: "type", label: "Type" }], tabs: [{ label: "All", where: () => true }, { label: "Requested", where: (r) => r.status === "Requested" }, { label: "Issued", where: (r) => r.status === "Issued" }], statusKey: "status", statusOptions: ["Requested", "Issued", "Rejected"], initialSort: { key: "requestedOn", dir: "desc" },
    afterUpdate: (r, p) => { if (r.status === "Issued" && p.status !== "Issued") C.certificates.update(r.id, { issuedOn: TODAY, issuedBy: "Neha Kapoor" }); },
    columns: [col.text("certNo", "Certificate", { cell: (r) => <div><div className="font-medium">{r.type}</div><div className="num text-[11.5px] text-muted-foreground">{r.certNo}</div></div> }), col.text("student", "Student", { cell: (r) => <PersonCell name={r.student} sub={r.classKey} size={28} /> }), col.text("purpose", "Purpose", { hideBelow: "lg" }), col.date("requestedOn", "Requested", { hideBelow: "md" }), col.date("issuedOn", "Issued", { hideBelow: "lg" }), col.status("status")],
    fields: [{ name: "studentId", label: "Student", type: "select", options: studentOpts, required: true, full: true, readOnlyOnEdit: true }, { name: "type", label: "Certificate type", type: "select", options: ["Bonafide Certificate", "Transfer Certificate", "Character Certificate", "Fee Certificate", "Sports Participation", "Merit Certificate", "Migration Certificate"], required: true }, { name: "purpose", label: "Purpose", required: true }, { name: "requestedOn", label: "Requested on", type: "date", required: true }, { name: "status", label: "Status", type: "select", options: ["Requested", "Issued", "Rejected"], required: true }],
    defaults: () => ({ status: "Requested", requestedOn: TODAY, type: "Bonafide Certificate" }),
    prepare: (v, mode, ex, all) => { const s = C.students.getAll().find((x) => x.id === (v.studentId ?? ex?.studentId)); return { student: s?.name ?? ex?.student ?? "", classKey: s?.classKey ?? ex?.classKey ?? "", ...(mode === "create" ? { certNo: `MVU/CERT/26/${120 + all.length}`, issuedOn: v.status === "Issued" ? TODAY : "", issuedBy: v.status === "Issued" ? "Neha Kapoor" : "" } : {}) }; },
    onRowOpen: setSel, rowActions: () => [{ label: "Preview / print", icon: Award, onSelect: setSel }],
  }), []);
  return <><Resource config={cfg} /><CertificatePreview c={sel} onClose={() => setSel(null)} /></>;
}

const documentsConfig: ResourceConfig<DocumentRecord> = {
  key: "documents", title: "Document Management", singular: "Document", source: C.documents, description: "Policies, circulars, forms and compliance documents with access levels and versions.", searchFields: ["name", "category", "owner", "uploadedBy"], filters: [{ key: "category", label: "Category" }, { key: "access", label: "Access" }, { key: "fileType", label: "Type" }], initialSort: { key: "uploadedOn", dir: "desc" }, createLabel: "Upload document",
  columns: [col.text("name", "Document", { cell: (r) => <div><div className="font-medium">{r.name}</div><div className="text-[11.5px] text-muted-foreground">{r.owner} · v{r.version}</div></div> }), col.text("category", "Category", { hideBelow: "md", cell: (r) => <Pill dot={false}>{r.category}</Pill> }), col.text("fileType", "Type", { hideBelow: "lg", cell: (r) => <span className="num text-[12px]">{r.fileType} · {r.size}</span> }), col.text("access", "Access", { hideBelow: "md", cell: (r) => <Pill tone={r.access === "Public" ? "success" : r.access === "Staff" ? "info" : "warning"}>{r.access}</Pill> }), col.date("uploadedOn", "Uploaded", { hideBelow: "lg" })],
  fields: [{ name: "fileName", label: "File", type: "file", full: true }, { name: "name", label: "Document name", required: true, full: true }, { name: "category", label: "Category", type: "select", options: ["Policy", "Circular", "Form", "Student Record", "Staff Record", "Compliance", "Legal"], required: true }, { name: "owner", label: "Owner department", required: true }, { name: "fileType", label: "File type", type: "select", options: ["PDF", "DOCX", "XLSX", "JPG"], required: true }, { name: "access", label: "Access", type: "select", options: ["Public", "Staff", "Admin Only"], required: true }, { name: "version", label: "Version", required: true, placeholder: "1.0" }],
  defaults: () => ({ category: "Circular", fileType: "PDF", access: "Staff", version: "1.0", owner: "Administration" }),
  prepare: (v) => ({ uploadedBy: "Neha Kapoor", uploadedOn: TODAY, size: typeof v.fileName === "string" && /\((.*)\)$/.test(v.fileName) ? v.fileName.match(/\((.*)\)$/)![1] : "1.0 MB" }),
};

const visitorsConfig: ResourceConfig<VisitorRecord> = {
  key: "visitors", title: "Visitor Management", singular: "Visitor", source: C.visitors, description: "Front-desk visitor log with passes and check-in / check-out.", searchFields: ["visitor", "passNo", "purpose", "meeting", "phone"], filters: [{ key: "purpose", label: "Purpose" }, { key: "meeting", label: "Meeting" }, { key: "status", label: "Status" }], tabs: [{ label: "Today", where: (r) => r.date === TODAY }, { label: "Inside now", where: (r) => r.status === "Checked In" }, { label: "All", where: () => true }], statusKey: "status", statusOptions: ["Pre-approved", "Checked In", "Checked Out"], initialSort: { key: "date", dir: "desc" }, createLabel: "Register visitor", formWidth: "lg",
  stats: (rows) => [{ label: "Visitors today", value: rows.filter((r) => r.date === TODAY).length }, { label: "Inside now", value: rows.filter((r) => r.status === "Checked In").length }, { label: "Pre-approved", value: rows.filter((r) => r.status === "Pre-approved").length }, { label: "Total logged", value: rows.length }],
  columns: [col.text("visitor", "Visitor", { cell: (r) => <PersonCell name={r.visitor} sub={`${r.passNo} · ${r.phone}`} size={28} /> }), col.text("purpose", "Purpose", { hideBelow: "md" }), col.text("meeting", "Meeting", { hideBelow: "lg" }), col.date("date", "Date", { hideBelow: "md" }), col.text("inTime", "In / out", { cell: (r) => <span className="num whitespace-nowrap">{r.inTime || "—"}{r.outTime ? ` – ${r.outTime}` : ""}</span> }), col.status("status")],
  fields: [{ name: "visitor", label: "Visitor name", required: true }, { name: "phone", label: "Phone", type: "tel", required: true }, { name: "purpose", label: "Purpose of visit", required: true }, { name: "meeting", label: "Meeting with", type: "select", options: () => C.employees.getAll().filter((e) => e.category !== "Non-Teaching").map((e) => e.name), required: true }, { name: "date", label: "Date", type: "date", required: true }, { name: "inTime", label: "In time", type: "time" }, { name: "idProof", label: "ID proof", type: "select", options: ["Aadhaar", "Driving Licence", "PAN", "Voter ID"], required: true }, { name: "status", label: "Status", type: "select", options: ["Pre-approved", "Checked In", "Checked Out"], required: true }],
  defaults: () => ({ date: TODAY, status: "Checked In", inTime: "10:00" }),
  prepare: (_v, mode, _e, all) => (mode === "create" ? { passNo: `VP-${1200 + all.length}` } : {}),
  rowActions: () => [{ label: "Check out", icon: LogOut, hidden: (r) => r.status !== "Checked In", onSelect: (r) => { C.visitors.update(r.id, { status: "Checked Out", outTime: "16:00" }); toast.success(`${r.visitor} checked out`); } }],
};

const complaintsConfig: ResourceConfig<Complaint> = {
  key: "complaints", title: "Complaints & Grievances", singular: "Complaint", source: C.complaints, description: "Track grievances from parents, students and staff to resolution.", searchFields: ["ticketNo", "raisedBy", "subject", "category"], filters: [{ key: "category", label: "Category" }, { key: "priority", label: "Priority" }, { key: "role", label: "Raised by" }], tabs: [{ label: "Open", where: (r) => r.status !== "Resolved" }, { label: "Resolved", where: (r) => r.status === "Resolved" }, { label: "All", where: () => true }], statusKey: "status", statusOptions: ["Open", "In Review", "Escalated", "Resolved"], initialSort: { key: "createdOn", dir: "desc" }, formWidth: "lg",
  stats: (rows) => [{ label: "Total tickets", value: rows.length }, { label: "Open", value: rows.filter((r) => r.status === "Open").length }, { label: "In review / escalated", value: rows.filter((r) => ["In Review", "Escalated"].includes(r.status)).length }, { label: "Resolved", value: rows.filter((r) => r.status === "Resolved").length }],
  detail: (r) => <div className="space-y-3 text-[13px]"><div className="flex flex-wrap gap-2"><Pill dot={false}>{r.category}</Pill><Pill tone={r.priority === "High" ? "danger" : r.priority === "Medium" ? "warning" : "neutral"}>{r.priority} priority</Pill></div><p className="leading-relaxed">{r.description}</p><p className="text-muted-foreground">Raised by {r.raisedBy} ({r.role}) · assigned to {r.assignedTo}</p></div>, detailTitle: (r) => r.ticketNo,
  columns: [col.text("subject", "Complaint", { cell: (r) => <div><div className="font-medium">{r.subject}</div><div className="text-[11.5px] text-muted-foreground">{r.ticketNo} · {r.raisedBy}</div></div> }), col.text("category", "Category", { hideBelow: "md" }), col.text("priority", "Priority", { hideBelow: "md", cell: (r) => <Pill tone={r.priority === "High" ? "danger" : r.priority === "Medium" ? "warning" : "neutral"}>{r.priority}</Pill> }), col.text("assignedTo", "Assigned to", { hideBelow: "lg" }), col.date("createdOn", "Raised", { hideBelow: "lg" }), col.status("status")],
  fields: [{ name: "subject", label: "Subject", required: true, full: true }, { name: "description", label: "Details", type: "textarea", required: true }, { name: "raisedBy", label: "Raised by", required: true }, { name: "role", label: "Role", type: "select", options: ["Parent", "Student", "Staff"], required: true }, { name: "category", label: "Category", type: "select", options: ["Academic", "Transport", "Fees", "Facilities", "Staff Conduct", "Safety", "Hostel"], required: true }, { name: "priority", label: "Priority", type: "select", options: ["Low", "Medium", "High"], required: true }, { name: "assignedTo", label: "Assigned to", type: "select", options: () => C.employees.getAll().filter((e) => e.category !== "Teaching").map((e) => e.name), required: true }, { name: "status", label: "Status", type: "select", options: ["Open", "In Review", "Escalated", "Resolved"], required: true }],
  defaults: () => ({ status: "Open", priority: "Medium", role: "Parent", createdOn: TODAY }),
  prepare: (_v, mode, _e, all) => (mode === "create" ? { ticketNo: `GRV-26-${400 + all.length}`, createdOn: TODAY } : {}),
};

const disciplineConfig: ResourceConfig<DisciplineRecord> = {
  key: "discipline", title: "Student Discipline", singular: "Incident", source: C.discipline, description: "Behaviour incidents, actions taken and follow-ups.", searchFields: ["student", "incident", "classKey", "reportedBy"], filters: [{ key: "category", label: "Severity" }, { key: "action", label: "Action" }], statusKey: "status", statusOptions: ["Open", "Under Review", "Closed"], initialSort: { key: "date", dir: "desc" }, formWidth: "lg",
  columns: [col.text("student", "Student", { cell: (r) => <PersonCell name={r.student} sub={r.classKey} size={28} /> }), col.text("incident", "Incident", { hideBelow: "md" }), col.text("category", "Severity", { cell: (r) => <Pill tone={r.category === "Critical" ? "danger" : r.category === "Major" ? "warning" : "neutral"}>{r.category}</Pill> }), col.text("action", "Action", { hideBelow: "lg" }), col.date("date", "Date", { hideBelow: "md" }), col.status("status")],
  fields: [{ name: "studentId", label: "Student", type: "select", options: studentOpts, required: true, full: true, readOnlyOnEdit: true }, { name: "incident", label: "Incident", required: true, full: true }, { name: "category", label: "Severity", type: "select", options: ["Minor", "Major", "Critical"], required: true }, { name: "date", label: "Date", type: "date", required: true }, { name: "reportedBy", label: "Reported by", type: "select", options: () => C.employees.getAll().map((e) => e.name), required: true }, { name: "action", label: "Action taken", type: "select", options: ["Verbal Warning", "Written Warning", "Parent Meeting", "Detention", "Counselling", "Suspension"], required: true }, { name: "status", label: "Status", type: "select", options: ["Open", "Under Review", "Closed"], required: true }, { name: "remarks", label: "Remarks", type: "textarea" }],
  defaults: () => ({ status: "Open", category: "Minor", date: TODAY, action: "Verbal Warning" }),
  prepare: (v, _m, ex) => { const s = C.students.getAll().find((x) => x.id === (v.studentId ?? ex?.studentId)); return { student: s?.name ?? ex?.student ?? "", classKey: s?.classKey ?? ex?.classKey ?? "" }; },
};

const alumniConfig: ResourceConfig<Alumnus> = {
  key: "alumni", title: "Alumni", singular: "Alumnus", source: C.alumni, description: "Alumni directory and association membership.", searchFields: ["name", "organization", "city", "currentRole", "batch"], filters: [{ key: "batch", label: "Batch" }, { key: "stream", label: "Stream" }, { key: "membership", label: "Membership" }, { key: "city", label: "City" }], initialSort: { key: "batch", dir: "desc" }, formWidth: "lg",
  columns: [col.text("name", "Alumnus", { cell: (r) => <PersonCell name={r.name} sub={`Batch ${r.batch} · ${r.stream}`} /> }), col.text("currentRole", "Role", { hideBelow: "md", cell: (r) => <div><div>{r.currentRole}</div><div className="text-[11.5px] text-muted-foreground">{r.organization}</div></div> }), col.text("city", "City", { hideBelow: "lg" }), col.text("membership", "Membership", { cell: (r) => <Pill tone={r.membership === "Life Member" ? "brand" : r.membership === "Member" ? "info" : "neutral"} dot={false}>{r.membership}</Pill> })],
  fields: [{ name: "name", label: "Full name", required: true }, { name: "batch", label: "Batch (year)", required: true, pattern: /^\d{4}$/, patternMessage: "4-digit year" }, { name: "stream", label: "Stream", type: "select", options: ["Science", "Commerce", "Humanities"], required: true }, { name: "currentRole", label: "Current role", required: true }, { name: "organization", label: "Organisation", required: true }, { name: "city", label: "City", required: true }, { name: "email", label: "Email", type: "email", required: true }, { name: "phone", label: "Phone", type: "tel" }, { name: "membership", label: "Membership", type: "select", options: ["Life Member", "Member", "Not Enrolled"], required: true }, { name: "achievement", label: "Notable achievement", type: "textarea" }],
  defaults: () => ({ membership: "Not Enrolled", stream: "Science" }),
};

const drivesConfig: ResourceConfig<PlacementDrive> = {
  key: "placement-drives", title: "Placement Drives", singular: "Drive", source: C.placementDrives, description: "Campus recruitment drives for the college wing.", searchFields: ["company", "role", "program"], filters: [{ key: "program", label: "Programme" }, { key: "mode", label: "Mode" }], statusKey: "status", statusOptions: ["Upcoming", "Ongoing", "Completed"], initialSort: { key: "driveDate", dir: "desc" }, formWidth: "lg",
  stats: (rows) => [{ label: "Drives", value: rows.length }, { label: "Offers", value: sum(rows.map((r) => r.offers)) }, { label: "Highest package", value: `₹${Math.max(...rows.map((r) => r.packageLpa))} LPA` }, { label: "Upcoming", value: rows.filter((r) => r.status === "Upcoming").length }],
  columns: [col.text("company", "Company", { cell: (r) => <PersonCell name={r.company} sub={r.role} size={28} /> }), col.text("program", "Programme", { hideBelow: "md" }), col.date("driveDate", "Date", { hideBelow: "md" }), col.text("packageLpa", "Package", { sortValue: (r) => r.packageLpa, cell: (r) => <span className="num">₹{r.packageLpa} LPA</span> }), col.num("registered", "Reg.", { hideBelow: "lg" }), col.num("offers", "Offers", { hideBelow: "lg" }), col.status("status")],
  fields: [{ name: "company", label: "Company", required: true }, { name: "role", label: "Role", required: true }, { name: "packageLpa", label: "Package (LPA)", type: "number", min: 0, required: true }, { name: "driveDate", label: "Drive date", type: "date", required: true }, { name: "mode", label: "Mode", type: "select", options: ["On-campus", "Virtual", "Off-campus"], required: true }, { name: "program", label: "Programme", type: "select", options: ["BCA", "B.Com", "BBA", "B.Sc"], required: true }, { name: "eligibility", label: "Eligibility", required: true, full: true }, { name: "registered", label: "Registered", type: "number", min: 0 }, { name: "shortlisted", label: "Shortlisted", type: "number", min: 0 }, { name: "offers", label: "Offers", type: "number", min: 0 }, { name: "status", label: "Status", type: "select", options: ["Upcoming", "Ongoing", "Completed"], required: true }],
  defaults: () => ({ mode: "On-campus", status: "Upcoming", eligibility: "60% aggregate, no active backlogs", registered: 0, shortlisted: 0, offers: 0 }),
};
const offersConfig: ResourceConfig<PlacementOffer> = {
  key: "placement-offers", title: "Offers", singular: "Offer", source: C.placementOffers, description: "Offers received by final-year students.", searchFields: ["student", "company", "role"], filters: [{ key: "company", label: "Company" }, { key: "program", label: "Programme" }], statusKey: "status", statusOptions: ["Offered", "Accepted", "Joined", "Declined"], initialSort: { key: "offerDate", dir: "desc" },
  columns: [col.text("student", "Student", { cell: (r) => <PersonCell name={r.student} sub={r.program} size={28} /> }), col.text("company", "Company", { cell: (r) => <div><div>{r.company}</div><div className="text-[11.5px] text-muted-foreground">{r.role}</div></div> }), col.text("ctcLpa", "CTC", { sortValue: (r) => r.ctcLpa, cell: (r) => <span className="num">₹{r.ctcLpa} LPA</span> }), col.date("offerDate", "Offer date", { hideBelow: "md" }), col.status("status")],
  fields: [{ name: "student", label: "Student name", required: true }, { name: "program", label: "Programme", type: "select", options: ["BCA", "B.Com", "BBA", "B.Sc"], required: true }, { name: "company", label: "Company", required: true }, { name: "role", label: "Role", required: true }, { name: "ctcLpa", label: "CTC (LPA)", type: "number", min: 0, required: true }, { name: "offerDate", label: "Offer date", type: "date", required: true }, { name: "status", label: "Status", type: "select", options: ["Offered", "Accepted", "Joined", "Declined"], required: true }],
  defaults: () => ({ status: "Offered", offerDate: TODAY }),
};

const accreditationConfig: ResourceConfig<Accreditation> = {
  key: "accreditation", title: "Accreditation & Compliance", singular: "Compliance item", source: C.accreditations, description: "Licences, affiliations and accreditations with validity tracking.", searchFields: ["item", "body", "referenceNo", "owner"], filters: [{ key: "body", label: "Authority" }, { key: "applicableTo", label: "Applies to" }], statusKey: "status", statusOptions: ["Valid", "Expiring Soon", "Expired", "In Progress"], initialSort: { key: "validTo", dir: "asc" }, formWidth: "lg",
  stats: (rows) => [{ label: "Items tracked", value: rows.length }, { label: "Valid", value: rows.filter((r) => r.status === "Valid").length }, { label: "Expiring soon", value: rows.filter((r) => r.status === "Expiring Soon").length }, { label: "Expired / in progress", value: rows.filter((r) => ["Expired", "In Progress"].includes(r.status)).length }],
  columns: [col.text("item", "Item", { cell: (r) => <div><div className="font-medium">{r.item}</div><div className="text-[11.5px] text-muted-foreground">{r.body} · {r.referenceNo}</div></div> }), col.text("applicableTo", "Applies to", { hideBelow: "md" }), col.date("validTo", "Valid until", { hideBelow: "md" }), col.text("owner", "Owner", { hideBelow: "lg" }), col.status("status")],
  fields: [{ name: "item", label: "Licence / accreditation", required: true, full: true }, { name: "body", label: "Issuing authority", required: true }, { name: "applicableTo", label: "Applies to", type: "select", options: ["School", "College", "Both"], required: true }, { name: "referenceNo", label: "Reference no.", required: true }, { name: "owner", label: "Owner", required: true }, { name: "validFrom", label: "Valid from", type: "date", required: true }, { name: "validTo", label: "Valid until", type: "date", required: true, validate: (v, f) => (String(v) < String(f.validFrom) ? "Ends before it starts" : undefined) }, { name: "status", label: "Status", type: "select", options: ["Valid", "Expiring Soon", "Expired", "In Progress"], required: true }, { name: "remarks", label: "Remarks", type: "textarea" }],
  defaults: () => ({ status: "Valid", applicableTo: "Both", validFrom: TODAY }),
};

const impl: ModuleImpl = {
  certificates: Certificates, documents: () => <Resource config={documentsConfig} />, visitors: () => <Resource config={visitorsConfig} />, complaints: () => <Resource config={complaintsConfig} />, discipline: () => <Resource config={disciplineConfig} />, alumni: () => <Resource config={alumniConfig} />,
  placements: () => <TabbedResources title="Placements" description="Campus recruitment for BCA, B.Com, BBA and B.Sc students." tabs={[{ value: "drives", label: "Drives", config: drivesConfig }, { value: "offers", label: "Offers", config: offersConfig }]} />,
  accreditation: () => <Resource config={accreditationConfig} />,
};
export default impl;
