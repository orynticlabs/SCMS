"use client";

import type { ResourceConfig } from "@/components/erp/types";
import { col } from "@/components/erp/resource-view";
import { PersonCell } from "@/components/erp/primitives";
import { C } from "@/data/collections";
import type { LeaveRequest } from "@/data/attendance";
import { addDays } from "@/data/seed-utils";

export const leavesConfig: ResourceConfig<LeaveRequest> = {
  key: "staff-leaves", title: "Leave Requests", singular: "Leave request", source: C.leaves,
  description: "Review, approve or reject staff leave. Status changes are instant.",
  searchFields: ["employee", "department", "reason", "type"],
  filters: [{ key: "status", label: "Status" }, { key: "type", label: "Leave type" }, { key: "department", label: "Department" }],
  tabs: [{ label: "All", where: () => true }, { label: "Pending", where: (r) => r.status === "Pending" }, { label: "Approved", where: (r) => r.status === "Approved" }, { label: "Rejected", where: (r) => r.status === "Rejected" }],
  statusKey: "status", statusOptions: ["Pending", "Approved", "Rejected"], initialSort: { key: "appliedOn", dir: "desc" },
  createLabel: "Apply for leave",
  columns: [
    col.text("employee", "Employee", { cell: (r) => <PersonCell name={r.employee} sub={r.department} size={28} /> }),
    col.text("type", "Type", { hideBelow: "md" }), col.date("from", "From"), col.date("to", "To"), col.num("days", "Days"),
    col.text("reason", "Reason", { hideBelow: "lg", cell: (r) => <span className="line-clamp-1 max-w-[220px] text-muted-foreground">{r.reason}</span> }),
    col.status("status"),
  ],
  fields: [
    { name: "empId", label: "Employee", type: "select", required: true, full: true, options: () => C.employees.getAll().map((e) => ({ value: e.id, label: `${e.name} · ${e.designation}` })) },
    { name: "type", label: "Leave type", type: "select", options: ["Casual Leave", "Sick Leave", "Earned Leave", "Maternity Leave", "Duty Leave"], required: true },
    { name: "status", label: "Status", type: "select", options: ["Pending", "Approved", "Rejected"], required: true },
    { name: "from", label: "From", type: "date", required: true },
    { name: "to", label: "To", type: "date", required: true, validate: (v, f) => (String(v) < String(f.from) ? "End date is before start date" : undefined) },
    { name: "reason", label: "Reason", type: "textarea", required: true, maxLength: 200 },
  ],
  defaults: () => ({ status: "Pending", type: "Casual Leave" }),
  prepare: (v) => {
    const e = C.employees.getAll().find((x) => x.id === v.empId);
    const days = Math.max(1, Math.round((new Date(String(v.to)).getTime() - new Date(String(v.from)).getTime()) / 86400000) + 1);
    return { employee: e?.name ?? "", department: e?.department ?? "", days, appliedOn: addDays("2026-12-29", 0) };
  },
};
