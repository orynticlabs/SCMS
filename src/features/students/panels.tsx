"use client";

import * as React from "react";
import Link from "next/link";
import { Download, FileText, Upload } from "lucide-react";
import { toast } from "sonner";
import { C } from "@/data/collections";
import { useCollection } from "@/lib/store";
import { formatCurrency, formatDate, pct, sum } from "@/lib/utils";
import { DefList, EmptyState, Panel, PanelHeader, Pill, ProgressBar, StatStrip, StatusBadge, ToolButton } from "@/components/erp/primitives";
import { BarsChart, LineTrend } from "@/components/erp/charts";
import { ATT_LABEL } from "@/data/attendance";
import { resultOf } from "@/data/exams";
import { gradeFor } from "@/data/institution";
import { CLASS_NAMES } from "@/data/institution";
import { hash01 } from "@/data/seed-utils";
import { FileDrop } from "@/components/erp/fields";
import type { Student } from "@/data/people";

export function useStudent(id: string) {
  const { rows } = useCollection(C.students);
  return rows.find((s) => s.id === id);
}

export function OverviewPanel({ s }: { s: Student }) {
  const { rows: parents } = useCollection(C.parents);
  const parent = parents.find((p) => p.id === s.parentId);
  const age = Math.floor((new Date("2026-12-29").getTime() - new Date(s.dob).getTime()) / 31557600000);
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Panel className="lg:col-span-2">
        <PanelHeader title="Personal & admission details" />
        <div className="p-5">
          <DefList cols={3} items={[
            { label: "Admission no.", value: s.admissionNo }, { label: "Admission date", value: formatDate(s.admissionDate) }, { label: "Class & section", value: s.classKey },
            { label: "Roll no.", value: s.rollNo }, { label: "Date of birth", value: `${formatDate(s.dob)} (${age} yrs)` }, { label: "Gender", value: s.gender },
            { label: "Blood group", value: s.bloodGroup }, { label: "Category", value: s.category }, { label: "House", value: s.house },
            ...(s.stream ? [{ label: "Stream", value: s.stream }] : []),
            { label: "Email", value: s.email }, { label: "Phone", value: s.phone }, { label: "Address", value: s.address },
          ]} />
        </div>
      </Panel>
      <Panel>
        <PanelHeader title="Parent / guardian" />
        <div className="space-y-3 p-5 text-[13px]">
          {parent ? (
            <>
              <DefList cols={1} items={[
                { label: parent.relation, value: parent.name }, { label: "Phone", value: parent.phone }, { label: "Email", value: parent.email },
                { label: "Occupation", value: parent.occupation }, { label: `Secondary contact`, value: `${parent.secondaryName} · ${parent.secondaryPhone}` },
              ]} />
              <Link href={`/admin/parents/directory`} className="text-[12px] font-medium text-[#d94600] hover:underline">Open parent directory →</Link>
            </>
          ) : <span className="text-muted-foreground">No guardian linked.</span>}
        </div>
      </Panel>
    </div>
  );
}

export function GuardiansPanel({ s }: { s: Student }) {
  const { rows: parents } = useCollection(C.parents);
  const { rows: students } = useCollection(C.students);
  const parent = parents.find((p) => p.id === s.parentId);
  const siblings = students.filter((x) => x.parentId === s.parentId && x.id !== s.id);
  if (!parent) return <EmptyState title="No guardian linked" hint="Edit the student record to link a parent." />;
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel>
        <PanelHeader title="Primary guardian" />
        <div className="p-5"><DefList items={[
          { label: "Name", value: parent.name }, { label: "Relation", value: parent.relation }, { label: "Phone", value: parent.phone }, { label: "Email", value: parent.email },
          { label: "Occupation", value: parent.occupation }, { label: "Annual income", value: formatCurrency(parent.annualIncome) }, { label: "Address", value: parent.address },
        ]} /></div>
      </Panel>
      <Panel>
        <PanelHeader title="Secondary contact & siblings" />
        <div className="space-y-4 p-5">
          <DefList items={[{ label: "Name", value: parent.secondaryName }, { label: "Phone", value: parent.secondaryPhone }]} />
          <div>
            <div className="mb-2 text-[11.5px] text-muted-foreground">Siblings in this school</div>
            {siblings.length === 0 ? <span className="text-[13px] text-muted-foreground">None</span> : siblings.map((x) => (
              <Link key={x.id} href={`/admin/students/profile/${x.id}`} className="mb-1.5 flex items-center justify-between rounded-lg border border-border px-3 py-2 text-[13px] hover:border-border-strong">
                <span className="font-medium">{x.name}</span><span className="text-muted-foreground">{x.classKey}</span>
              </Link>
            ))}
          </div>
        </div>
      </Panel>
    </div>
  );
}

export function DocumentsPanel({ s, canUpload = true }: { s: Student; canUpload?: boolean }) {
  const { rows, create, update, remove } = useCollection(C.studentDocs);
  const [file, setFile] = React.useState("");
  const base = ["Birth Certificate", "Aadhaar Card", "Transfer Certificate", "Previous Report Card", "Passport-size Photograph", "Address Proof"].map((name, i) => ({
    id: `base_${s.id}_${i}`, name, type: "System", size: `${Math.round(120 + hash01(s.id + name) * 900)} KB`, uploadedOn: s.admissionDate, status: (hash01(s.id + name) < 0.88 ? "Verified" : "Pending") as "Verified" | "Pending", base: true,
  }));
  const mine = rows.filter((d) => d.studentId === s.id).map((d) => ({ ...d, base: false }));
  const all = [...mine, ...base];
  return (
    <Panel>
      <PanelHeader title="Documents" description={`${all.length} files on record`} />
      {canUpload && (
        <div className="border-b border-border p-4">
          <FileDrop id="doc-upload" value={file} onChange={setFile} />
          <div className="mt-2 flex justify-end">
            <ToolButton variant="primary" icon={Upload} disabled={!file} onClick={() => { create({ studentId: s.id, name: file.replace(/ \(.*\)$/, ""), type: "Uploaded", size: file.match(/\((.*)\)$/)?.[1] ?? "-", uploadedOn: "2026-12-29", status: "Pending" }); setFile(""); toast.success("Document uploaded (mock)"); }}>Add document</ToolButton>
          </div>
        </div>
      )}
      <ul className="divide-y divide-border">
        {all.map((d) => (
          <li key={d.id} className="flex items-center gap-3 px-5 py-3 text-[13px]">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-muted"><FileText className="h-4 w-4 text-muted-foreground" /></span>
            <div className="min-w-0 flex-1"><div className="truncate font-medium">{d.name}</div><div className="text-[11.5px] text-muted-foreground">{d.type} · {d.size} · {formatDate(d.uploadedOn)}</div></div>
            <StatusBadge value={d.status} />
            {!d.base && canUpload && (
              <>
                <button type="button" onClick={() => { update(d.id, { status: "Verified" }); toast.success("Marked as verified"); }} className="hidden text-[12px] text-muted-foreground hover:text-foreground sm:block">Verify</button>
                <button type="button" onClick={() => { remove(d.id); toast.success("Document removed"); }} className="text-[12px] text-destructive">Remove</button>
              </>
            )}
            {d.base && <button type="button" onClick={() => toast.info("Download simulated", { description: d.name })} className="text-muted-foreground hover:text-foreground" aria-label={`Download ${d.name}`}><Download className="h-4 w-4" /></button>}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export function AcademicPanel({ s }: { s: Student }) {
  const { rows: sheets } = useCollection(C.marksheets);
  const { rows: exams } = useCollection(C.examTypes);
  const mine = sheets.filter((m) => m.studentId === s.id);
  const trend = exams.map((e) => { const m = mine.find((x) => x.examId === e.id); return m ? { exam: e.name, pct: resultOf(m).pct } : null; }).filter(Boolean) as { exam: string; pct: number }[];
  const ci = CLASS_NAMES.indexOf(s.className as never);
  const history = Array.from({ length: Math.min(ci, 3) }, (_, k) => {
    const idx = ci - 1 - k;
    const p = Math.round((55 + hash01(s.id + idx) * 42) * 10) / 10;
    return { cls: CLASS_NAMES[idx], session: `${2025 - k}-${String(26 - k).slice(-2)}`, pct: p, grade: gradeFor(p).grade };
  });
  const latest = mine.length ? mine[mine.length - 1] : undefined;
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Panel className="lg:col-span-2">
        <PanelHeader title="Performance this session" description="Overall percentage across completed examinations" />
        <div className="p-4">{trend.length ? <LineTrend data={trend} xKey="exam" series={[{ key: "pct", label: "Percentage" }]} yDomain={[0, 100]} fmt={(v) => `${v}%`} /> : <EmptyState title="No exam data yet" />}</div>
        {latest && (
          <div className="border-t border-border p-5">
            <div className="mb-3 text-[12px] font-medium text-muted-foreground">Latest: {latest.examName}</div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {Object.entries(latest.marks).map(([sub, m]) => (
                <div key={sub}>
                  <div className="mb-1 flex justify-between text-[12.5px]"><span>{sub}</span><span className="num font-medium">{m}/{latest.max}</span></div>
                  <ProgressBar value={(m / latest.max) * 100} tone={m / latest.max >= 0.75 ? "success" : m / latest.max >= 0.5 ? "info" : "warning"} />
                </div>
              ))}
            </div>
          </div>
        )}
      </Panel>
      <Panel>
        <PanelHeader title="Academic history" />
        {history.length === 0 ? <EmptyState title="First year" hint="No previous records." /> : (
          <ul className="divide-y divide-border">
            {history.map((h) => (
              <li key={h.cls} className="flex items-center justify-between px-5 py-3 text-[13px]">
                <div><div className="font-medium">{h.cls}</div><div className="text-[11.5px] text-muted-foreground">Session {h.session}</div></div>
                <div className="text-right"><div className="num font-semibold">{h.pct}%</div><Pill tone="success" dot={false}>Promoted · {h.grade}</Pill></div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}

export function AttendancePanel({ s }: { s: Student }) {
  const { rows } = useCollection(C.studentAttendance);
  const days = rows.filter((r) => r.classKey === s.classKey && r.marks[s.id]).sort((a, b) => a.date.localeCompare(b.date));
  const total = days.length;
  const count = (k: string) => days.filter((d) => d.marks[s.id] === k).length;
  const present = count("P") + count("HD") * 0.5;
  const tone = { P: "bg-success", A: "bg-destructive", L: "bg-warning", HD: "bg-info" } as const;
  return (
    <div className="space-y-5">
      <StatStrip items={[
        { label: "Attendance", value: `${pct(present, total)}%`, foot: `Last ${total} school days` },
        { label: "Present", value: count("P"), foot: "Full days" }, { label: "Absent", value: count("A"), foot: "Unexcused" }, { label: "Leave / half day", value: count("L") + count("HD"), foot: "Approved or partial" },
      ]} />
      <Panel>
        <PanelHeader title="Daily record" description="Most recent school days, oldest to newest" />
        <div className="flex flex-wrap gap-2 p-5">
          {days.map((d) => (
            <div key={d.id} className="w-[58px] text-center" title={`${formatDate(d.date)}: ${ATT_LABEL[d.marks[s.id]]}`}>
              <div className={`mx-auto grid h-9 w-9 place-items-center rounded-lg text-[12px] font-semibold text-white ${tone[d.marks[s.id]]}`}>{d.marks[s.id]}</div>
              <div className="num mt-1 text-[10.5px] text-muted-foreground">{formatDate(d.date, { day: "2-digit", month: "short" })}</div>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-4 border-t border-border px-5 py-3 text-[11.5px] text-muted-foreground">
          {Object.entries(ATT_LABEL).map(([k, v]) => <span key={k} className="inline-flex items-center gap-1.5"><span className={`h-2.5 w-2.5 rounded-sm ${tone[k as keyof typeof tone]}`} />{k} · {v}</span>)}
        </div>
      </Panel>
    </div>
  );
}

export function FeesPanel({ s, onPay }: { s: Student; onPay?: (invoiceId: string) => void }) {
  const { rows: inv } = useCollection(C.invoices);
  const { rows: rc } = useCollection(C.receipts);
  const mine = inv.filter((i) => i.studentId === s.id);
  const receipts = rc.filter((r) => r.studentId === s.id);
  const total = sum(mine.map((i) => i.amount)), paid = sum(mine.map((i) => i.paid));
  return (
    <div className="space-y-5">
      <StatStrip items={[
        { label: "Total billed", value: formatCurrency(total) }, { label: "Paid", value: formatCurrency(paid) },
        { label: "Outstanding", value: formatCurrency(total - paid), foot: total - paid > 0 ? "Payment pending" : "All clear" },
      ]} />
      <Panel>
        <PanelHeader title="Invoices" />
        <div className="overflow-x-auto"><table className="w-full text-[13px]"><thead><tr className="border-b border-border bg-surface-muted/60 text-left text-[11px] uppercase tracking-wide text-muted-foreground"><th className="px-5 py-2.5 font-medium">Invoice</th><th className="px-3 py-2.5 font-medium">Title</th><th className="px-3 py-2.5 font-medium">Due</th><th className="px-3 py-2.5 text-right font-medium">Amount</th><th className="px-3 py-2.5 text-right font-medium">Balance</th><th className="px-3 py-2.5 font-medium">Status</th>{onPay && <th />}</tr></thead>
          <tbody>{mine.map((i) => (
            <tr key={i.id} className="border-b border-border last:border-0"><td className="num px-5 py-2.5 font-medium">{i.invoiceNo}</td><td className="px-3 py-2.5">{i.title}</td><td className="num px-3 py-2.5">{formatDate(i.dueDate)}</td><td className="num px-3 py-2.5 text-right">{formatCurrency(i.amount)}</td><td className="num px-3 py-2.5 text-right">{formatCurrency(i.balance)}</td><td className="px-3 py-2.5"><StatusBadge value={i.status} /></td>
              {onPay && <td className="px-3 py-2.5 text-right">{i.balance > 0 && <ToolButton variant="primary" onClick={() => onPay(i.id)}>Pay now</ToolButton>}</td>}</tr>
          ))}</tbody></table></div>
      </Panel>
      <Panel>
        <PanelHeader title="Payment history" />
        {receipts.length === 0 ? <EmptyState title="No payments yet" /> : (
          <ul className="divide-y divide-border">{receipts.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-[13px]"><div><div className="num font-medium">{r.receiptNo}</div><div className="text-[11.5px] text-muted-foreground">{formatDate(r.date)} · {r.mode} · Ref {r.reference}</div></div><span className="num font-semibold">{formatCurrency(r.amount)}</span></li>
          ))}</ul>
        )}
      </Panel>
    </div>
  );
}

export function SubjectBars({ s }: { s: Student }) {
  const { rows } = useCollection(C.marksheets);
  const latest = rows.filter((m) => m.studentId === s.id).pop();
  if (!latest) return null;
  const data = Object.entries(latest.marks).map(([k, v]) => ({ subject: k.split(" ")[0], pct: Math.round((v / latest.max) * 100) }));
  return <BarsChart data={data} xKey="subject" series={[{ key: "pct", label: "Percentage" }]} fmt={(v) => `${v}%`} height={200} />;
}
