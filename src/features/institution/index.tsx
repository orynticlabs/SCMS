"use client";

import { Building2, MapPin, Phone, Mail, Globe } from "lucide-react";
import { useStoredValue } from "@/lib/store";
import { INSTITUTION_SEED, type Institution } from "@/data/institution";
import { C } from "@/data/collections";
import { PageHeader, Panel, InitialAvatar, DefList, StatStrip } from "@/components/erp/primitives";
import { SettingsForm } from "@/components/erp/settings-form";
import type { FieldDef } from "@/components/erp/types";
import { Resource, TabbedResources } from "../shared";
import type { ModuleImpl } from "../types";
import { classesConfig, classroomsConfig, departmentsConfig, gradingConfig, sectionsConfig, sessionsConfig, subjectsConfig } from "./configs";

type Rec = Record<string, unknown>;
const f = <K extends string>(name: K, label: string, extra: Partial<FieldDef<Rec>> = {}): FieldDef<Rec> => ({ name, label, ...extra });

function Profile() {
  const [p, setP] = useStoredValue<Institution>("institution:profile", INSTITUTION_SEED);
  const { rows: students } = C.students.useRows();
  const { rows: employees } = C.employees.useRows();
  const { rows: classrooms } = C.classrooms.useRows();
  return (
    <div className="space-y-5">
      <PageHeader title="Institution Profile" description="Identity, affiliation, leadership and contact details shown across the ERP, report cards and the public website." />
      <Panel className="p-5">
        <div className="flex flex-wrap items-center gap-4">
          {p.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.logoUrl} alt="Logo" className="h-16 w-16 rounded-xl border border-border object-cover" />
          ) : (
            <InitialAvatar name={p.shortName || p.name} size={64} className="rounded-xl" />
          )}
          <div className="min-w-0 flex-1">
            <div className="text-[18px] font-semibold tracking-tight">{p.name}</div>
            <div className="text-[13px] text-muted-foreground">{p.tagline}</div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-muted-foreground">
              <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{p.city}, {p.state}</span>
              <span className="inline-flex items-center gap-1"><Phone className="h-3 w-3" />{p.phone}</span>
              <span className="inline-flex items-center gap-1"><Mail className="h-3 w-3" />{p.email}</span>
              <span className="inline-flex items-center gap-1"><Globe className="h-3 w-3" />{p.website}</span>
            </div>
          </div>
          <DefList cols={1} items={[{ label: "Affiliation no.", value: String(p.affiliationNo) }, { label: "Established", value: String(p.established) }]} />
        </div>
      </Panel>
      <StatStrip items={[
        { label: "Students enrolled", value: students.length, foot: "All classes" },
        { label: "Faculty & staff", value: employees.length, foot: `${employees.filter((e) => e.category === "Teaching").length} teaching` },
        { label: "Current session", value: p.currentSession, foot: p.medium + " medium" },
        { label: "Rooms & labs", value: classrooms.length, foot: "Across 6 buildings" },
      ]} />
      <SettingsForm<Rec>
        value={p as unknown as Rec}
        onSave={(v) => setP(v as unknown as Institution)}
        successMessage="Institution profile saved"
        groups={[
          { title: "Identity", description: "How the institution is named and affiliated.", fields: [
            f("name", "Institution name", { required: true, maxLength: 80 }), f("shortName", "Short name", { required: true, maxLength: 10 }),
            f("tagline", "Tagline", { full: true, maxLength: 120 }),
            f("type", "Institution type", { type: "select", options: ["School", "College", "University", "School + College Wing"], required: true }),
            f("board", "Board / affiliation", { required: true }),
            f("established", "Year established", { type: "number", min: 1800, max: 2026, required: true }),
            f("affiliationNo", "Affiliation number", { required: true }), f("udiseCode", "UDISE+ code"),
            f("medium", "Medium of instruction"), f("logoUrl", "Logo", { type: "image", full: true }),
          ] },
          { title: "Leadership & contact", fields: [
            f("principal", "Principal / head", { required: true }), f("email", "Official email", { type: "email", required: true }),
            f("phone", "Phone", { type: "tel", required: true }), f("website", "Website"),
          ] },
          { title: "Address", fields: [
            f("address", "Street address", { required: true, full: true }), f("city", "City", { required: true }),
            f("state", "State", { required: true }), f("pincode", "PIN code", { required: true, pattern: /^\d{6}$/, patternMessage: "Enter a 6-digit PIN code" }),
          ] },
        ]}
      />
    </div>
  );
}

interface Settings { workingDays: string; schoolTiming: string; attendanceMode: string; defaultGrading: string; passPercent: number; sessionLocked: boolean; currency: string; receiptPrefix: string; lateFeeEnabled: boolean; lateFeePerDay: number; emailAlerts: boolean; smsAlerts: boolean; whatsappAlerts: boolean; absentAlert: boolean; studentPortal: boolean; parentPortal: boolean; onlinePayments: boolean }
const SETTINGS_SEED: Settings = { workingDays: "Monday - Friday", schoolTiming: "08:00 AM - 02:30 PM", attendanceMode: "Daily (class teacher)", defaultGrading: "CBSE Scholastic (9-point)", passPercent: 33, sessionLocked: false, currency: "INR (₹)", receiptPrefix: "RCT-26-", lateFeeEnabled: true, lateFeePerDay: 50, emailAlerts: true, smsAlerts: true, whatsappAlerts: false, absentAlert: true, studentPortal: true, parentPortal: true, onlinePayments: true };

function SettingsPage() {
  const [s, setS] = useStoredValue<Settings>("institution:settings", SETTINGS_SEED);
  return (
    <div className="space-y-5">
      <PageHeader title="Institution Settings" description="Operational preferences for attendance, grading, fees, notifications and portal access." />
      <SettingsForm<Rec>
        value={s as unknown as Rec}
        onSave={(v) => setS(v as unknown as Settings)}
        groups={[
          { title: "Academic", fields: [
            f("workingDays", "Working days", { type: "select", options: ["Monday - Friday", "Monday - Saturday", "Monday - Friday + alternate Saturdays"], required: true }),
            f("schoolTiming", "School timing", { required: true }),
            f("attendanceMode", "Attendance mode", { type: "select", options: ["Daily (class teacher)", "Period-wise (subject teacher)"] }),
            f("defaultGrading", "Default grading scheme", { type: "select", options: ["CBSE Scholastic (9-point)", "College CGPA (10-point)"] }),
            f("passPercent", "Pass percentage", { type: "number", min: 0, max: 100, required: true, help: "Minimum % per subject to pass." }),
            f("sessionLocked", "Lock previous sessions", { type: "switch", help: "Prevents edits to completed academic sessions." }),
          ] },
          { title: "Finance", fields: [
            f("currency", "Currency", { type: "select", options: ["INR (₹)"] }), f("receiptPrefix", "Receipt prefix", { required: true }),
            f("lateFeeEnabled", "Charge late fee", { type: "switch" }),
            f("lateFeePerDay", "Late fee per day (₹)", { type: "number", min: 0, max: 1000, hidden: (x) => !x.lateFeeEnabled }),
            f("onlinePayments", "Allow online payments (simulated)", { type: "switch", help: "No real payment gateway is connected in this POC." }),
          ] },
          { title: "Notifications", description: "Messages are simulated: nothing is actually sent.", fields: [
            f("emailAlerts", "Email notifications", { type: "switch" }), f("smsAlerts", "SMS notifications", { type: "switch" }),
            f("whatsappAlerts", "WhatsApp notifications", { type: "switch" }), f("absentAlert", "Alert parents when a student is absent", { type: "switch" }),
          ] },
          { title: "Portal access", fields: [
            f("studentPortal", "Student portal", { type: "switch" }), f("parentPortal", "Parent portal", { type: "switch" }),
          ] },
        ]}
      />
    </div>
  );
}

const impl: ModuleImpl = {
  profile: Profile,
  sessions: () => <Resource config={sessionsConfig} />,
  departments: () => <Resource config={departmentsConfig} />,
  classes: () => (
    <TabbedResources title="Classes & Sections" description="Grade levels and their sections with class teachers." tabs={[
      { value: "classes", label: "Classes", config: classesConfig as never }, { value: "sections", label: "Sections", config: sectionsConfig as never },
    ]} />
  ),
  subjects: () => <Resource config={subjectsConfig} />,
  classrooms: () => <Resource config={classroomsConfig} />,
  grading: () => <Resource config={gradingConfig} />,
  settings: SettingsPage,
};
export default impl;
export { Building2 };
