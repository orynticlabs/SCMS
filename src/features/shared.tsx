"use client";

import * as React from "react";
import { PageHeader, Segmented, type PageAction } from "@/components/erp/primitives";
import { ResourceView } from "@/components/erp/resource-view";
import type { ResourceConfig } from "@/components/erp/types";
import { C } from "@/data/collections";
import { CLASS_KEYS, CLASS_NAMES } from "@/data/institution";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyConfig = ResourceConfig<any>;

/** One resource page. */
export function Resource<T extends { id: string }>({ config }: { config: ResourceConfig<T> }) {
  return <ResourceView config={config} />;
}

/** A page with a header and several resources behind a segmented switcher. */
export function TabbedResources({ title, description, tabs, actions }: { title: string; description?: string; tabs: { value: string; label: string; config: AnyConfig }[]; actions?: PageAction[] }) {
  const [tab, setTab] = React.useState(tabs[0].value);
  const cur = tabs.find((t) => t.value === tab) ?? tabs[0];
  return (
    <div className="space-y-5">
      <PageHeader title={title} description={description} actions={actions} />
      {tabs.length > 1 && <Segmented value={tab} onChange={setTab} options={tabs.map((t) => ({ value: t.value, label: t.label }))} />}
      <ResourceView key={cur.value} config={{ ...cur.config, embedded: true }} />
    </div>
  );
}

/* ---------- Option helpers (read live data when a form opens) ---------- */
export const classNameOpts = () => [...CLASS_NAMES];
export const classKeyOpts = () => C.sections.getAll().map((s) => s.classKey);
export const staticClassKeys = CLASS_KEYS;
export const teacherOpts = () => C.employees.getAll().filter((e) => e.category === "Teaching").map((e) => e.name);
export const employeeOpts = () => C.employees.getAll().map((e) => ({ value: e.name, label: `${e.name} · ${e.designation}` }));
export const studentOpts = () => C.students.getAll().map((s) => ({ value: s.id, label: `${s.name} · ${s.classKey} · ${s.admissionNo}` }));
export const parentOpts = () => C.parents.getAll().map((p) => ({ value: p.id, label: `${p.name} (${p.phone})` }));
export const subjectOpts = () => C.subjects.getAll().map((s) => s.name);
export const departmentOpts = () => C.departments.getAll().map((d) => d.name);
export const YES_NO = ["Yes", "No"];
export const today = "2026-12-29";
