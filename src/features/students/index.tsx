"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, CreditCard, Pencil, Printer } from "lucide-react";
import { toast } from "sonner";
import { C } from "@/data/collections";
import { useCollection } from "@/lib/store";
import { CLASS_NAMES, SECTIONS_BY_CLASS } from "@/data/institution";
import type { Student } from "@/data/people";
import { PageHeader, Panel, Pill, PersonCell, EmptyState, InitialAvatar, Segmented, StatusBadge, ToolButton } from "@/components/erp/primitives";
import { col } from "@/components/erp/resource-view";
import type { ResourceConfig } from "@/components/erp/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Resource, classNameOpts, parentOpts } from "../shared";
import type { ModuleImpl } from "../types";
import { AcademicPanel, AttendancePanel, DocumentsPanel, FeesPanel, GuardiansPanel, OverviewPanel, useStudent } from "./panels";
import { StudentIdCard } from "./id-card";
import { formatDate } from "@/lib/utils";

function ParentName({ id }: { id: string }) {
  const { rows } = useCollection(C.parents);
  return <>{rows.find((p) => p.id === id)?.name ?? "—"}</>;
}

function useStudentsConfig(): ResourceConfig<Student> {
  const router = useRouter();
  return React.useMemo<ResourceConfig<Student>>(() => ({
    key: "students", title: "Student Directory", singular: "Student",
    description: "All enrolled students. Open a row to see the full profile, or use the filters to narrow down by class and status.",
    source: C.students,
    searchFields: ["name", "admissionNo", "classKey", "phone", "email"],
    filters: [{ key: "className", label: "Class", options: [...CLASS_NAMES] }, { key: "section", label: "Section", options: ["A", "B"] }, { key: "gender", label: "Gender" }, { key: "status", label: "Status" }],
    statusKey: "status", statusOptions: ["Active", "Inactive", "Suspended", "Transferred"],
    initialSort: { key: "classKey", dir: "asc" },
    pageSize: 10,
    createLabel: "Add student",
    onRowOpen: (r) => router.push(`/admin/students/profile/${r.id}`),
    stats: (rows) => [
      { label: "Total students", value: rows.length, foot: `${rows.filter((r) => r.status === "Active").length} active` },
      { label: "Boys / Girls", value: `${rows.filter((r) => r.gender === "Male").length} / ${rows.filter((r) => r.gender === "Female").length}`, foot: "Gender split" },
      { label: "Pre-primary & primary", value: rows.filter((r) => CLASS_NAMES.indexOf(r.className as never) < 8).length, foot: "Nursery - Class 5" },
      { label: "Class 6 - 12", value: rows.filter((r) => CLASS_NAMES.indexOf(r.className as never) >= 8).length, foot: "Middle to senior secondary" },
    ],
    columns: [
      col.text("name", "Student", { cell: (r) => <PersonCell name={r.name} sub={r.admissionNo} /> }),
      col.text("classKey", "Class", { sortValue: (r) => CLASS_NAMES.indexOf(r.className as never) * 100 + r.section.charCodeAt(0) + r.rollNo / 100, cell: (r) => <span className="whitespace-nowrap font-medium">{r.classKey}</span> }),
      col.num("rollNo", "Roll", { hideBelow: "md" }),
      col.text("gender", "Gender", { hideBelow: "lg" }),
      col.text("parentId", "Parent / guardian", { hideBelow: "md", sortValue: (r) => r.parentId, cell: (r) => <ParentName id={r.parentId} /> }),
      col.text("phone", "Phone", { hideBelow: "lg", cell: (r) => <span className="num whitespace-nowrap">{r.phone}</span> }),
      col.status("status"),
    ],
    fields: [
      { name: "name", label: "Full name", required: true, maxLength: 60 },
      { name: "gender", label: "Gender", type: "select", options: ["Male", "Female"], required: true },
      { name: "dob", label: "Date of birth", type: "date", required: true, validate: (v) => (String(v) > "2026-12-29" ? "Date of birth cannot be in the future" : undefined) },
      { name: "bloodGroup", label: "Blood group", type: "select", options: ["A+", "B+", "O+", "AB+", "A-", "B-", "O-", "AB-"] },
      { name: "className", label: "Class", type: "select", options: classNameOpts, required: true },
      { name: "section", label: "Section", type: "select", required: true, options: ["A", "B"], validate: (v, f) => (SECTIONS_BY_CLASS[String(f.className)]?.includes(String(v)) ? undefined : `${f.className} has no section ${v}`) },
      { name: "rollNo", label: "Roll number", type: "number", min: 1, max: 99, required: true },
      { name: "stream", label: "Stream", type: "select", options: ["Science", "Commerce"], hidden: (f) => !["Class 11", "Class 12"].includes(String(f.className)) },
      { name: "parentId", label: "Parent / guardian", type: "select", options: parentOpts, required: true, full: true },
      { name: "phone", label: "Contact phone", type: "tel", required: true },
      { name: "email", label: "Email", type: "email" },
      { name: "address", label: "Address", type: "textarea", required: true },
      { name: "category", label: "Category", type: "select", options: ["General", "OBC", "SC", "ST", "EWS"] },
      { name: "house", label: "House", type: "select", options: ["Aravali", "Nilgiri", "Himalaya", "Vindhya"] },
      { name: "admissionDate", label: "Admission date", type: "date", required: true },
      { name: "status", label: "Status", type: "select", options: ["Active", "Inactive", "Suspended", "Transferred"], required: true },
    ],
    defaults: () => ({ status: "Active", gender: "Male", section: "A", admissionDate: "2026-12-29", category: "General", house: "Aravali" }),
    prepare: (v, mode, existing, all) => ({
      classKey: `${v.className}-${v.section}`,
      ...(mode === "create" ? { admissionNo: `MV26${1000 + all.length + 1}` } : {}),
      stream: ["Class 11", "Class 12"].includes(String(v.className)) ? String(v.stream ?? "Science") : "",
    }),
    rowActions: () => [
      { label: "View ID card", icon: CreditCard, onSelect: (r) => router.push(`/admin/students/id-cards?student=${r.id}`) },
    ],
  }), [router]);
}

function Directory() {
  const cfg = useStudentsConfig();
  return <Resource config={cfg} />;
}

function Profile({ rest }: { rest: string[] }) {
  const id = rest[0];
  const s = useStudent(id);
  const router = useRouter();
  const { update } = useCollection(C.students);
  const [tab, setTab] = React.useState("overview");
  const [card, setCard] = React.useState(false);
  if (!s) return <EmptyState title="Student not found" hint="The record may have been deleted." action={<ToolButton onClick={() => router.push("/admin/students/directory")} icon={ArrowLeft}>Back to directory</ToolButton>} />;
  return (
    <div className="space-y-5">
      <Link href="/admin/students/directory" className="inline-flex items-center gap-1 text-[12.5px] text-muted-foreground hover:text-foreground"><ArrowLeft className="h-3.5 w-3.5" /> Student directory</Link>
      <Panel className="p-5">
        <div className="flex flex-wrap items-center gap-4">
          <InitialAvatar name={s.name} size={64} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2"><h1 className="text-[22px] font-semibold tracking-tight">{s.name}</h1><StatusBadge value={s.status} /></div>
            <div className="mt-1 text-[13px] text-muted-foreground">{s.classKey} · Roll {s.rollNo} · {s.admissionNo} · {s.house} House</div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Select value={s.status} onValueChange={(v) => { update(s.id, { status: v as Student["status"] }); toast.success(`Status changed to ${v}`); }}>
              <SelectTrigger aria-label="Student status" className="h-9 w-[140px] text-[12.5px]"><SelectValue /></SelectTrigger>
              <SelectContent>{["Active", "Inactive", "Suspended", "Transferred"].map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent>
            </Select>
            <ToolButton icon={CreditCard} onClick={() => setCard(true)}>ID card</ToolButton>
            <ToolButton icon={Pencil} onClick={() => router.push("/admin/students/directory")}>Edit in directory</ToolButton>
          </div>
        </div>
      </Panel>
      <Segmented value={tab} onChange={setTab} options={[
        { value: "overview", label: "Overview" }, { value: "guardians", label: "Parents & guardians" }, { value: "documents", label: "Documents" },
        { value: "academics", label: "Academic history" }, { value: "attendance", label: "Attendance" }, { value: "fees", label: "Fee history" },
      ]} />
      {tab === "overview" && <OverviewPanel s={s} />}
      {tab === "guardians" && <GuardiansPanel s={s} />}
      {tab === "documents" && <DocumentsPanel s={s} />}
      {tab === "academics" && <AcademicPanel s={s} />}
      {tab === "attendance" && <AttendancePanel s={s} />}
      {tab === "fees" && <FeesPanel s={s} />}
      <Dialog open={card} onOpenChange={setCard}>
        <DialogContent className="w-fit max-w-[95vw]">
          <DialogHeader><DialogTitle>Student ID card</DialogTitle><DialogDescription>Preview for {s.name}. Printing uses your browser&apos;s print dialog.</DialogDescription></DialogHeader>
          <div className="flex justify-center"><StudentIdCard s={s} /></div>
          <div className="flex justify-end"><ToolButton variant="primary" icon={Printer} onClick={() => window.print()}>Print</ToolButton></div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function IdCards() {
  const { rows } = useCollection(C.students);
  const sp = useSearchParams();
  const pre = rows.find((r) => r.id === sp.get("student"))?.classKey;
  const [cls, setCls] = React.useState(pre ?? "Class 8-A");
  const keys = [...new Set(rows.map((r) => r.classKey))];
  const list = rows.filter((r) => r.classKey === cls);
  return (
    <div className="space-y-5">
      <PageHeader title="Student ID Cards" description="Generate and print ID cards for a whole class." actions={[{ label: `Print ${list.length} cards`, icon: Printer, variant: "primary", onClick: () => window.print() }]} extra={
        <Select value={cls} onValueChange={setCls}>
          <SelectTrigger aria-label="Class" className="h-9 w-[150px] text-[12.5px]"><SelectValue /></SelectTrigger>
          <SelectContent className="max-h-72">{keys.map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}</SelectContent>
        </Select>
      } />
      {list.length === 0 ? <EmptyState title="No students in this class" /> : (
        <div className="grid justify-center gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {list.map((s) => <div key={s.id} className="flex justify-center"><StudentIdCard s={s} /></div>)}
        </div>
      )}
      <p className="no-print text-[12px] text-muted-foreground">Admission dates shown on cards: {list[0] ? formatDate(list[0].admissionDate) : "—"} onwards. QR codes are illustrative.</p>
      <Pill tone="info" className="no-print">Tip: use the browser&apos;s &quot;Save as PDF&quot; in the print dialog.</Pill>
    </div>
  );
}

const impl: ModuleImpl = { directory: Directory, profile: Profile, "id-cards": IdCards };
export default impl;
