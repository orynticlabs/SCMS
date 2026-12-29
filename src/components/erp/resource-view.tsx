"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Download, Eye, MoreHorizontal, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { cn, downloadCsv, formatDate } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState, NoResults, PageHeader, Panel, Segmented, StatStrip, StatusBadge, TableSkeleton, ToolButton } from "./primitives";
import { FieldRenderer, normOpts, validateField } from "./fields";
import type { ColumnDef, FieldDef, ResourceConfig } from "./types";

type Row = { id: string };

function useSimulatedLoading(ms = 320) {
  const [loading, setLoading] = React.useState(true);
  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), ms);
    return () => clearTimeout(t);
  }, [ms]);
  return loading;
}

function cellText<T extends Row>(row: T, col: ColumnDef<T>): string {
  if (col.csv) return String(col.csv(row));
  if (col.sortValue) return String(col.sortValue(row));
  return String((row as Record<string, unknown>)[col.key] ?? "");
}

const HIDE: Record<string, string> = { sm: "hidden sm:table-cell", md: "hidden md:table-cell", lg: "hidden lg:table-cell" };

export function ResourceView<T extends Row>({ config: cfg }: { config: ResourceConfig<T> }) {
  const { rows, hydrated } = cfg.source.useRows();
  const loading = useSimulatedLoading();
  const allowCreate = cfg.allowCreate !== false;
  const allowEdit = cfg.allowEdit !== false;
  const allowDelete = cfg.allowDelete !== false;
  const allowExport = cfg.allowExport !== false;

  const [q, setQ] = React.useState("");
  const [filters, setFilters] = React.useState<Record<string, string>>({});
  const [tab, setTab] = React.useState(0);
  const [sort, setSort] = React.useState<{ key: string; dir: "asc" | "desc" } | null>(cfg.initialSort ?? null);
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(cfg.pageSize ?? 10);
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [form, setForm] = React.useState<{ mode: "create" | "edit"; row?: T } | null>(null);
  const [viewing, setViewing] = React.useState<T | null>(null);
  const [deleting, setDeleting] = React.useState<T[] | null>(null);

  const api = React.useMemo(
    () => ({
      update: (id: string, patch: Partial<T>) => {
        cfg.source.update(id, patch);
        toast.success(`${cfg.singular} updated`);
      },
      remove: (id: string) => {
        const row = cfg.source.getAll().find((r) => r.id === id);
        if (row) setDeleting([row]);
      },
    }),
    [cfg.source, cfg.singular],
  );
  const customActions = cfg.rowActions?.(api) ?? [];

  // Reset page when inputs change
  React.useEffect(() => setPage(1), [q, filters, tab, pageSize, sort]);

  const filterDefs = React.useMemo(
    () =>
      (cfg.filters ?? []).map((f) => ({
        ...f,
        opts: f.options ? normOpts(f.options) : [...new Set(rows.map((r) => String((r as Record<string, unknown>)[f.key] ?? "")).filter(Boolean))].sort().map((v) => ({ value: v, label: v })),
      })),
    [cfg.filters, rows],
  );

  const tabbed = cfg.tabs && cfg.tabs[tab] ? rows.filter(cfg.tabs[tab].where) : rows;
  const filtered = React.useMemo(() => {
    const needle = q.trim().toLowerCase();
    return tabbed.filter((r) => {
      for (const [k, v] of Object.entries(filters)) if (v && String((r as Record<string, unknown>)[k]) !== v) return false;
      if (!needle) return true;
      return cfg.searchFields.some((f) => String((r as Record<string, unknown>)[f as string] ?? "").toLowerCase().includes(needle));
    });
  }, [tabbed, q, filters, cfg.searchFields]);

  const sorted = React.useMemo(() => {
    if (!sort) return filtered;
    const col = cfg.columns.find((c) => c.key === sort.key);
    if (!col) return filtered;
    const val = (r: T) => (col.sortValue ? col.sortValue(r) : ((r as Record<string, unknown>)[col.key] as string | number) ?? "");
    return [...filtered].sort((a, b) => {
      const x = val(a), y = val(b);
      const cmp = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "en", { numeric: true });
      return sort.dir === "asc" ? cmp : -cmp;
    });
  }, [filtered, sort, cfg.columns]);

  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const cur = Math.min(page, pages);
  const pageRows = sorted.slice((cur - 1) * pageSize, cur * pageSize);
  const hasFilters = !!q || Object.values(filters).some(Boolean);
  const clear = () => { setQ(""); setFilters({}); };

  const toggleSort = (key: string) =>
    setSort((s) => (s?.key !== key ? { key, dir: "asc" } : s.dir === "asc" ? { key, dir: "desc" } : null));

  const allOnPage = pageRows.length > 0 && pageRows.every((r) => selected.has(r.id));
  const open = (row: T) => {
    if (cfg.onRowOpen) cfg.onRowOpen(row);
    else if (cfg.detail) setViewing(row);
    else if (allowEdit) setForm({ mode: "edit", row });
  };

  const confirmDelete = () => {
    if (!deleting) return;
    const removed = deleting;
    cfg.source.removeMany(removed.map((r) => r.id));
    removed.forEach((r) => cfg.afterDelete?.(r));
    setSelected(new Set());
    setDeleting(null);
    toast.success(removed.length === 1 ? `${cfg.singular} deleted` : `${removed.length} ${cfg.title.toLowerCase()} deleted`, {
      action: { label: "Undo", onClick: () => removed.slice().reverse().forEach((r) => cfg.source.create(r as never)) },
    });
  };

  const exportCsv = () => {
    const data = sorted.map((r) => Object.fromEntries(cfg.columns.map((c) => [c.header, cellText(r, c)])));
    if (!data.length) return toast.info("Nothing to export");
    downloadCsv(`${cfg.key}-${new Date().toISOString().slice(0, 10)}.csv`, data);
    toast.success(`Exported ${data.length} rows to CSV`);
  };

  const createBtn = allowCreate && (
    <ToolButton variant="primary" icon={Plus} onClick={() => setForm({ mode: "create" })}>
      {cfg.createLabel ?? `Add ${cfg.singular.toLowerCase()}`}
    </ToolButton>
  );

  const statusOpts = cfg.statusKey ? (cfg.statusOptions ?? [...new Set(rows.map((r) => String((r as Record<string, unknown>)[cfg.statusKey!])))]) : [];

  const colCount = cfg.columns.length + 2;

  return (
    <div className="space-y-5">
      {!cfg.embedded && (
        <PageHeader
          eyebrow={undefined}
          title={cfg.title}
          description={cfg.description}
          extra={cfg.headerActions}
          actions={undefined}
        />
      )}
      {cfg.stats && hydrated && <StatStrip items={cfg.stats(rows)} />}

      <Panel className="overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2 border-b border-border p-3">
          {cfg.tabs && (
            <Segmented
              value={String(tab)}
              onChange={(v) => setTab(Number(v))}
              options={cfg.tabs.map((t, i) => ({ value: String(i), label: t.label, count: rows.filter(t.where).length }))}
            />
          )}
          <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${cfg.title.toLowerCase()}…`} aria-label={`Search ${cfg.title}`} className="h-9 pl-8 text-[13px]" />
          </div>
          {filterDefs.map((f) => (
            <Select key={f.key} value={filters[f.key] || "__all"} onValueChange={(v) => setFilters((p) => ({ ...p, [f.key]: v === "__all" ? "" : v }))}>
              <SelectTrigger aria-label={`Filter by ${f.label}`} className="h-9 w-auto min-w-[120px] gap-2 text-[12.5px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                <SelectItem value="__all" className="text-[13px]">All {f.label.toLowerCase()}</SelectItem>
                {f.opts.map((o) => <SelectItem key={o.value} value={o.value} className="text-[13px]">{o.label}</SelectItem>)}
              </SelectContent>
            </Select>
          ))}
          {hasFilters && (
            <button type="button" onClick={clear} className="inline-flex h-9 items-center gap-1 rounded-md px-2 text-[12px] text-muted-foreground hover:text-foreground">
              <X className="h-3.5 w-3.5" /> Clear
            </button>
          )}
          <div className="ml-auto flex items-center gap-2">
            {cfg.toolbarExtra}
            {allowExport && <ToolButton icon={Download} onClick={exportCsv}>Export</ToolButton>}
            {createBtn}
          </div>
        </div>

        {/* Bulk bar */}
        {selected.size > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-b border-border bg-accent px-4 py-2 text-[12.5px]">
            <span className="font-medium">{selected.size} selected</span>
            {cfg.statusKey && statusOpts.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild><button type="button" className="h-7 rounded-md border border-border bg-surface px-2.5 text-[12px] font-medium">Set status…</button></DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  {statusOpts.map((s) => (
                    <DropdownMenuItem key={s} onClick={() => { selected.forEach((id) => cfg.source.update(id, { [cfg.statusKey!]: s } as Partial<T>)); toast.success(`${selected.size} records set to ${s}`); setSelected(new Set()); }}>{s}</DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            {allowDelete && (
              <button type="button" onClick={() => setDeleting(rows.filter((r) => selected.has(r.id)))} className="h-7 rounded-md border border-destructive/30 bg-surface px-2.5 text-[12px] font-medium text-destructive">Delete</button>
            )}
            <button type="button" onClick={() => setSelected(new Set())} className="ml-auto text-[12px] text-muted-foreground hover:text-foreground">Clear selection</button>
          </div>
        )}

        {/* Table */}
        {loading || !hydrated ? (
          <TableSkeleton cols={Math.min(cfg.columns.length, 6)} />
        ) : sorted.length === 0 ? (
          rows.length === 0 || (!hasFilters && tabbed.length === 0) ? (
            <EmptyState title={cfg.emptyTitle ?? `No ${cfg.title.toLowerCase()} yet`} hint={cfg.emptyHint ?? `Add your first ${cfg.singular.toLowerCase()} to get started.`} action={createBtn || undefined} />
          ) : (
            <NoResults onClear={clear} />
          )
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-border bg-surface-muted/60 text-left text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                  <th className="w-10 px-4 py-2.5">
                    <Checkbox aria-label="Select all on page" checked={allOnPage} onCheckedChange={(v) => setSelected((s) => { const n = new Set(s); pageRows.forEach((r) => (v ? n.add(r.id) : n.delete(r.id))); return n; })} />
                  </th>
                  {cfg.columns.map((c) => {
                    const active = sort?.key === c.key;
                    const sortable = c.sortValue || !c.cell || true;
                    return (
                      <th key={c.key} aria-sort={active ? (sort!.dir === "asc" ? "ascending" : "descending") : "none"} className={cn("whitespace-nowrap px-4 py-2.5 font-medium", c.hideBelow && HIDE[c.hideBelow], c.align === "right" && "text-right")}>
                        {sortable ? (
                          <button type="button" onClick={() => toggleSort(c.key)} className={cn("inline-flex items-center gap-1 uppercase tracking-wide hover:text-foreground", active && "text-foreground")}>
                            {c.header}
                            {active ? (sort!.dir === "asc" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />) : <ArrowUpDown className="h-3 w-3 opacity-40" />}
                          </button>
                        ) : c.header}
                      </th>
                    );
                  })}
                  <th className="w-12 px-3 py-2.5"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((r) => (
                  <tr
                    key={cfg.rowKey ? cfg.rowKey(r) : r.id}
                    onClick={(e) => { if ((e.target as HTMLElement).closest("[data-no-row], a, button, [role=checkbox]")) return; open(r); }}
                    className={cn("group border-b border-border last:border-0 transition-colors hover:bg-surface-muted/50", (cfg.onRowOpen || cfg.detail || allowEdit) && "cursor-pointer", selected.has(r.id) && "bg-accent/60")}
                  >
                    <td className="px-4 py-2.5" data-no-row>
                      <Checkbox aria-label="Select row" checked={selected.has(r.id)} onCheckedChange={(v) => setSelected((s) => { const n = new Set(s); if (v) n.add(r.id); else n.delete(r.id); return n; })} />
                    </td>
                    {cfg.columns.map((c) => (
                      <td key={c.key} className={cn("px-4 py-2.5 align-middle", c.hideBelow && HIDE[c.hideBelow], c.align === "right" && "text-right num", c.className)}>
                        {c.cell ? c.cell(r) : String((r as Record<string, unknown>)[c.key] ?? "—")}
                      </td>
                    ))}
                    <td className="px-3 py-2.5 text-right" data-no-row>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button type="button" aria-label="Row actions" className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"><MoreHorizontal className="h-4 w-4" /></button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          {cfg.detail && <DropdownMenuItem onClick={() => setViewing(r)}><Eye className="h-4 w-4" /> View details</DropdownMenuItem>}
                          {allowEdit && <DropdownMenuItem onClick={() => setForm({ mode: "edit", row: r })}><Pencil className="h-4 w-4" /> Edit</DropdownMenuItem>}
                          {customActions.filter((a) => !a.hidden?.(r)).map((a) => {
                            const Icon = a.icon;
                            return (
                              <DropdownMenuItem key={a.label} className={a.destructive ? "text-destructive focus:text-destructive" : undefined} onClick={() => a.onSelect(r)}>
                                {Icon && <Icon className="h-4 w-4" />} {a.label}
                              </DropdownMenuItem>
                            );
                          })}
                          {cfg.statusKey && statusOpts.length > 0 && allowEdit && (
                            <DropdownMenuSub>
                              <DropdownMenuSubTrigger>Change status</DropdownMenuSubTrigger>
                              <DropdownMenuSubContent>
                                {statusOpts.map((s) => (
                                  <DropdownMenuItem key={s} disabled={(r as Record<string, unknown>)[cfg.statusKey!] === s} onClick={() => { const prev = r; cfg.source.update(r.id, { [cfg.statusKey!]: s } as Partial<T>); cfg.afterUpdate?.({ ...r, [cfg.statusKey!]: s } as T, prev); toast.success(`${cfg.singular} marked ${s}`); }}>{s}</DropdownMenuItem>
                                ))}
                              </DropdownMenuSubContent>
                            </DropdownMenuSub>
                          )}
                          {allowDelete && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setDeleting([r])}><Trash2 className="h-4 w-4" /> Delete</DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && hydrated && sorted.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-2.5 text-[12px] text-muted-foreground">
            <div className="num">
              Showing {(cur - 1) * pageSize + 1}–{Math.min(cur * pageSize, sorted.length)} of {sorted.length}
              {sorted.length !== rows.length && ` (filtered from ${rows.length})`}
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-1.5 sm:flex">
                Rows
                <Select value={String(pageSize)} onValueChange={(v) => setPageSize(Number(v))}>
                  <SelectTrigger aria-label="Rows per page" className="h-7 w-[64px] text-[12px]"><SelectValue /></SelectTrigger>
                  <SelectContent>{[10, 25, 50, 100].map((n) => <SelectItem key={n} value={String(n)}>{n}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-1">
                <button type="button" aria-label="Previous page" disabled={cur <= 1} onClick={() => setPage(cur - 1)} className="grid h-7 w-7 place-items-center rounded-md border border-border bg-surface hover:border-border-strong disabled:opacity-40"><ChevronLeft className="h-3.5 w-3.5" /></button>
                <span className="num px-1.5">Page {cur} / {pages}</span>
                <button type="button" aria-label="Next page" disabled={cur >= pages} onClick={() => setPage(cur + 1)} className="grid h-7 w-7 place-items-center rounded-md border border-border bg-surface hover:border-border-strong disabled:opacity-40"><ChevronRight className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          </div>
        )}
      </Panel>

      {/* Create / edit drawer */}
      {form && (
        <FormSheet
          cfg={cfg}
          mode={form.mode}
          row={form.row}
          rows={rows}
          onClose={() => setForm(null)}
        />
      )}

      {/* Detail drawer */}
      <Sheet open={!!viewing} onOpenChange={(o) => !o && setViewing(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
          {viewing && (
            <>
              <SheetHeader className="pr-6">
                <SheetTitle>{cfg.detailTitle?.(viewing) ?? cfg.singular}</SheetTitle>
                <SheetDescription>{cfg.singular} details</SheetDescription>
              </SheetHeader>
              <div className="mt-4">{cfg.detail!(viewing)}</div>
              <SheetFooter className="mt-6 flex-row gap-2 sm:justify-start">
                {allowEdit && <ToolButton icon={Pencil} onClick={() => { const r = viewing; setViewing(null); setForm({ mode: "edit", row: r }); }}>Edit</ToolButton>}
                {allowDelete && <ToolButton icon={Trash2} onClick={() => { const r = viewing; setViewing(null); setDeleting([r]); }}>Delete</ToolButton>}
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>

      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleting && deleting.length > 1 ? `${deleting.length} ${cfg.title.toLowerCase()}` : cfg.singular.toLowerCase()}?</AlertDialogTitle>
            <AlertDialogDescription>This removes the record from this demo workspace. You can undo right after deleting.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function initialValues<T extends Row>(cfg: ResourceConfig<T>, mode: "create" | "edit", row?: T) {
  const out: Record<string, unknown> = {};
  const defs = cfg.defaults?.() ?? {};
  for (const f of cfg.fields as FieldDef<T>[]) {
    if (mode === "edit" && row) out[f.name] = (row as Record<string, unknown>)[f.name] ?? "";
    else out[f.name] = (defs as Record<string, unknown>)[f.name] ?? f.default ?? (f.type === "multiselect" && !f.csv ? [] : f.type === "select" && !f.required ? "" : "");
  }
  return out;
}

function FormSheet<T extends Row>({ cfg, mode, row, rows, onClose }: { cfg: ResourceConfig<T>; mode: "create" | "edit"; row?: T; rows: T[]; onClose: () => void }) {
  const [values, setValues] = React.useState<Record<string, unknown>>(() => initialValues(cfg, mode, row));
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [saving, setSaving] = React.useState(false);

  const setVal = (f: FieldDef<T>, v: unknown) => {
    setValues((p) => {
      let next = { ...p, [f.name]: v };
      const extra = f.onChange?.(v, next);
      if (extra) next = { ...next, ...extra };
      return next;
    });
    if (errors[f.name]) setErrors((e) => ({ ...e, [f.name]: "" }));
  };

  const visible = (cfg.fields as FieldDef<T>[]).filter((f) => !f.hidden?.(values));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    for (const f of visible) {
      const m = validateField(f, values[f.name], values);
      if (m) errs[f.name] = m;
    }
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast.error("Please fix the highlighted fields");
      const first = Object.keys(errs)[0];
      requestAnimationFrame(() => document.getElementById(`f-${first}`)?.focus());
      return;
    }
    setSaving(true);
    const coerced: Record<string, unknown> = {};
    for (const f of visible) {
      const v = values[f.name];
      coerced[f.name] = f.type === "number" || f.type === "currency" ? (v === "" ? 0 : Number(v)) : typeof v === "string" ? v.trim() : v;
    }
    const extra = cfg.prepare?.(coerced, mode, row, rows) ?? {};
    const payload = { ...coerced, ...extra } as Partial<T>;
    setTimeout(() => {
      if (mode === "create") {
        const created = cfg.source.create(payload as never);
        cfg.afterCreate?.(created);
        toast.success(`${cfg.singular} created`);
      } else if (row) {
        cfg.source.update(row.id, payload);
        cfg.afterUpdate?.({ ...row, ...payload } as T, row);
        toast.success(`${cfg.singular} updated`);
      }
      setSaving(false);
      onClose();
    }, 180);
  };

  return (
    <Sheet open onOpenChange={(o) => !o && onClose()}>
      <SheetContent className={cn("flex w-full flex-col gap-0 p-0", cfg.formWidth === "lg" ? "sm:max-w-2xl" : "sm:max-w-lg")}>
        <form onSubmit={submit} noValidate className="flex h-full min-h-0 flex-col">
          <SheetHeader className="border-b border-border px-6 py-4 text-left">
            <SheetTitle className="text-[16px]">{mode === "create" ? `New ${cfg.singular.toLowerCase()}` : `Edit ${cfg.singular.toLowerCase()}`}</SheetTitle>
            <SheetDescription className="text-[12.5px]">{mode === "create" ? `Fill in the details below. Fields marked * are required.` : `Update the details and save your changes.`}</SheetDescription>
          </SheetHeader>
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {visible.map((f) => (
                <FieldRenderer key={f.name} field={f} value={values[f.name]} onChange={(v) => setVal(f, v)} error={errors[f.name]} form={values} mode={mode} />
              ))}
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-border bg-surface px-6 py-3">
            <ToolButton onClick={onClose}>Cancel</ToolButton>
            <ToolButton type="submit" variant="primary" disabled={saving}>{saving ? "Saving…" : mode === "create" ? `Create ${cfg.singular.toLowerCase()}` : "Save changes"}</ToolButton>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}

/** Column helpers */
export const col = {
  text: <T,>(key: string, header: string, extra: Partial<ColumnDef<T>> = {}): ColumnDef<T> => ({ key, header, ...extra }),
  status: <T,>(key: string, header = "Status", tones?: Record<string, import("./primitives").Tone>): ColumnDef<T> => ({
    key, header, cell: (r) => <StatusBadge value={String((r as Record<string, unknown>)[key])} tones={tones} />,
  }),
  money: <T,>(key: string, header: string, extra: Partial<ColumnDef<T>> = {}): ColumnDef<T> => ({
    key, header, align: "right", cell: (r) => <span className="num">₹{Number((r as Record<string, unknown>)[key] ?? 0).toLocaleString("en-IN")}</span>,
    sortValue: (r) => Number((r as Record<string, unknown>)[key] ?? 0), csv: (r) => Number((r as Record<string, unknown>)[key] ?? 0), ...extra,
  }),
  date: <T,>(key: string, header: string, extra: Partial<ColumnDef<T>> = {}): ColumnDef<T> => ({
    key, header, cell: (r) => {
      const v = (r as Record<string, unknown>)[key] as string;
      if (!v) return <span className="text-muted-foreground">—</span>;
      const d = new Date(v.length <= 10 ? `${v}T12:00:00` : v);
      return <span className="num whitespace-nowrap">{Number.isNaN(d.getTime()) ? v : formatDate(v)}</span>;
    }, ...extra,
  }),
  num: <T,>(key: string, header: string, extra: Partial<ColumnDef<T>> = {}): ColumnDef<T> => ({
    key, header, align: "right", cell: (r) => <span className="num">{String((r as Record<string, unknown>)[key] ?? "")}</span>,
    sortValue: (r) => Number((r as Record<string, unknown>)[key] ?? 0), ...extra,
  }),
};
