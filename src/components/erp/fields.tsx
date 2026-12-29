"use client";

import * as React from "react";
import { Check, ChevronDown, ImagePlus, Paperclip, UploadCloud, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { FieldDef, Opt } from "./types";

export function normOpts(opts: Opt[] | (() => Opt[]) | undefined): { value: string; label: string }[] {
  const list = typeof opts === "function" ? opts() : (opts ?? []);
  return list.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
}

export function Field({ id, label, required, help, error, children, className }: { id: string; label: string; required?: boolean; help?: string; error?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id} className="text-[12px] font-medium">
        {label}
        {required && <span className="ml-0.5 text-destructive" aria-hidden>*</span>}
      </Label>
      {children}
      {error ? (
        <p id={`${id}-err`} role="alert" className="text-[11.5px] text-destructive">{error}</p>
      ) : (
        help && <p id={`${id}-help`} className="text-[11.5px] text-muted-foreground">{help}</p>
      )}
    </div>
  );
}

export function SelectField({ id, value, onChange, options, placeholder, invalid, disabled }: { id: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; placeholder?: string; invalid?: boolean; disabled?: boolean }) {
  return (
    <Select value={value || undefined} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger id={id} aria-invalid={invalid} className={cn("h-9 w-full text-[13px]", invalid && "border-destructive")}>
        <SelectValue placeholder={placeholder ?? "Select…"} />
      </SelectTrigger>
      <SelectContent className="max-h-72">
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value} className="text-[13px]">{o.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function MultiSelect({ id, value, onChange, options, placeholder }: { id: string; value: string[]; onChange: (v: string[]) => void; options: { value: string; label: string }[]; placeholder?: string }) {
  const [q, setQ] = React.useState("");
  const shown = options.filter((o) => o.label.toLowerCase().includes(q.toLowerCase()));
  const toggle = (v: string) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button id={id} type="button" className="flex min-h-9 w-full items-center justify-between gap-2 rounded-md border border-input bg-transparent px-3 py-1.5 text-left text-[13px] shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
          <span className="flex flex-wrap gap-1">
            {value.length === 0 && <span className="text-muted-foreground">{placeholder ?? "Select…"}</span>}
            {value.map((v) => (
              <span key={v} className="inline-flex items-center gap-1 rounded bg-muted px-1.5 py-0.5 text-[11.5px]">
                {options.find((o) => o.value === v)?.label ?? v}
              </span>
            ))}
          </span>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] min-w-64 p-2">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="mb-2 h-8 text-[12.5px]" aria-label="Search options" />
        <div className="max-h-56 space-y-0.5 overflow-y-auto">
          {shown.length === 0 && <div className="px-2 py-3 text-center text-[12px] text-muted-foreground">No options</div>}
          {shown.map((o) => (
            <label key={o.value} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-[13px] hover:bg-muted">
              <Checkbox checked={value.includes(o.value)} onCheckedChange={() => toggle(o.value)} />
              <span className="truncate">{o.label}</span>
              {value.includes(o.value) && <Check className="ml-auto h-3.5 w-3.5 text-muted-foreground" />}
            </label>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

const MAX_BYTES = 600 * 1024;

/** Mock upload: reads small images as data URLs so they persist locally; nothing leaves the browser. */
export function ImageField({ id, value, onChange, accept = "image/*" }: { id: string; value: string; onChange: (v: string) => void; accept?: string }) {
  const ref = React.useRef<HTMLInputElement>(null);
  const onFile = (f?: File | null) => {
    if (!f) return;
    if (f.size > MAX_BYTES) {
      toast.warning("File too large for demo storage", { description: "Use an image under 600 KB, or paste an image URL instead." });
      return;
    }
    const r = new FileReader();
    r.onload = () => {
      onChange(String(r.result));
      toast.success("Image attached", { description: `${f.name} (${Math.round(f.size / 1024)} KB), stored locally in this browser.` });
    };
    r.readAsDataURL(f);
  };
  const isData = value.startsWith("data:");
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input id={id} value={isData ? "(uploaded image)" : value} readOnly={isData} onChange={(e) => onChange(e.target.value)} placeholder="Paste image URL or upload" className="h-9 text-[13px]" />
        <button type="button" onClick={() => ref.current?.click()} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-border bg-surface px-3 text-[12.5px] font-medium hover:border-border-strong">
          <ImagePlus className="h-3.5 w-3.5" /> Upload
        </button>
        {value && (
          <button type="button" onClick={() => onChange("")} aria-label="Remove image" className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-border hover:bg-muted">
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        <input ref={ref} type="file" accept={accept} hidden onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      {value && /^(data:image|https?:)/.test(value) && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="Preview" className="h-24 w-full rounded-md border border-border object-cover" />
      )}
    </div>
  );
}

export function FileDrop({ id, value, onChange, label = "Drop a file here, or click to browse", accept }: { id: string; value: string; onChange: (v: string) => void; label?: string; accept?: string }) {
  const ref = React.useRef<HTMLInputElement>(null);
  const [drag, setDrag] = React.useState(false);
  const take = (f?: File | null) => {
    if (!f) return;
    onChange(`${f.name} (${f.size > 1048576 ? (f.size / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(f.size / 1024)) + " KB"})`);
    toast.success("File attached (mock upload)", { description: f.name });
  };
  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        id={id}
        onClick={() => ref.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), ref.current?.click())}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); take(e.dataTransfer.files?.[0]); }}
        className={cn("flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border-strong bg-surface-muted/50 px-4 py-5 text-center text-[12.5px] text-muted-foreground transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring", drag && "border-[#ff5500] bg-accent")}
      >
        <UploadCloud className="h-5 w-5" />
        <span>{label}</span>
        <span className="text-[11px]">PDF, JPG, PNG, DOCX up to 5 MB · mock upload, nothing is sent</span>
      </div>
      {value && (
        <div className="mt-2 flex items-center gap-2 rounded-md border border-border bg-surface px-2.5 py-1.5 text-[12.5px]">
          <Paperclip className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="truncate">{value}</span>
          <button type="button" onClick={() => onChange("")} aria-label="Remove file" className="ml-auto text-muted-foreground hover:text-foreground"><X className="h-3.5 w-3.5" /></button>
        </div>
      )}
      <input ref={ref} type="file" hidden accept={accept} onChange={(e) => { take(e.target.files?.[0]); e.target.value = ""; }} />
    </div>
  );
}

const PHONE_RE = /^\+?[\d][\d\s-]{6,17}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateField<T>(f: FieldDef<T>, value: unknown, form: Record<string, unknown>): string | undefined {
  const v = value;
  const empty = v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);
  if (f.required && empty) return `${f.label} is required`;
  if (empty) return undefined;
  const s = String(v);
  if (f.type === "email" && !EMAIL_RE.test(s)) return "Enter a valid email address";
  if (f.type === "tel" && !PHONE_RE.test(s)) return "Enter a valid phone number";
  if (f.type === "url" && !/^(https?:\/\/|\/)\S+$/i.test(s)) return "Enter a valid URL (https://… or /path)";
  if (f.type === "color" && !/^#[0-9a-f]{6}$/i.test(s)) return "Use a hex colour like #1f5a3d";
  if (f.type === "number" || f.type === "currency") {
    const n = Number(v);
    if (Number.isNaN(n)) return "Enter a valid number";
    if (f.min !== undefined && n < f.min) return `Must be at least ${f.min}`;
    if (f.max !== undefined && n > f.max) return `Must be at most ${f.max}`;
  }
  if (f.maxLength && s.length > f.maxLength) return `Keep it under ${f.maxLength} characters`;
  if (f.pattern && !f.pattern.test(s)) return f.patternMessage ?? "Invalid format";
  return f.validate?.(v, form);
}

export function FieldRenderer<T>({ field, value, onChange, error, form, mode }: { field: FieldDef<T>; value: unknown; onChange: (v: unknown) => void; error?: string; form: Record<string, unknown>; mode: "create" | "edit" }) {
  const id = `f-${field.name}`;
  const t = field.type ?? "text";
  const invalid = !!error;
  const describedBy = error ? `${id}-err` : field.help ? `${id}-help` : undefined;
  const disabled = mode === "edit" && field.readOnlyOnEdit;
  let control: React.ReactNode;
  if (t === "select") {
    control = <SelectField id={id} value={String(value ?? "")} onChange={onChange} options={normOpts(field.options)} placeholder={field.placeholder} invalid={invalid} disabled={disabled} />;
  } else if (t === "multiselect") {
    const arr = field.csv ? String(value ?? "").split(",").map((x) => x.trim()).filter(Boolean) : ((value as string[]) ?? []);
    control = <MultiSelect id={id} value={arr} onChange={(a) => onChange(field.csv ? a.join(", ") : a)} options={normOpts(field.options)} placeholder={field.placeholder} />;
  } else if (t === "textarea") {
    control = <Textarea id={id} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder} rows={4} aria-invalid={invalid} aria-describedby={describedBy} maxLength={field.maxLength} className="text-[13px]" />;
  } else if (t === "switch") {
    control = (
      <div className="flex h-9 items-center gap-2.5">
        <Switch id={id} checked={value === true || value === "true"} onCheckedChange={(v) => onChange(v)} />
        <span className="text-[12.5px] text-muted-foreground">{value === true || value === "true" ? "Enabled" : "Disabled"}</span>
      </div>
    );
  } else if (t === "image") {
    control = <ImageField id={id} value={String(value ?? "")} onChange={onChange} />;
  } else if (t === "file") {
    control = <FileDrop id={id} value={String(value ?? "")} onChange={onChange} />;
  } else if (t === "color") {
    control = (
      <div className="flex items-center gap-2">
        <input type="color" aria-label={`${field.label} picker`} value={/^#[0-9a-f]{6}$/i.test(String(value)) ? String(value) : "#000000"} onChange={(e) => onChange(e.target.value)} className="h-9 w-12 cursor-pointer rounded-md border border-input bg-transparent p-1" />
        <Input id={id} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid} aria-describedby={describedBy} className="h-9 font-mono text-[13px]" />
      </div>
    );
  } else {
    control = (
      <Input
        id={id}
        type={t === "currency" ? "number" : t === "url" ? "text" : t}
        inputMode={t === "number" || t === "currency" ? "decimal" : t === "tel" ? "tel" : undefined}
        value={value === undefined || value === null ? "" : String(value)}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field.placeholder ?? (t === "currency" ? "₹ 0" : undefined)}
        min={field.min}
        max={field.max}
        maxLength={field.maxLength}
        disabled={disabled}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        className={cn("h-9 text-[13px]", invalid && "border-destructive")}
        form={undefined}
      />
    );
  }
  void form;
  return (
    <Field id={id} label={field.label} required={field.required} help={field.help} error={error} className={field.full || t === "textarea" || t === "image" || t === "file" || t === "multiselect" ? "sm:col-span-2" : undefined}>
      {control}
    </Field>
  );
}
