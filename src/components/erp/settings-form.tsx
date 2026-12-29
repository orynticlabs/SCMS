"use client";

import * as React from "react";
import { toast } from "sonner";
import { Panel, PanelHeader, ToolButton } from "./primitives";
import { FieldRenderer, validateField } from "./fields";
import type { FieldDef } from "./types";

export interface FieldGroup<T> { title: string; description?: string; fields: FieldDef<T>[] }

/** A saved-in-localStorage settings form with validation, dirty tracking and reset. */
export function SettingsForm<T extends Record<string, unknown>>({
  groups, value, onSave, saveLabel = "Save changes", successMessage = "Settings saved", footerNote,
}: {
  groups: FieldGroup<T>[];
  value: T;
  onSave: (v: T) => void;
  saveLabel?: string;
  successMessage?: string;
  footerNote?: React.ReactNode;
}) {
  const [draft, setDraft] = React.useState<Record<string, unknown>>(value);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const base = React.useRef(value);
  React.useEffect(() => { if (JSON.stringify(base.current) !== JSON.stringify(value)) { base.current = value; setDraft(value); } }, [value]);
  const dirty = JSON.stringify(draft) !== JSON.stringify(value);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    for (const g of groups) for (const f of g.fields) {
      if (f.hidden?.(draft)) continue;
      const m = validateField(f, draft[f.name], draft);
      if (m) errs[f.name] = m;
    }
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast.error("Please fix the highlighted fields");
      document.getElementById(`f-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    const out: Record<string, unknown> = { ...draft };
    for (const g of groups) for (const f of g.fields) if (f.type === "number" || f.type === "currency") out[f.name] = Number(out[f.name] || 0);
    onSave(out as T);
    toast.success(successMessage);
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {groups.map((g) => (
        <Panel key={g.title}>
          <PanelHeader title={g.title} description={g.description} />
          <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
            {g.fields.filter((f) => !f.hidden?.(draft)).map((f) => (
              <FieldRenderer
                key={f.name}
                field={f}
                value={draft[f.name]}
                mode="edit"
                form={draft}
                error={errors[f.name]}
                onChange={(v) => {
                  setDraft((p) => { let n = { ...p, [f.name]: v }; const x = f.onChange?.(v, n); if (x) n = { ...n, ...x }; return n; });
                  if (errors[f.name]) setErrors((e) => ({ ...e, [f.name]: "" }));
                }}
              />
            ))}
          </div>
        </Panel>
      ))}
      <div className="sticky bottom-0 z-10 flex items-center justify-between gap-3 rounded-xl border border-border bg-surface/95 px-4 py-3 backdrop-blur">
        <div className="text-[12px] text-muted-foreground">{dirty ? "You have unsaved changes." : footerNote ?? "All changes saved."}</div>
        <div className="flex gap-2">
          <ToolButton disabled={!dirty} onClick={() => { setDraft(value); setErrors({}); }}>Discard</ToolButton>
          <ToolButton type="submit" variant="primary" disabled={!dirty}>{saveLabel}</ToolButton>
        </div>
      </div>
    </form>
  );
}
