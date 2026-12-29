"use client";

import * as React from "react";
import { Banknote, Download, FileText, Play, Printer } from "lucide-react";
import { toast } from "sonner";
import { C } from "@/data/collections";
import { useCollection } from "@/lib/store";
import type { PayrollRow, SalaryStructure } from "@/data/finance";
import { downloadCsv, formatCompactCurrency, formatCurrency, sum } from "@/lib/utils";
import { EmptyState, PageHeader, Panel, PanelHeader, PersonCell, Pill, StatStrip, StatusBadge, ToolButton } from "@/components/erp/primitives";
import { col } from "@/components/erp/resource-view";
import type { ResourceConfig } from "@/components/erp/types";
import { BarsChart, Donut, Legend, SERIES } from "@/components/erp/charts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Resource } from "../shared";
import type { ModuleImpl } from "../types";
import { departmentsConfig } from "../institution/configs";
import { useEmployeesConfig } from "../staff";
import { leavesConfig } from "../staff/leaves-config";

const MONTHS = [["2026-12", "December 2026"], ["2026-11", "November 2026"], ["2026-10", "October 2026"]];

export function Payslip({ p }: { p: PayrollRow }) {
  const earn: [string, number][] = [["Basic salary", p.basic], ["House rent allowance", p.hra], ["Dearness allowance", p.da], ["Special allowances", p.allowances]];
  const ded: [string, number][] = [["Provident fund (12%)", p.pf], ["Tax deducted at source", p.tds], ["Professional & other", p.otherDeductions]];
  return (
    <div className="print-area rounded-xl border border-border bg-white p-6 text-[#111]">
      <div className="flex items-center justify-between border-b-2 border-[#1b2a6b] pb-3"><div><div className="text-[16px] font-bold">Meridian Valley University</div><div className="text-[11px] text-[#666]">Payslip for {MONTHS.find((m) => m[0] === p.month)?.[1]}</div></div><div className="text-right text-[11px] text-[#666]">Status<div className="text-[13px] font-semibold text-[#1b2a6b]">{p.status}</div></div></div>
      <div className="mt-3 grid grid-cols-2 gap-3 text-[12px]"><div><div className="text-[10px] uppercase text-[#777]">Employee</div><div className="font-semibold">{p.name}</div></div><div><div className="text-[10px] uppercase text-[#777]">Designation</div><div className="font-semibold">{p.designation}</div></div><div><div className="text-[10px] uppercase text-[#777]">Days paid</div><div className="num font-semibold">{p.daysPaid} / {p.workingDays}</div></div><div><div className="text-[10px] uppercase text-[#777]">Paid on</div><div className="font-semibold">{p.paidOn || "Not yet paid"}</div></div></div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {[["Earnings", earn, p.gross, "Gross"], ["Deductions", ded, p.pf + p.tds + p.otherDeductions, "Total deductions"]].map(([t, items, total, tl]) => (
          <div key={t as string} className="rounded-lg border border-[#d6dbef]"><div className="bg-[#eef0fa] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide">{t as string}</div>{(items as [string, number][]).map(([k, v]) => <div key={k} className="flex justify-between px-3 py-1.5 text-[12px]"><span>{k}</span><span className="num">{formatCurrency(v)}</span></div>)}<div className="flex justify-between border-t border-[#d6dbef] px-3 py-2 text-[12.5px] font-bold"><span>{tl as string}</span><span className="num">{formatCurrency(total as number)}</span></div></div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between rounded-lg bg-[#1b2a6b] px-4 py-3 text-white"><span className="text-[12.5px] font-medium">Net pay</span><span className="num text-[20px] font-bold">{formatCurrency(p.net)}</span></div>
    </div>
  );
}

function Payroll() {
  const { rows } = useCollection(C.payroll);
  const [month, setMonth] = React.useState("2026-12");
  const [view, setView] = React.useState<PayrollRow | null>(null);
  const list = rows.filter((r) => r.month === month);
  const drafts = list.filter((r) => r.status === "Draft"), processed = list.filter((r) => r.status === "Processed");
  const run = () => { drafts.forEach((r) => C.payroll.update(r.id, { status: "Processed" })); toast.success(`Payroll processed for ${drafts.length} employees`, { description: "Review payslips, then mark as paid." }); };
  const pay = () => { processed.forEach((r) => C.payroll.update(r.id, { status: "Paid", paidOn: "2026-12-29" })); toast.success(`${processed.length} salaries marked as paid`); };
  return (
    <div className="space-y-5">
      <PageHeader title="Payroll" description="Run monthly payroll in two steps: process drafts, then release payments." extra={
        <Select value={month} onValueChange={setMonth}><SelectTrigger aria-label="Month" className="h-9 w-[170px] text-[12.5px]"><SelectValue /></SelectTrigger><SelectContent>{MONTHS.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent></Select>
      } actions={[{ label: "Export", icon: Download, onClick: () => downloadCsv(`payroll-${month}.csv`, list.map((r) => ({ Employee: r.name, Gross: r.gross, Deductions: r.pf + r.tds + r.otherDeductions, Net: r.net, Status: r.status }))) }]} />
      <StatStrip items={[{ label: "Gross payroll", value: formatCompactCurrency(sum(list.map((r) => r.gross))), foot: `${list.length} employees` }, { label: "Net payable", value: formatCompactCurrency(sum(list.map((r) => r.net))) }, { label: "Deductions", value: formatCompactCurrency(sum(list.map((r) => r.pf + r.tds + r.otherDeductions))), foot: "PF + TDS + other" }, { label: "Status", value: drafts.length ? `${drafts.length} draft` : processed.length ? `${processed.length} to pay` : "All paid" }]} />
      <div className="flex flex-wrap gap-2"><ToolButton variant="primary" icon={Play} disabled={!drafts.length} onClick={run}>Run payroll ({drafts.length})</ToolButton><ToolButton icon={Banknote} disabled={!processed.length} onClick={pay}>Mark processed as paid ({processed.length})</ToolButton></div>
      <Payrolltable list={list} onView={setView} />
      <Dialog open={!!view} onOpenChange={(o) => !o && setView(null)}><DialogContent className="max-w-xl"><DialogHeader><DialogTitle>Payslip</DialogTitle><DialogDescription>{view?.name}</DialogDescription></DialogHeader>{view && <Payslip p={view} />}<div className="no-print flex justify-end"><ToolButton variant="primary" icon={Printer} onClick={() => window.print()}>Print</ToolButton></div></DialogContent></Dialog>
    </div>
  );
}
function Payrolltable({ list, onView }: { list: PayrollRow[]; onView: (p: PayrollRow) => void }) {
  const [q, setQ] = React.useState("");
  const f = list.filter((r) => r.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <Panel className="overflow-x-auto">
      <div className="border-b border-border p-3"><input aria-label="Search employees" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search employee…" className="h-9 w-full max-w-xs rounded-md border border-input bg-transparent px-3 text-[13px] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" /></div>
      <table className="w-full text-[13px]"><thead><tr className="border-b border-border bg-surface-muted/60 text-left text-[11px] uppercase tracking-wide text-muted-foreground"><th className="px-4 py-2.5 font-medium">Employee</th><th className="px-3 py-2.5 text-right font-medium">Gross</th><th className="hidden px-3 py-2.5 text-right font-medium md:table-cell">Deductions</th><th className="px-3 py-2.5 text-right font-medium">Net</th><th className="px-3 py-2.5 font-medium">Status</th><th /></tr></thead>
        <tbody>{f.map((r) => <tr key={r.id} className="border-b border-border last:border-0 hover:bg-surface-muted/50"><td className="px-4 py-2"><PersonCell name={r.name} sub={r.designation} size={28} /></td><td className="num px-3 py-2 text-right">{formatCurrency(r.gross)}</td><td className="num hidden px-3 py-2 text-right md:table-cell">{formatCurrency(r.pf + r.tds + r.otherDeductions)}</td><td className="num px-3 py-2 text-right font-semibold">{formatCurrency(r.net)}</td><td className="px-3 py-2"><StatusBadge value={r.status} /></td><td className="px-3 py-2 text-right"><ToolButton icon={FileText} onClick={() => onView(r)}>Payslip</ToolButton></td></tr>)}</tbody></table>
      {f.length === 0 && <EmptyState title="No employees match" />}
    </Panel>
  );
}

function Payslips() {
  const { rows } = useCollection(C.payroll);
  const { rows: emps } = useCollection(C.employees);
  const [emp, setEmp] = React.useState("emp_016");
  const [month, setMonth] = React.useState("2026-11");
  const p = rows.find((r) => r.empId === emp && r.month === month);
  return (
    <div className="space-y-5">
      <PageHeader title="Payslips" description="Generate and print payslips for any employee and month." extra={<>
        <Select value={emp} onValueChange={setEmp}><SelectTrigger aria-label="Employee" className="h-9 w-[220px] text-[12.5px]"><SelectValue /></SelectTrigger><SelectContent className="max-h-72">{emps.map((e) => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}</SelectContent></Select>
        <Select value={month} onValueChange={setMonth}><SelectTrigger aria-label="Month" className="h-9 w-[160px] text-[12.5px]"><SelectValue /></SelectTrigger><SelectContent>{MONTHS.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent></Select></>} actions={[{ label: "Print", icon: Printer, variant: "primary", onClick: () => window.print() }]} />
      <div className="max-w-2xl">{p ? <Payslip p={p} /> : <Panel><EmptyState title="No payslip for this selection" /></Panel>}</div>
    </div>
  );
}

const structuresConfig: ResourceConfig<SalaryStructure> = {
  key: "salary-structures", title: "Salary Structures", singular: "Salary structure", source: C.salaryStructures, description: "Grade-wise pay components and statutory percentages.", searchFields: ["grade", "applicableTo"],
  columns: [col.text("grade", "Grade", { cell: (r) => <span className="font-medium">{r.grade}</span> }), col.text("basicRange", "Basic range"), col.num("hraPct", "HRA %", { hideBelow: "md" }), col.num("daPct", "DA %", { hideBelow: "md" }), col.money("allowance", "Allowance", { hideBelow: "lg" }), col.num("pfPct", "PF %", { hideBelow: "lg" }), col.text("applicableTo", "Applies to", { hideBelow: "md" })],
  fields: [{ name: "grade", label: "Grade name", required: true }, { name: "basicRange", label: "Basic range", required: true, placeholder: "₹40k - ₹60k" }, { name: "hraPct", label: "HRA %", type: "number", min: 0, max: 60, required: true }, { name: "daPct", label: "DA %", type: "number", min: 0, max: 40, required: true }, { name: "allowance", label: "Fixed allowance (₹)", type: "currency", min: 0 }, { name: "pfPct", label: "PF %", type: "number", min: 0, max: 20, required: true }, { name: "applicableTo", label: "Applicable to", required: true, full: true }],
  defaults: () => ({ hraPct: 40, daPct: 12, pfPct: 12, allowance: 3000 }),
};

function Reports() {
  const { rows: emps } = useCollection(C.employees);
  const { rows: payroll } = useCollection(C.payroll);
  const { rows: leaves } = useCollection(C.leaves);
  const dept = [...new Set(emps.map((e) => e.department))].map((d) => ({ dept: d.split(" ")[0].replace("&", ""), count: emps.filter((e) => e.department === d).length }));
  const cost = MONTHS.slice().reverse().map(([m, l]) => ({ month: l.split(" ")[0].slice(0, 3), gross: sum(payroll.filter((p) => p.month === m).map((p) => p.gross)), net: sum(payroll.filter((p) => p.month === m).map((p) => p.net)) }));
  const types = [...new Set(leaves.map((l) => l.type))].map((t, i) => ({ name: t, value: leaves.filter((l) => l.type === t).length, color: SERIES[i % SERIES.length] }));
  return (
    <div className="space-y-5">
      <PageHeader title="HR Reports" description="Headcount, payroll cost and leave patterns." />
      <StatStrip items={[{ label: "Headcount", value: emps.length, foot: `${emps.filter((e) => e.category === "Teaching").length} teaching` }, { label: "Avg. experience", value: `${Math.round(sum(emps.map((e) => e.experience)) / emps.length)} yrs` }, { label: "Monthly payroll (gross)", value: formatCompactCurrency(sum(payroll.filter((p) => p.month === "2026-12").map((p) => p.gross))) }, { label: "Leave requests", value: leaves.length, foot: `${leaves.filter((l) => l.status === "Pending").length} pending` }]} />
      <div className="grid gap-5 lg:grid-cols-3">
        <Panel className="lg:col-span-2"><PanelHeader title="Headcount by department" /><div className="p-4"><BarsChart data={dept} xKey="dept" series={[{ key: "count", label: "Employees" }]} /></div></Panel>
        <Panel><PanelHeader title="Leave by type" /><div className="space-y-3 p-4"><Donut data={types} /><Legend items={types.map((t) => ({ label: t.name, color: t.color, value: t.value }))} /></div></Panel>
        <Panel className="lg:col-span-3"><PanelHeader title="Payroll cost, last 3 months" /><div className="p-4"><BarsChart data={cost} xKey="month" series={[{ key: "gross", label: "Gross" }, { key: "net", label: "Net", color: "var(--chart-2)" }]} fmt={formatCurrency} yFmt={formatCompactCurrency} height={220} /></div></Panel>
      </div>
      <Pill tone="info">Payroll figures update when you run payroll.</Pill>
    </div>
  );
}

function Employees() { return <Resource config={useEmployeesConfig()} />; }

const impl: ModuleImpl = {
  employees: Employees, departments: () => <Resource config={departmentsConfig} />, "leave-requests": () => <Resource config={leavesConfig} />,
  payroll: Payroll, structures: () => <Resource config={structuresConfig} />, payslips: Payslips, reports: Reports,
};
export default impl;
