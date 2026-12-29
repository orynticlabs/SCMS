"use client";

import type { ResourceConfig } from "@/components/erp/types";
import { col } from "@/components/erp/resource-view";
import { PersonCell, Pill } from "@/components/erp/primitives";
import { C } from "@/data/collections";
import type { AcademicSession, Classroom, Department, GradeBand, SchoolClass, Section, Subject } from "@/data/institution";
import { CLASS_NAMES } from "@/data/institution";
import { classNameOpts, teacherOpts, departmentOpts } from "../shared";

export const sessionsConfig: ResourceConfig<AcademicSession> = {
  key: "academic-sessions", title: "Academic Sessions", singular: "Session",
  description: "Define academic years and terms. Only one session can be current.",
  source: C.sessions,
  searchFields: ["name", "status"],
  filters: [{ key: "status", label: "Status" }],
  statusKey: "status", statusOptions: ["Current", "Upcoming", "Completed"],
  initialSort: { key: "startDate", dir: "desc" },
  columns: [
    col.text("name", "Session", { cell: (r) => <span className="font-medium">{r.name}</span> }),
    col.date("startDate", "Starts"), col.date("endDate", "Ends"), col.num("terms", "Terms"), col.status("status"),
  ],
  fields: [
    { name: "name", label: "Session name", required: true, placeholder: "2027-28", pattern: /^\d{4}-\d{2}$/, patternMessage: "Use the format 2027-28" },
    { name: "terms", label: "Number of terms", type: "number", required: true, min: 1, max: 4, default: 2 },
    { name: "startDate", label: "Start date", type: "date", required: true },
    { name: "endDate", label: "End date", type: "date", required: true, validate: (v, f) => (String(v) <= String(f.startDate) ? "End date must be after start date" : undefined) },
    { name: "status", label: "Status", type: "select", options: ["Current", "Upcoming", "Completed"], required: true, default: "Upcoming" },
  ],
  afterCreate: (r) => r.status === "Current" && C.sessions.getAll().filter((s) => s.id !== r.id && s.status === "Current").forEach((s) => C.sessions.update(s.id, { status: "Completed" })),
  afterUpdate: (r) => r.status === "Current" && C.sessions.getAll().filter((s) => s.id !== r.id && s.status === "Current").forEach((s) => C.sessions.update(s.id, { status: "Completed" })),
};

export const departmentsConfig: ResourceConfig<Department> = {
  key: "departments", title: "Departments", singular: "Department",
  description: "Academic, college and administrative departments with their heads.",
  source: C.departments,
  searchFields: ["name", "code", "head"],
  filters: [{ key: "wing", label: "Wing" }],
  columns: [
    col.text("name", "Department", { cell: (r) => <PersonCell name={r.name} sub={r.code} size={28} /> }),
    col.text("wing", "Wing", { cell: (r) => <Pill tone={r.wing === "College" ? "info" : r.wing === "School" ? "success" : "neutral"}>{r.wing}</Pill> }),
    col.text("head", "Head of department"), col.num("staffCount", "Staff", { hideBelow: "md" }),
    col.text("description", "Description", { hideBelow: "lg", cell: (r) => <span className="line-clamp-1 max-w-[320px] text-muted-foreground">{r.description}</span> }),
  ],
  fields: [
    { name: "name", label: "Department name", required: true, maxLength: 60 },
    { name: "code", label: "Code", required: true, maxLength: 5, pattern: /^[A-Za-z]{2,5}$/, patternMessage: "2-5 letters" },
    { name: "wing", label: "Wing", type: "select", options: ["School", "College", "Administration"], required: true, default: "School" },
    { name: "head", label: "Head of department", required: true },
    { name: "staffCount", label: "Staff count", type: "number", min: 0, default: 0 },
    { name: "description", label: "Description", type: "textarea", maxLength: 240 },
  ],
  prepare: (v) => ({ code: String(v.code).toUpperCase() }),
};

export const classesConfig: ResourceConfig<SchoolClass> = {
  key: "classes", title: "Classes", singular: "Class",
  description: "Grade levels offered by the institution, Nursery to Class 12.",
  source: C.classes,
  searchFields: ["name", "level", "feeGroup"],
  filters: [{ key: "level", label: "Level" }],
  initialSort: { key: "id", dir: "asc" },
  columns: [
    col.text("name", "Class", { sortValue: (r) => CLASS_NAMES.indexOf(r.name as never), cell: (r) => <span className="font-medium">{r.name}</span> }),
    col.text("level", "Level"), col.text("board", "Board / framework", { hideBelow: "md" }), col.text("medium", "Medium", { hideBelow: "lg" }),
    col.num("sectionCount", "Sections"), col.text("feeGroup", "Fee group", { hideBelow: "md" }),
  ],
  fields: [
    { name: "name", label: "Class name", required: true, placeholder: "Class 8" },
    { name: "level", label: "Level", type: "select", options: ["Pre-Primary", "Primary", "Middle", "Secondary", "Senior Secondary"], required: true },
    { name: "board", label: "Board / framework", default: "CBSE" },
    { name: "medium", label: "Medium of instruction", default: "English" },
    { name: "sectionCount", label: "Number of sections", type: "number", min: 1, max: 10, default: 1 },
    { name: "feeGroup", label: "Fee group", type: "select", options: ["Foundation", "Primary", "Middle & Secondary", "Senior Secondary"] },
  ],
};

export const sectionsConfig: ResourceConfig<Section> = {
  key: "sections", title: "Sections", singular: "Section",
  description: "Sections with class teachers, rooms and capacity.",
  source: C.sections,
  searchFields: ["classKey", "classTeacher", "room"],
  filters: [{ key: "className", label: "Class", options: [...CLASS_NAMES] }],
  initialSort: { key: "classKey", dir: "asc" },
  columns: [
    col.text("classKey", "Section", { sortValue: (r) => CLASS_NAMES.indexOf(r.className as never) * 10 + r.name.charCodeAt(0), cell: (r) => <span className="font-medium">{r.classKey}</span> }),
    col.text("classTeacher", "Class teacher", { cell: (r) => <PersonCell name={r.classTeacher} size={26} /> }),
    col.text("room", "Room"), col.num("capacity", "Capacity"),
    col.text("students", "Strength", { cell: (r) => <Strength classKey={r.classKey} cap={r.capacity} /> }),
  ],
  fields: [
    { name: "className", label: "Class", type: "select", options: classNameOpts, required: true },
    { name: "name", label: "Section", required: true, maxLength: 2, placeholder: "A", pattern: /^[A-Za-z]{1,2}$/, patternMessage: "Use a letter, e.g. A" },
    { name: "classTeacher", label: "Class teacher", type: "select", options: teacherOpts, required: true },
    { name: "room", label: "Room", required: true, maxLength: 8 },
    { name: "capacity", label: "Capacity", type: "number", required: true, min: 1, max: 80, default: 30 },
  ],
  prepare: (v) => ({ classKey: `${v.className}-${String(v.name).toUpperCase()}`, name: String(v.name).toUpperCase() }),
};

function Strength({ classKey, cap }: { classKey: string; cap: number }) {
  const { rows } = C.students.useRows();
  const n = rows.filter((s) => s.classKey === classKey).length;
  return <span className="num">{n} / {cap}</span>;
}

export const subjectsConfig: ResourceConfig<Subject> = {
  key: "subjects", title: "Subjects", singular: "Subject",
  description: "Subject catalogue with periods per week and maximum marks.",
  source: C.subjects,
  searchFields: ["name", "code", "department"],
  filters: [{ key: "type", label: "Type" }, { key: "department", label: "Department" }],
  columns: [
    col.text("name", "Subject", { cell: (r) => <PersonCell name={r.name} sub={r.code} size={28} /> }),
    col.text("type", "Type", { cell: (r) => <Pill tone={r.type === "Core" ? "info" : r.type === "Language" ? "success" : r.type === "Elective" ? "warning" : "neutral"}>{r.type}</Pill> }),
    col.text("levels", "Applicable to", { hideBelow: "md" }), col.num("periodsPerWeek", "Periods / wk"), col.num("maxMarks", "Max marks", { hideBelow: "md" }), col.text("department", "Department", { hideBelow: "lg" }),
  ],
  fields: [
    { name: "name", label: "Subject name", required: true },
    { name: "code", label: "Code", required: true, maxLength: 4, pattern: /^[A-Za-z]{2,4}$/, patternMessage: "2-4 letters" },
    { name: "type", label: "Type", type: "select", options: ["Core", "Language", "Elective", "Co-curricular"], required: true, default: "Core" },
    { name: "levels", label: "Applicable classes", placeholder: "Class 6 - 10", required: true },
    { name: "periodsPerWeek", label: "Periods per week", type: "number", min: 1, max: 12, required: true, default: 4 },
    { name: "maxMarks", label: "Maximum marks", type: "number", min: 10, max: 200, required: true, default: 100 },
    { name: "department", label: "Department", type: "select", options: departmentOpts },
  ],
  prepare: (v) => ({ code: String(v.code).toUpperCase() }),
};

export const classroomsConfig: ResourceConfig<Classroom> = {
  key: "classrooms", title: "Classrooms & Labs", singular: "Room",
  description: "Rooms, laboratories and halls with capacity and availability.",
  source: C.classrooms,
  searchFields: ["name", "building", "type"],
  filters: [{ key: "type", label: "Type" }, { key: "building", label: "Building" }, { key: "status", label: "Status" }],
  statusKey: "status", statusOptions: ["Available", "In Use", "Maintenance"],
  columns: [
    col.text("name", "Room", { cell: (r) => <span className="font-medium">{r.name}</span> }),
    col.text("building", "Building", { hideBelow: "md" }), col.text("floor", "Floor", { hideBelow: "lg" }), col.text("type", "Type"), col.num("capacity", "Capacity"), col.status("status"),
  ],
  fields: [
    { name: "name", label: "Room name", required: true },
    { name: "building", label: "Building", required: true },
    { name: "floor", label: "Floor", type: "select", options: ["Ground", "First", "Second", "Third"], required: true, default: "Ground" },
    { name: "type", label: "Type", type: "select", options: ["Classroom", "Laboratory", "Library", "Auditorium", "Sports", "Smart Class", "Activity Room"], required: true, default: "Classroom" },
    { name: "capacity", label: "Capacity", type: "number", required: true, min: 1, max: 1000, default: 30 },
    { name: "status", label: "Status", type: "select", options: ["Available", "In Use", "Maintenance"], required: true, default: "Available" },
  ],
};

export const gradingConfig: ResourceConfig<GradeBand> = {
  key: "grading", title: "Grading Systems", singular: "Grade band",
  description: "Percentage bands, grade points and remarks used on report cards and results.",
  source: C.grading,
  searchFields: ["grade", "scheme", "remark"],
  filters: [{ key: "scheme", label: "Scheme" }],
  initialSort: { key: "minPct", dir: "desc" },
  columns: [
    col.text("scheme", "Scheme", { hideBelow: "md" }),
    col.text("grade", "Grade", { cell: (r) => <span className="grid h-6 w-9 place-items-center rounded-md bg-muted text-[12px] font-semibold">{r.grade}</span> }),
    col.num("minPct", "From %"), col.num("maxPct", "To %"), col.num("gradePoint", "Grade point"), col.text("remark", "Remark"),
  ],
  fields: [
    { name: "scheme", label: "Grading scheme", type: "select", options: ["CBSE Scholastic (9-point)", "College CGPA (10-point)"], required: true },
    { name: "grade", label: "Grade", required: true, maxLength: 3 },
    { name: "minPct", label: "Minimum %", type: "number", min: 0, max: 100, required: true },
    { name: "maxPct", label: "Maximum %", type: "number", min: 0, max: 100, required: true, validate: (v, f) => (Number(v) < Number(f.minPct) ? "Must be at least the minimum %" : undefined) },
    { name: "gradePoint", label: "Grade point", type: "number", min: 0, max: 10, required: true },
    { name: "remark", label: "Remark", required: true },
  ],
};
