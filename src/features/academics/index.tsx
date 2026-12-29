"use client";

import { C, type SubjectAllocation } from "@/data/collections";
import type { Assignment, Homework, LessonPlan, SyllabusUnit } from "@/data/academics";
import { CLASS_NAMES } from "@/data/institution";
import { TODAY } from "@/data/seed-utils";
import { PersonCell, Pill, ProgressBar } from "@/components/erp/primitives";
import { col } from "@/components/erp/resource-view";
import type { ResourceConfig } from "@/components/erp/types";
import { Resource, TabbedResources, classKeyOpts, classNameOpts, subjectOpts, teacherOpts } from "../shared";
import type { ModuleImpl } from "../types";
import { classesConfig, sectionsConfig, sessionsConfig, subjectsConfig } from "../institution/configs";
import { TimetableBoard } from "./timetable";

export const allocationConfig: ResourceConfig<SubjectAllocation> = {
  key: "subject-allocation", title: "Subject allocation", singular: "Allocation", source: C.subjectAllocations,
  description: "Which teacher teaches which subject in each class.",
  searchFields: ["className", "subject", "teacher"], filters: [{ key: "className", label: "Class", options: [...CLASS_NAMES] }, { key: "subject", label: "Subject" }, { key: "teacher", label: "Teacher" }],
  initialSort: { key: "className", dir: "asc" },
  columns: [
    col.text("className", "Class", { sortValue: (r) => CLASS_NAMES.indexOf(r.className as never), cell: (r) => <span className="font-medium">{r.className}</span> }),
    col.text("subject", "Subject"), col.text("teacher", "Teacher", { cell: (r) => <PersonCell name={r.teacher} size={26} /> }), col.num("periodsPerWeek", "Periods / wk"), col.text("sections", "Sections", { hideBelow: "md" }),
  ],
  fields: [
    { name: "className", label: "Class", type: "select", options: classNameOpts, required: true }, { name: "subject", label: "Subject", type: "select", options: subjectOpts, required: true },
    { name: "teacher", label: "Teacher", type: "select", options: teacherOpts, required: true }, { name: "periodsPerWeek", label: "Periods per week", type: "number", min: 1, max: 12, required: true },
    { name: "sections", label: "Sections", placeholder: "A, B", required: true },
  ],
};

const lessonConfig: ResourceConfig<LessonPlan> = {
  key: "lesson-plans", title: "Lesson Plans", singular: "Lesson plan", source: C.lessonPlans,
  description: "Weekly plans created by teachers, with objectives and progress.",
  searchFields: ["topic", "subject", "teacher", "classKey"], filters: [{ key: "classKey", label: "Class" }, { key: "subject", label: "Subject" }, { key: "status", label: "Status" }],
  statusKey: "status", statusOptions: ["Planned", "In Progress", "Completed"], initialSort: { key: "weekOf", dir: "desc" }, formWidth: "lg",
  columns: [
    col.text("topic", "Topic", { cell: (r) => <div><div className="font-medium">{r.topic}</div><div className="text-[11.5px] text-muted-foreground">{r.subject} · {r.classKey}</div></div> }),
    col.text("teacher", "Teacher", { hideBelow: "md" }), col.date("weekOf", "Week of", { hideBelow: "md" }), col.num("periods", "Periods", { hideBelow: "lg" }), col.status("status"),
  ],
  fields: [
    { name: "classKey", label: "Class & section", type: "select", options: classKeyOpts, required: true }, { name: "subject", label: "Subject", type: "select", options: subjectOpts, required: true },
    { name: "topic", label: "Topic", required: true, full: true }, { name: "teacher", label: "Teacher", type: "select", options: teacherOpts, required: true },
    { name: "weekOf", label: "Week of", type: "date", required: true }, { name: "periods", label: "Periods", type: "number", min: 1, max: 12, required: true },
    { name: "status", label: "Status", type: "select", options: ["Planned", "In Progress", "Completed"], required: true }, { name: "objectives", label: "Learning objectives", type: "textarea", required: true },
  ],
  defaults: () => ({ status: "Planned", periods: 4, weekOf: TODAY }),
};

const syllabusConfig: ResourceConfig<SyllabusUnit> = {
  key: "syllabus", title: "Syllabus", singular: "Syllabus unit", source: C.syllabus,
  description: "Unit-wise syllabus coverage by class and subject.",
  searchFields: ["className", "subject", "unit"], filters: [{ key: "className", label: "Class", options: [...CLASS_NAMES].slice(3) }, { key: "subject", label: "Subject" }, { key: "term", label: "Term" }],
  initialSort: { key: "className", dir: "asc" },
  columns: [
    col.text("unit", "Unit", { cell: (r) => <div><div className="font-medium">{r.unit}</div><div className="text-[11.5px] text-muted-foreground">{r.className} · {r.subject}</div></div> }),
    col.text("term", "Term", { hideBelow: "md" }), col.num("hours", "Hours", { hideBelow: "md" }),
    col.num("completion", "Coverage", { cell: (r) => <div className="flex w-32 items-center gap-2"><ProgressBar value={r.completion} tone={r.completion === 100 ? "success" : "brand"} /><span className="num w-9 text-right text-[12px]">{r.completion}%</span></div> }),
  ],
  fields: [
    { name: "className", label: "Class", type: "select", options: classNameOpts, required: true }, { name: "subject", label: "Subject", type: "select", options: subjectOpts, required: true },
    { name: "unit", label: "Unit title", required: true, full: true }, { name: "term", label: "Term", type: "select", options: ["Term 1", "Term 2"], required: true },
    { name: "hours", label: "Teaching hours", type: "number", min: 1, max: 80, required: true }, { name: "completion", label: "Coverage %", type: "number", min: 0, max: 100, required: true },
  ],
  defaults: () => ({ term: "Term 2", hours: 12, completion: 0 }),
};

const homeworkConfig: ResourceConfig<Homework> = {
  key: "homework", title: "Homework", singular: "Homework", source: C.homework,
  description: "Daily homework assigned to each class. Students and parents see this in their portals.",
  searchFields: ["title", "subject", "classKey", "assignedBy"], filters: [{ key: "classKey", label: "Class" }, { key: "subject", label: "Subject" }],
  tabs: [{ label: "Active", where: (r) => r.status === "Active" }, { label: "Closed", where: (r) => r.status === "Closed" }, { label: "All", where: () => true }],
  statusKey: "status", statusOptions: ["Active", "Closed"], initialSort: { key: "dueDate", dir: "desc" }, formWidth: "lg",
  columns: [
    col.text("title", "Homework", { cell: (r) => <div><div className="font-medium">{r.title}</div><div className="text-[11.5px] text-muted-foreground">{r.subject} · {r.classKey}</div></div> }),
    col.text("assignedBy", "Assigned by", { hideBelow: "md" }), col.date("assignedOn", "Assigned", { hideBelow: "lg" }), col.date("dueDate", "Due"), col.status("status"),
  ],
  fields: [
    { name: "classKey", label: "Class & section", type: "select", options: classKeyOpts, required: true }, { name: "subject", label: "Subject", type: "select", options: subjectOpts, required: true },
    { name: "title", label: "Title", required: true, full: true, maxLength: 120 }, { name: "description", label: "Instructions", type: "textarea", required: true },
    { name: "assignedBy", label: "Assigned by", type: "select", options: teacherOpts, required: true }, { name: "assignedOn", label: "Assigned on", type: "date", required: true },
    { name: "dueDate", label: "Due date", type: "date", required: true, validate: (v, f) => (String(v) < String(f.assignedOn) ? "Due date is before the assigned date" : undefined) }, { name: "status", label: "Status", type: "select", options: ["Active", "Closed"], required: true },
  ],
  defaults: () => ({ status: "Active", assignedOn: TODAY }),
};

const assignmentsConfig: ResourceConfig<Assignment> = {
  key: "assignments", title: "Assignments", singular: "Assignment", source: C.assignments,
  description: "Projects, lab records and presentations with submission tracking.",
  searchFields: ["title", "subject", "classKey", "assignedBy", "type"], filters: [{ key: "classKey", label: "Class" }, { key: "type", label: "Type" }, { key: "status", label: "Status" }],
  statusKey: "status", statusOptions: ["Open", "Closed", "Graded"], initialSort: { key: "dueDate", dir: "desc" }, formWidth: "lg",
  columns: [
    col.text("title", "Assignment", { cell: (r) => <div><div className="font-medium">{r.title}</div><div className="text-[11.5px] text-muted-foreground">{r.subject} · {r.classKey}</div></div> }),
    col.text("type", "Type", { hideBelow: "md", cell: (r) => <Pill dot={false}>{r.type}</Pill> }), col.num("maxMarks", "Marks", { hideBelow: "lg" }), col.date("dueDate", "Due"),
    col.num("submitted", "Submitted", { cell: (r) => <div className="flex w-28 items-center gap-2"><ProgressBar value={(r.submitted / Math.max(1, r.total)) * 100} tone="info" /><span className="num text-[12px]">{r.submitted}/{r.total}</span></div> }), col.status("status"),
  ],
  fields: [
    { name: "classKey", label: "Class & section", type: "select", options: classKeyOpts, required: true }, { name: "subject", label: "Subject", type: "select", options: subjectOpts, required: true },
    { name: "title", label: "Title", required: true, full: true }, { name: "type", label: "Type", type: "select", options: ["Project", "Lab Record", "Presentation", "Research", "Portfolio"], required: true },
    { name: "maxMarks", label: "Maximum marks", type: "number", min: 1, max: 100, required: true }, { name: "assignedOn", label: "Assigned on", type: "date", required: true }, { name: "dueDate", label: "Due date", type: "date", required: true },
    { name: "assignedBy", label: "Assigned by", type: "select", options: teacherOpts, required: true }, { name: "status", label: "Status", type: "select", options: ["Open", "Closed", "Graded"], required: true },
  ],
  defaults: () => ({ status: "Open", type: "Project", maxMarks: 20, assignedOn: TODAY, submitted: 0 }),
  prepare: (v) => ({ total: C.students.getAll().filter((s) => s.classKey === v.classKey).length }),
};

const impl: ModuleImpl = {
  sessions: () => <Resource config={sessionsConfig} />,
  classes: () => <TabbedResources title="Classes & Sections" description="Grade levels and sections with class teachers." tabs={[{ value: "classes", label: "Classes", config: classesConfig }, { value: "sections", label: "Sections", config: sectionsConfig }]} />,
  subjects: () => <Resource config={subjectsConfig} />,
  allocation: () => <TabbedResources title="Class & Subject Allocation" description="Class teachers per section and subject teachers per class." tabs={[{ value: "subjects", label: "Subject teachers", config: allocationConfig }, { value: "classes", label: "Class teachers", config: sectionsConfig }]} />,
  timetable: () => <TimetableBoard />,
  "lesson-plans": () => <Resource config={lessonConfig} />,
  syllabus: () => <Resource config={syllabusConfig} />,
  homework: () => <Resource config={homeworkConfig} />,
  assignments: () => <Resource config={assignmentsConfig} />,
};
export default impl;
export { lessonConfig, homeworkConfig, assignmentsConfig };
