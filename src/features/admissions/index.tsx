"use client";

import * as React from "react";
import { ArrowRightCircle, Check, Download, GraduationCap, Trophy, UserPlus, X } from "lucide-react";
import { toast } from "sonner";
import { C } from "@/data/collections";
import { useCollection } from "@/lib/store";
import type { AdmissionDocument, Application, Enquiry } from "@/data/admissions";
import { CLASS_NAMES, SECTIONS_BY_CLASS } from "@/data/institution";
import { TODAY } from "@/data/seed-utils";
import { downloadCsv, formatDate, pct } from "@/lib/utils";
import { DefList, EmptyState, PageHeader, Panel, PanelHeader, PersonCell, Pill, ProgressBar, Segmented, StatStrip, StatusBadge, ToolButton } from "@/components/erp/primitives";
import { col } from "@/components/erp/resource-view";
import type { ResourceConfig } from "@/components/erp/types";
import { Donut, BarsChart, AreaTrend, Legend, SERIES } from "@/components/erp/charts";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/erp/fields";
import { Resource } from "../shared";
import type { ModuleImpl } from "../types";

const CLASS_OPTIONS = ["Nursery", "LKG", "UKG", "Class 1", "Class 2", "Class 3", "Class 4", "Class 5", "Class 6", "Class 7", "Class 8", "Class 9", "Class 11", "BCA - Sem 1", "B.Com - Sem 1", "BBA - Sem 1", "B.Sc - Sem 1"];

const enquiriesConfig: ResourceConfig<Enquiry> = {
  key: "enquiries", title: "Admission Enquiries", singular: "Enquiry",
  description: "Leads from the website, walk-ins and referrals. Convert promising enquiries into applications.",
  source: C.enquiries, searchFields: ["studentName", "parentName", "phone", "email", "enquiryNo"],
  filters: [{ key: "classApplying", label: "Class / program" }, { key: "source", label: "Source" }, { key: "status", label: "Status" }],
  tabs: [{ label: "All", where: () => true }, { label: "New", where: (r) => r.status === "New" }, { label: "In progress", where: (r) => r.status === "Contacted" || r.status === "Visit Scheduled" }, { label: "Converted", where: (r) => r.status === "Converted" }, { label: "Closed", where: (r) => r.status === "Closed" }],
  statusKey: "status", statusOptions: ["New", "Contacted", "Visit Scheduled", "Converted", "Closed"], initialSort: { key: "date", dir: "desc" },
  formWidth: "lg",
  stats: (rows) => [
    { label: "Total enquiries", value: rows.length }, { label: "New", value: rows.filter((r) => r.status === "New").length, foot: "Awaiting first contact" },
    { label: "Follow-ups due", value: rows.filter((r) => r.followUp <= TODAY && !["Converted", "Closed"].includes(r.status)).length, foot: "Today or overdue" },
    { label: "Conversion", value: `${pct(rows.filter((r) => r.status === "Converted").length, rows.length)}%`, foot: "Enquiry to application" },
  ],
  columns: [
    col.text("enquiryNo", "Enquiry", { cell: (r) => <PersonCell name={r.studentName} sub={`${r.enquiryNo} · ${r.classApplying}`} /> }),
    col.text("parentName", "Parent", { hideBelow: "md", cell: (r) => <div><div className="text-[13px]">{r.parentName}</div><div className="num text-[11.5px] text-muted-foreground">{r.phone}</div></div> }),
    col.text("source", "Source", { hideBelow: "lg" }), col.date("date", "Received", { hideBelow: "md" }), col.date("followUp", "Follow-up"), col.status("status"),
  ],
  fields: [
    { name: "studentName", label: "Student name", required: true }, { name: "parentName", label: "Parent name", required: true },
    { name: "phone", label: "Phone", type: "tel", required: true }, { name: "email", label: "Email", type: "email" },
    { name: "classApplying", label: "Class / program", type: "select", options: CLASS_OPTIONS, required: true },
    { name: "source", label: "Source", type: "select", options: ["Website", "Walk-in", "Referral", "Social Media", "Phone", "Education Fair"], required: true },
    { name: "date", label: "Date received", type: "date", required: true }, { name: "followUp", label: "Next follow-up", type: "date", required: true },
    { name: "assignedTo", label: "Assigned to", required: true }, { name: "status", label: "Status", type: "select", options: ["New", "Contacted", "Visit Scheduled", "Converted", "Closed"], required: true },
    { name: "notes", label: "Notes", type: "textarea" },
  ],
  defaults: () => ({ status: "New", date: TODAY, followUp: TODAY, assignedTo: "Pooja Bhatia", source: "Walk-in", classApplying: "Nursery" }),
  prepare: (v, mode, _e, all) => (mode === "create" ? { enquiryNo: `ENQ-27-${101 + all.length}` } : {}),
  rowActions: () => [{
    label: "Convert to application", icon: ArrowRightCircle, hidden: (r) => r.status === "Converted",
    onSelect: (r) => {
      const n = C.applications.getAll().length + 1;
      const college = /Sem/.test(r.classApplying);
      C.applications.create({ applicationNo: `APP-27-${2001 + n}`, applicant: r.studentName, gender: "Male", dob: "2018-01-01", classApplying: r.classApplying, wing: college ? "College" : "School", previousSchool: "—", guardian: r.parentName, phone: r.phone, email: r.email, appliedOn: TODAY, entranceScore: null, interview: "Pending", documents: "Pending", status: "Submitted" } as never);
      C.enquiries.update(r.id, { status: "Converted" });
      toast.success("Application created", { description: `${r.studentName} · ${r.classApplying}. Complete the details in Online Applications.` });
    },
  }],
};

const applicationsConfig: ResourceConfig<Application> = {
  key: "applications", title: "Online Applications", singular: "Application",
  description: "Applications for the 2027-28 session. Update the status as each application moves through review.",
  source: C.applications, searchFields: ["applicant", "applicationNo", "guardian", "phone", "classApplying"],
  filters: [{ key: "classApplying", label: "Class / program" }, { key: "wing", label: "Wing" }, { key: "documents", label: "Documents" }],
  tabs: [{ label: "All", where: () => true }, { label: "Submitted", where: (r) => r.status === "Submitted" }, { label: "Under review", where: (r) => r.status === "Under Review" }, { label: "Shortlisted", where: (r) => r.status === "Shortlisted" }, { label: "Approved", where: (r) => r.status === "Approved" }, { label: "Waitlisted", where: (r) => r.status === "Waitlisted" }, { label: "Enrolled", where: (r) => r.status === "Enrolled" }, { label: "Rejected", where: (r) => r.status === "Rejected" }],
  statusKey: "status", statusOptions: ["Submitted", "Under Review", "Shortlisted", "Approved", "Waitlisted", "Rejected", "Enrolled"], initialSort: { key: "appliedOn", dir: "desc" }, formWidth: "lg",
  stats: (rows) => [
    { label: "Applications", value: rows.length, foot: `${rows.filter((r) => r.wing === "College").length} college · ${rows.filter((r) => r.wing === "School").length} school` },
    { label: "Awaiting review", value: rows.filter((r) => r.status === "Submitted" || r.status === "Under Review").length }, { label: "Approved", value: rows.filter((r) => r.status === "Approved").length, foot: "Ready for enrolment" },
    { label: "Docs pending", value: rows.filter((r) => r.documents === "Pending" || r.documents === "Partial").length },
  ],
  columns: [
    col.text("applicant", "Applicant", { cell: (r) => <PersonCell name={r.applicant} sub={`${r.applicationNo}`} /> }),
    col.text("classApplying", "Applying for", { cell: (r) => <div><div className="whitespace-nowrap">{r.classApplying}</div><div className="text-[11.5px] text-muted-foreground">{r.wing}</div></div> }),
    col.text("guardian", "Guardian", { hideBelow: "lg" }), col.date("appliedOn", "Applied", { hideBelow: "md" }),
    col.num("entranceScore", "Score", { hideBelow: "md", sortValue: (r) => r.entranceScore ?? -1, cell: (r) => <span className="num">{r.entranceScore ?? "—"}</span> }),
    col.status("documents", "Documents"), col.status("status"),
  ],
  fields: [
    { name: "applicant", label: "Applicant name", required: true }, { name: "gender", label: "Gender", type: "select", options: ["Male", "Female"], required: true },
    { name: "dob", label: "Date of birth", type: "date", required: true }, { name: "classApplying", label: "Applying for", type: "select", options: CLASS_OPTIONS, required: true },
    { name: "previousSchool", label: "Previous school / institution" }, { name: "guardian", label: "Guardian name", required: true },
    { name: "phone", label: "Phone", type: "tel", required: true }, { name: "email", label: "Email", type: "email", required: true },
    { name: "appliedOn", label: "Applied on", type: "date", required: true }, { name: "entranceScore", label: "Entrance score (0-100)", type: "number", min: 0, max: 100 },
    { name: "interview", label: "Interview", type: "select", options: ["Pending", "Cleared", "Not Cleared"] }, { name: "documents", label: "Documents", type: "select", options: ["Pending", "Partial", "Verified", "Rejected"] },
    { name: "status", label: "Status", type: "select", options: ["Submitted", "Under Review", "Shortlisted", "Approved", "Waitlisted", "Rejected", "Enrolled"], required: true },
  ],
  defaults: () => ({ status: "Submitted", interview: "Pending", documents: "Pending", appliedOn: TODAY, gender: "Male" }),
  prepare: (v, mode, _e, all) => ({ wing: /Sem/.test(String(v.classApplying)) ? "College" : "School", entranceScore: v.entranceScore === "" || v.entranceScore === 0 && mode === "create" ? null : Number(v.entranceScore), ...(mode === "create" ? { applicationNo: `APP-27-${2001 + all.length}` } : {}) }),
};

const docsConfig: ResourceConfig<AdmissionDocument> = {
  key: "admission-documents", title: "Document Verification", singular: "Document",
  description: "Verify or reject documents submitted with each application.",
  source: C.admissionDocs, searchFields: ["applicant", "applicationNo", "document"],
  filters: [{ key: "document", label: "Document" }, { key: "status", label: "Status" }],
  tabs: [{ label: "Pending", where: (r) => r.status === "Pending" }, { label: "Verified", where: (r) => r.status === "Verified" }, { label: "Rejected", where: (r) => r.status === "Rejected" }, { label: "All", where: () => true }],
  statusKey: "status", statusOptions: ["Pending", "Verified", "Rejected"],
  afterUpdate: (r) => { if (r.status !== "Pending") { C.admissionDocs.update(r.id, { verifiedBy: "Pooja Bhatia", verifiedOn: TODAY }); } },
  columns: [
    col.text("applicant", "Applicant", { cell: (r) => <PersonCell name={r.applicant} sub={r.applicationNo} size={28} /> }), col.text("document", "Document"), col.status("status"),
    col.text("verifiedBy", "Verified by", { hideBelow: "md" }), col.date("verifiedOn", "On", { hideBelow: "lg" }), col.text("remarks", "Remarks", { hideBelow: "lg", cell: (r) => <span className="line-clamp-1 max-w-[220px] text-muted-foreground">{r.remarks || "—"}</span> }),
  ],
  fields: [
    { name: "document", label: "Document", type: "select", required: true, options: ["Birth Certificate", "Aadhaar Card (Student)", "Previous Marksheet / Report Card", "Transfer Certificate", "Passport-size Photographs", "Address Proof", "Category Certificate"] },
    { name: "status", label: "Status", type: "select", required: true, options: ["Pending", "Verified", "Rejected"] }, { name: "remarks", label: "Remarks", type: "textarea" },
  ],
  allowCreate: false,
};

/* ------------------------------- Review ------------------------------- */
function Review() {
  const { rows: apps, update } = useCollection(C.applications);
  const { rows: docs, update: updateDoc } = useCollection(C.admissionDocs);
  const queue = apps.filter((a) => ["Submitted", "Under Review", "Shortlisted"].includes(a.status));
  const [id, setId] = React.useState<string | null>(null);
  const cur = apps.find((a) => a.id === (id ?? queue[0]?.id));
  const myDocs = docs.filter((d) => d.applicationId === cur?.id);
  const [notes, setNotes] = React.useState("");
  const decide = (status: Application["status"]) => {
    if (!cur) return;
    update(cur.id, { status });
    toast.success(`${cur.applicant}: ${status}`);
  };
  return (
    <div className="space-y-5">
      <PageHeader title="Application Review" description="Work through the review queue: check documents, record scores and decide." />
      <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
        <Panel className="h-fit">
          <PanelHeader title={`Review queue (${queue.length})`} />
          <ul className="max-h-[560px] divide-y divide-border overflow-y-auto">
            {queue.map((a) => (
              <li key={a.id}><button type="button" onClick={() => setId(a.id)} className={`flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left hover:bg-surface-muted ${cur?.id === a.id ? "bg-accent/60" : ""}`}>
                <PersonCell name={a.applicant} sub={`${a.classApplying} · ${a.applicationNo}`} size={28} /><StatusBadge value={a.status} />
              </button></li>
            ))}
            {queue.length === 0 && <li className="p-6 text-center text-[13px] text-muted-foreground">Queue is clear.</li>}
          </ul>
        </Panel>
        {!cur ? <Panel><EmptyState title="Select an application" /></Panel> : (
          <div className="space-y-5">
            <Panel>
              <PanelHeader title={cur.applicant} description={`${cur.applicationNo} · ${cur.classApplying} · applied ${formatDate(cur.appliedOn)}`} action={<StatusBadge value={cur.status} />} />
              <div className="space-y-5 p-5">
                <DefList cols={3} items={[{ label: "Guardian", value: cur.guardian }, { label: "Phone", value: cur.phone }, { label: "Email", value: cur.email }, { label: "Date of birth", value: formatDate(cur.dob) }, { label: "Gender", value: cur.gender }, { label: "Previous school", value: cur.previousSchool }]} />
                <div className="grid gap-4 sm:grid-cols-3">
                  <Field id="rv-score" label="Entrance score (0-100)"><Input id="rv-score" type="number" min={0} max={100} value={cur.entranceScore ?? ""} onChange={(e) => update(cur.id, { entranceScore: e.target.value === "" ? null : Math.max(0, Math.min(100, Number(e.target.value))) })} className="h-9 text-[13px]" /></Field>
                  <Field id="rv-int" label="Interview"><Select value={cur.interview} onValueChange={(v) => update(cur.id, { interview: v as Application["interview"] })}><SelectTrigger id="rv-int" className="h-9 text-[13px]"><SelectValue /></SelectTrigger><SelectContent>{["Pending", "Cleared", "Not Cleared"].map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent></Select></Field>
                  <Field id="rv-notes" label="Reviewer notes"><Input id="rv-notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional" className="h-9 text-[13px]" /></Field>
                </div>
              </div>
            </Panel>
            <Panel>
              <PanelHeader title="Document checklist" description={`${myDocs.filter((d) => d.status === "Verified").length} of ${myDocs.length} verified`} />
              {myDocs.length === 0 ? <EmptyState title="No documents uploaded" hint="Documents appear here once the applicant uploads them." /> : (
                <ul className="divide-y divide-border">{myDocs.map((d) => (
                  <li key={d.id} className="flex items-center gap-3 px-5 py-2.5 text-[13px]"><span className="flex-1">{d.document}</span><StatusBadge value={d.status} />
                    <button type="button" aria-label="Verify" onClick={() => updateDoc(d.id, { status: "Verified", verifiedBy: "Pooja Bhatia", verifiedOn: TODAY })} className="grid h-7 w-7 place-items-center rounded-md border border-border hover:border-success hover:text-success"><Check className="h-3.5 w-3.5" /></button>
                    <button type="button" aria-label="Reject" onClick={() => updateDoc(d.id, { status: "Rejected" })} className="grid h-7 w-7 place-items-center rounded-md border border-border hover:border-destructive hover:text-destructive"><X className="h-3.5 w-3.5" /></button></li>
                ))}</ul>
              )}
            </Panel>
            <div className="flex flex-wrap gap-2">
              <ToolButton onClick={() => decide("Under Review")}>Mark under review</ToolButton><ToolButton onClick={() => decide("Shortlisted")}>Shortlist</ToolButton>
              <ToolButton onClick={() => decide("Waitlisted")}>Waitlist</ToolButton><ToolButton variant="danger" onClick={() => decide("Rejected")}>Reject</ToolButton>
              <ToolButton variant="primary" icon={Check} onClick={() => decide("Approved")}>Approve admission</ToolButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------- Merit -------------------------------- */
function Merit() {
  const { rows: apps, update } = useCollection(C.applications);
  const classes = [...new Set(apps.map((a) => a.classApplying))];
  const [cls, setCls] = React.useState(classes[0] ?? "Nursery");
  const [seats, setSeats] = React.useState(3);
  const ranked = apps.filter((a) => a.classApplying === cls && a.entranceScore !== null).sort((a, b) => (b.entranceScore ?? 0) - (a.entranceScore ?? 0));
  const publish = () => {
    ranked.forEach((a, i) => { if (["Enrolled", "Rejected"].includes(a.status)) return; update(a.id, { status: i < seats ? "Approved" : "Waitlisted" }); });
    toast.success(`Merit list published for ${cls}`, { description: `Top ${Math.min(seats, ranked.length)} approved, ${Math.max(0, ranked.length - seats)} waitlisted.` });
  };
  return (
    <div className="space-y-5">
      <PageHeader title="Merit Lists" description="Rank applicants by entrance score, then publish to approve and waitlist in one step." actions={[{ label: "Export", icon: Download, onClick: () => downloadCsv(`merit-${cls}.csv`, ranked.map((a, i) => ({ Rank: i + 1, Applicant: a.applicant, Score: a.entranceScore, Status: a.status }))) }]} />
      <Panel className="flex flex-wrap items-end gap-3 p-4">
        <Field id="m-cls" label="Class / program"><Select value={cls} onValueChange={setCls}><SelectTrigger id="m-cls" className="h-9 w-[200px] text-[13px]"><SelectValue /></SelectTrigger><SelectContent>{classes.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></Field>
        <Field id="m-seats" label="Seats available"><Input id="m-seats" type="number" min={1} value={seats} onChange={(e) => setSeats(Math.max(1, Number(e.target.value)))} className="h-9 w-[120px] text-[13px]" /></Field>
        <ToolButton variant="primary" icon={Trophy} className="ml-auto" onClick={publish} disabled={!ranked.length}>Publish merit list</ToolButton>
      </Panel>
      <Panel>
        <PanelHeader title={`${cls} · ${ranked.length} scored applicants`} description="Applicants without an entrance score are not ranked." />
        {ranked.length === 0 ? <EmptyState title="No scored applicants" hint="Record entrance scores in Application Review." /> : (
          <ul className="divide-y divide-border">{ranked.map((a, i) => (
            <li key={a.id} className="flex items-center gap-3 px-5 py-2.5">
              <span className={`num grid h-7 w-7 place-items-center rounded-full text-[12px] font-semibold ${i < seats ? "bg-success/15 text-success" : "bg-muted text-muted-foreground"}`}>{i + 1}</span>
              <PersonCell name={a.applicant} sub={a.applicationNo} size={28} />
              <div className="ml-auto flex w-40 items-center gap-2"><ProgressBar value={a.entranceScore ?? 0} tone={i < seats ? "success" : "info"} /><span className="num w-8 text-right text-[13px] font-semibold">{a.entranceScore}</span></div>
              <StatusBadge value={a.status} />
            </li>
          ))}</ul>
        )}
      </Panel>
    </div>
  );
}

/* ------------------------------ Enrollment ------------------------------ */
function Enrollment() {
  const { rows: apps, update } = useCollection(C.applications);
  const approved = apps.filter((a) => a.status === "Approved");
  const enrolled = apps.filter((a) => a.status === "Enrolled");
  const [sel, setSel] = React.useState<Application | null>(null);
  const [section, setSection] = React.useState("A");
  const className = sel && !/Sem/.test(sel.classApplying) ? sel.classApplying : "";
  const secs = className ? SECTIONS_BY_CLASS[className] ?? ["A"] : [];
  const enroll = () => {
    if (!sel) return;
    if (/Sem/.test(sel.classApplying)) {
      update(sel.id, { status: "Enrolled" });
      toast.success(`${sel.applicant} enrolled in ${sel.classApplying}`, { description: "College enrolment recorded. The student directory covers the school wing in this POC." });
      return setSel(null);
    }
    const students = C.students.getAll();
    const classKey = `${className}-${section}`;
    const parent = C.parents.create({ name: sel.guardian, relation: "Father", phone: sel.phone, email: sel.email, occupation: "—", address: "—", annualIncome: 0, secondaryName: "—", secondaryPhone: "—" } as never);
    const roll = students.filter((s) => s.classKey === classKey).length + 1;
    const st = C.students.create({ name: sel.applicant, gender: sel.gender, dob: sel.dob, className, section, classKey, rollNo: roll, stream: "", parentId: parent.id, phone: sel.phone, email: sel.email, address: "—", bloodGroup: "O+", category: "General", admissionDate: TODAY, status: "Active", house: "Aravali", admissionNo: `MV26${1000 + students.length + 1}` } as never);
    update(sel.id, { status: "Enrolled" });
    toast.success(`${sel.applicant} enrolled in ${classKey}`, { description: `Admission no. ${(st as { admissionNo: string }).admissionNo} · student record and parent created.` });
    setSel(null);
  };
  return (
    <div className="space-y-5">
      <PageHeader title="Approval & Enrollment" description="Approved applicants are enrolled as students with a class, section and admission number." />
      <StatStrip items={[{ label: "Approved, awaiting enrolment", value: approved.length }, { label: "Enrolled this cycle", value: enrolled.length }, { label: "Total students", value: C.students.getAll().length }]} />
      <Panel>
        <PanelHeader title="Ready to enroll" />
        {approved.length === 0 ? <EmptyState title="No approved applicants" hint="Approve applications in Application Review or publish a merit list." /> : (
          <ul className="divide-y divide-border">{approved.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center gap-3 px-5 py-3"><PersonCell name={a.applicant} sub={`${a.applicationNo} · ${a.classApplying}`} /><Pill tone={a.wing === "College" ? "info" : "success"} dot={false}>{a.wing}</Pill><div className="ml-auto"><ToolButton variant="primary" icon={UserPlus} onClick={() => { setSel(a); setSection("A"); }}>Enroll</ToolButton></div></li>
          ))}</ul>
        )}
      </Panel>
      <Panel><PanelHeader title="Recently enrolled" />
        {enrolled.length === 0 ? <EmptyState title="Nobody enrolled yet" /> : <ul className="divide-y divide-border">{enrolled.slice(0, 8).map((a) => <li key={a.id} className="flex items-center justify-between px-5 py-2.5"><PersonCell name={a.applicant} sub={a.classApplying} size={28} /><StatusBadge value="Enrolled" /></li>)}</ul>}
      </Panel>
      <Dialog open={!!sel} onOpenChange={(o) => !o && setSel(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Enroll {sel?.applicant}</DialogTitle><DialogDescription>{className ? "Choose a section. A student record and a parent record will be created." : "College enrolment is recorded against the programme."}</DialogDescription></DialogHeader>
          {sel && <DefList items={[{ label: "Applying for", value: sel.classApplying }, { label: "Guardian", value: sel.guardian }]} />}
          {className && <Field id="en-sec" label="Section"><Select value={section} onValueChange={setSection}><SelectTrigger id="en-sec" className="h-9 text-[13px]"><SelectValue /></SelectTrigger><SelectContent>{secs.map((s) => <SelectItem key={s} value={s}>{className}-{s}</SelectItem>)}</SelectContent></Select></Field>}
          <div className="flex justify-end gap-2"><ToolButton onClick={() => setSel(null)}>Cancel</ToolButton><ToolButton variant="primary" icon={GraduationCap} onClick={enroll}>Confirm enrollment</ToolButton></div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* -------------------------------- Reports -------------------------------- */
function Reports() {
  const { rows: apps } = useCollection(C.applications);
  const { rows: enq } = useCollection(C.enquiries);
  const stages = ["Submitted", "Under Review", "Shortlisted", "Approved", "Waitlisted", "Enrolled", "Rejected"];
  const funnel = stages.map((s) => ({ stage: s, count: apps.filter((a) => a.status === s).length }));
  const byClass = CLASS_OPTIONS.map((c) => ({ cls: c.replace("Class ", "C").replace(" - Sem 1", ""), count: apps.filter((a) => a.classApplying === c).length })).filter((x) => x.count);
  const sources = [...new Set(enq.map((e) => e.source))].map((s, i) => ({ name: s, value: enq.filter((e) => e.source === s).length, color: SERIES[i % SERIES.length] }));
  const weekly = [-5, -4, -3, -2, -1, 0].map((w) => ({ week: `W${6 + w}`, apps: apps.filter((a) => { const d = (new Date(TODAY).getTime() - new Date(a.appliedOn).getTime()) / 86400000; return d >= -w * 7 && d < (-w + 1) * 7; }).length }));
  return (
    <div className="space-y-5">
      <PageHeader title="Admission Reports" description="Funnel, demand by class and enquiry sources for the 2027-28 cycle." actions={[{ label: "Export applications", icon: Download, onClick: () => downloadCsv("applications.csv", apps.map((a) => ({ No: a.applicationNo, Applicant: a.applicant, Class: a.classApplying, Score: a.entranceScore ?? "", Status: a.status }))) }]} />
      <StatStrip items={[{ label: "Enquiries", value: enq.length }, { label: "Applications", value: apps.length, foot: `${pct(apps.length, enq.length)}% of enquiries` }, { label: "Approved + enrolled", value: apps.filter((a) => ["Approved", "Enrolled"].includes(a.status)).length }, { label: "Offer rate", value: `${pct(apps.filter((a) => ["Approved", "Enrolled"].includes(a.status)).length, apps.length)}%` }]} />
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel><PanelHeader title="Application funnel" /><div className="p-4"><BarsChart data={funnel} xKey="stage" series={[{ key: "count", label: "Applications" }]} horizontal height={260} /></div></Panel>
        <Panel><PanelHeader title="Demand by class / program" /><div className="p-4"><BarsChart data={byClass} xKey="cls" series={[{ key: "count", label: "Applications", color: "var(--chart-5)" }]} height={260} /></div></Panel>
        <Panel><PanelHeader title="Enquiry sources" /><div className="space-y-3 p-4"><Donut data={sources} center={<div><div className="num text-[22px] font-semibold">{enq.length}</div><div className="text-[11px] text-muted-foreground">enquiries</div></div>} /><Legend items={sources.map((s) => ({ label: s.name, color: s.color, value: s.value }))} /></div></Panel>
        <Panel><PanelHeader title="Weekly applications" /><div className="p-4"><AreaTrend data={weekly} xKey="week" series={[{ key: "apps", label: "Applications" }]} /></div></Panel>
      </div>
    </div>
  );
}

const impl: ModuleImpl = {
  enquiries: () => <Resource config={enquiriesConfig} />, applications: () => <Resource config={applicationsConfig} />, review: Review,
  documents: () => <Resource config={docsConfig} />, merit: Merit, enrollment: Enrollment, reports: Reports,
};
export default impl;
export { Segmented, CLASS_NAMES };
