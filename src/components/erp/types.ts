import type { ReactNode } from "react";
import type { DataSource } from "@/lib/store";
import type { Tone, StatItem } from "./primitives";

export type Opt = string | { value: string; label: string };

export type FieldType =
  | "text" | "number" | "email" | "tel" | "date" | "time" | "select" | "textarea" | "multiselect"
  | "color" | "url" | "currency" | "image" | "file" | "switch";

export interface FieldDef<T> {
  name: Extract<keyof T, string>;
  label: string;
  type?: FieldType;
  required?: boolean;
  options?: Opt[] | (() => Opt[]);
  placeholder?: string;
  help?: string;
  min?: number;
  max?: number;
  maxLength?: number;
  pattern?: RegExp;
  patternMessage?: string;
  full?: boolean;
  default?: unknown;
  readOnlyOnEdit?: boolean;
  hidden?: (form: Record<string, unknown>) => boolean;
  validate?: (value: unknown, form: Record<string, unknown>) => string | undefined;
  /** For multiselect fields stored as comma-separated strings */
  csv?: boolean;
  onChange?: (value: unknown, form: Record<string, unknown>) => Record<string, unknown> | void;
}

export interface ColumnDef<T> {
  key: string;
  header: string;
  cell?: (row: T) => ReactNode;
  sortValue?: (row: T) => string | number;
  csv?: (row: T) => string | number;
  className?: string;
  align?: "right" | "left";
  hideBelow?: "sm" | "md" | "lg";
}

export interface RowAction<T> {
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  onSelect: (row: T) => void;
  destructive?: boolean;
  hidden?: (row: T) => boolean;
}

export interface FilterDef<T> {
  key: Extract<keyof T, string>;
  label: string;
  options?: Opt[];
}

export interface ResourceConfig<T extends { id: string }> {
  key: string;
  title: string;
  singular: string;
  description?: string;
  source: DataSource<T>;
  columns: ColumnDef<T>[];
  fields: FieldDef<T>[];
  searchFields: (keyof T)[];
  filters?: FilterDef<T>[];
  statusKey?: Extract<keyof T, string>;
  tones?: Record<string, Tone>;
  statusOptions?: string[];
  tabs?: { label: string; where: (row: T) => boolean }[];
  stats?: (rows: T[]) => StatItem[];
  defaults?: () => Partial<T>;
  prepare?: (values: Record<string, unknown>, mode: "create" | "edit", existing: T | undefined, all: T[]) => Partial<T>;
  afterCreate?: (row: T) => void;
  afterUpdate?: (row: T, prev: T) => void;
  afterDelete?: (row: T) => void;
  rowActions?: (api: { update: (id: string, patch: Partial<T>) => void; remove: (id: string) => void }) => RowAction<T>[];
  onRowOpen?: (row: T) => void;
  detail?: (row: T) => ReactNode;
  detailTitle?: (row: T) => string;
  allowCreate?: boolean;
  allowEdit?: boolean;
  allowDelete?: boolean;
  allowExport?: boolean;
  pageSize?: number;
  initialSort?: { key: string; dir: "asc" | "desc" };
  createLabel?: string;
  emptyTitle?: string;
  emptyHint?: string;
  /** Hide page header when embedded in a tabbed page */
  embedded?: boolean;
  toolbarExtra?: ReactNode;
  headerActions?: ReactNode;
  rowKey?: (row: T) => string;
  formWidth?: "md" | "lg";
  mobileTitleKey?: string;
}
