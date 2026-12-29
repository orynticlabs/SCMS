import type { ModuleImpl } from "./types";

type Loader = () => Promise<{ default: ModuleImpl }>;

/** Each module's UI is code-split and loaded on first visit. */
export const MODULE_LOADERS: Record<string, Loader> = {
  institution: () => import("./institution"),
  frontstore: () => import("./frontstore"),
  admissions: () => import("./admissions"),
  students: () => import("./students"),
  parents: () => import("./parents"),
  staff: () => import("./staff"),
  academics: () => import("./academics"),
  attendance: () => import("./attendance"),
  exams: () => import("./exams"),
  fees: () => import("./fees"),
  hr: () => import("./hr"),
  library: () => import("./library"),
  transport: () => import("./transport"),
  hostel: () => import("./hostel"),
  inventory: () => import("./inventory"),
  communication: () => import("./communication"),
  records: () => import("./records"),
  reports: () => import("./reports"),
};
