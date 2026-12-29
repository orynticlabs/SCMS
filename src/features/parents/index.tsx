"use client";

import * as React from "react";
import Link from "next/link";
import { Mail, MessageSquare, Phone } from "lucide-react";
import { toast } from "sonner";
import { C } from "@/data/collections";
import { useCollection } from "@/lib/store";
import type { Parent } from "@/data/people";
import type { ParentComm } from "@/data/comms";
import { formatCurrency, formatDate } from "@/lib/utils";
import { DefList, Panel, PanelHeader, PersonCell, Pill, SectionTitle, StatusBadge, ToolButton } from "@/components/erp/primitives";
import { col } from "@/components/erp/resource-view";
import type { ResourceConfig } from "@/components/erp/types";
import { Resource } from "../shared";
import type { ModuleImpl } from "../types";

function Linked({ id, max = 3 }: { id: string; max?: number }) {
  const { rows } = useCollection(C.students);
  const kids = rows.filter((s) => s.parentId === id);
  return (
    <div className="flex flex-wrap gap-1">
      {kids.slice(0, max).map((k) => <Pill key={k.id} tone="info" dot={false}>{k.name.split(" ")[0]} · {k.classKey.replace("Class ", "")}</Pill>)}
      {kids.length === 0 && <span className="text-muted-foreground">—</span>}
    </div>
  );
}

function ParentDetail({ p }: { p: Parent }) {
  const { rows: students } = useCollection(C.students);
  const { rows: comms } = useCollection(C.parentComms);
  const { rows: invoices } = useCollection(C.invoices);
  const kids = students.filter((s) => s.parentId === p.id);
  const due = invoices.filter((i) => kids.some((k) => k.id === i.studentId)).reduce((a, i) => a + i.balance, 0);
  const history = comms.filter((c) => c.parentId === p.id).slice(0, 5);
  return (
    <div className="space-y-6">
      <DefList items={[{ label: "Relation", value: p.relation }, { label: "Occupation", value: p.occupation }, { label: "Phone", value: p.phone }, { label: "Email", value: p.email }, { label: "Secondary contact", value: `${p.secondaryName} · ${p.secondaryPhone}` }, { label: "Annual income", value: formatCurrency(p.annualIncome) }, { label: "Address", value: p.address }, { label: "Fees outstanding", value: formatCurrency(due) }]} />
      <div className="flex gap-2">
        <ToolButton icon={Phone} onClick={() => toast.info("Calling is simulated", { description: p.phone })}>Call</ToolButton>
        <ToolButton icon={Mail} onClick={() => toast.success("Email composer opened (mock)", { description: p.email })}>Email</ToolButton>
        <ToolButton icon={MessageSquare} onClick={() => toast.success("WhatsApp message queued (mock)", { description: p.phone })}>WhatsApp</ToolButton>
      </div>
      <div>
        <SectionTitle>Linked students</SectionTitle>
        <div className="space-y-2">
          {kids.map((k) => <Link key={k.id} href={`/admin/students/profile/${k.id}`} className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5 hover:border-border-strong"><PersonCell name={k.name} sub={`${k.classKey} · ${k.admissionNo}`} size={30} /><StatusBadge value={k.status} /></Link>)}
          {kids.length === 0 && <p className="text-[13px] text-muted-foreground">No students linked.</p>}
        </div>
      </div>
      <div>
        <SectionTitle>Recent communication</SectionTitle>
        {history.length === 0 ? <p className="text-[13px] text-muted-foreground">No communication logged.</p> : (
          <ul className="space-y-2">{history.map((h) => <li key={h.id} className="rounded-lg border border-border px-3 py-2 text-[12.5px]"><div className="flex justify-between"><span className="font-medium">{h.subject}</span><span className="text-muted-foreground">{formatDate(h.date)}</span></div><div className="text-muted-foreground">{h.channel} · {h.direction} · {h.summary}</div></li>)}</ul>
        )}
      </div>
    </div>
  );
}

const parentsConfig: ResourceConfig<Parent> = {
  key: "parents", title: "Parent Directory", singular: "Parent",
  description: "Guardians, their linked students and contact details. Open a row for the full profile and communication history.",
  source: C.parents,
  searchFields: ["name", "phone", "email", "occupation"],
  filters: [{ key: "relation", label: "Relation" }, { key: "occupation", label: "Occupation" }],
  initialSort: { key: "name", dir: "asc" },
  detail: (r) => <ParentDetail p={r} />, detailTitle: (r) => r.name,
  columns: [
    col.text("name", "Parent / guardian", { cell: (r) => <PersonCell name={r.name} sub={r.relation} /> }),
    col.text("students", "Linked students", { sortValue: () => "", cell: (r) => <Linked id={r.id} /> }),
    col.text("phone", "Phone", { cell: (r) => <span className="num whitespace-nowrap">{r.phone}</span> }),
    col.text("email", "Email", { hideBelow: "lg" }), col.text("occupation", "Occupation", { hideBelow: "md" }),
  ],
  fields: [
    { name: "name", label: "Full name", required: true, maxLength: 60 },
    { name: "relation", label: "Relation", type: "select", options: ["Father", "Mother", "Guardian"], required: true },
    { name: "phone", label: "Phone", type: "tel", required: true }, { name: "email", label: "Email", type: "email", required: true },
    { name: "occupation", label: "Occupation" }, { name: "annualIncome", label: "Annual income (₹)", type: "currency", min: 0 },
    { name: "secondaryName", label: "Secondary contact name" }, { name: "secondaryPhone", label: "Secondary phone", type: "tel" },
    { name: "address", label: "Address", type: "textarea", required: true },
  ],
  defaults: () => ({ relation: "Father", annualIncome: 600000 }),
};

const commsConfig: ResourceConfig<ParentComm> = {
  key: "parent-communication", title: "Communication History", singular: "Communication",
  description: "A log of calls, messages and meetings with parents.",
  source: C.parentComms, searchFields: ["parent", "student", "subject", "summary", "by"],
  filters: [{ key: "channel", label: "Channel" }, { key: "direction", label: "Direction" }],
  initialSort: { key: "date", dir: "desc" }, createLabel: "Log communication",
  columns: [
    col.date("date", "Date"), col.text("parent", "Parent", { cell: (r) => <PersonCell name={r.parent} sub={`re: ${r.student}`} size={28} /> }),
    col.text("channel", "Channel", { cell: (r) => <Pill tone="neutral" dot={false}>{r.channel}</Pill> }), col.text("direction", "Direction", { hideBelow: "md", cell: (r) => <Pill tone={r.direction === "Inbound" ? "info" : "neutral"}>{r.direction}</Pill> }),
    col.text("subject", "Subject"), col.text("summary", "Summary", { hideBelow: "lg", cell: (r) => <span className="line-clamp-1 max-w-[260px] text-muted-foreground">{r.summary}</span> }), col.text("by", "Handled by", { hideBelow: "md" }),
  ],
  fields: [
    { name: "parentId", label: "Parent", type: "select", required: true, full: true, options: () => C.parents.getAll().map((p) => ({ value: p.id, label: `${p.name} (${p.phone})` })) },
    { name: "student", label: "Regarding student", required: true }, { name: "channel", label: "Channel", type: "select", options: ["Email", "SMS", "WhatsApp", "Phone Call", "In-person", "App"], required: true },
    { name: "direction", label: "Direction", type: "select", options: ["Outbound", "Inbound"], required: true }, { name: "date", label: "Date", type: "date", required: true },
    { name: "subject", label: "Subject", required: true, full: true }, { name: "summary", label: "Summary", type: "textarea", required: true }, { name: "by", label: "Handled by", required: true },
  ],
  defaults: () => ({ channel: "Phone Call", direction: "Outbound", date: "2026-12-29", by: "Neha Kapoor" }),
  prepare: (v) => ({ parent: C.parents.getAll().find((p) => p.id === v.parentId)?.name ?? "" }),
};

const impl: ModuleImpl = { directory: () => <Resource config={parentsConfig} />, communication: () => <Resource config={commsConfig} /> };
export default impl;
export { Panel, PanelHeader };
