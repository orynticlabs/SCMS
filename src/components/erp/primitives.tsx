"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowDownRight, ArrowUpRight, Inbox, RefreshCw, SearchX } from "lucide-react";
import { cn, initials } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export type Tone = "success" | "warning" | "danger" | "info" | "neutral" | "brand";

const TONE: Record<Tone, string> = {
  success: "bg-success/12 text-success",
  warning: "bg-warning/18 text-[oklch(0.5_0.12_70)] dark:text-warning",
  danger: "bg-destructive/12 text-destructive",
  info: "bg-info/12 text-info",
  neutral: "bg-muted text-muted-foreground",
  brand: "bg-[#ff5500]/12 text-[#d94600]",
};

export function Pill({ tone = "neutral", children, className, dot = true }: { tone?: Tone; children: React.ReactNode; className?: string; dot?: boolean }) {
  return (
    <span className={cn("inline-flex h-[20px] items-center gap-1 whitespace-nowrap rounded-full px-2 text-[11px] font-medium", TONE[tone], className)}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />}
      {children}
    </span>
  );
}

export const STATUS_TONES: Record<string, Tone> = {
  Active: "success", Paid: "success", Approved: "success", Published: "success", Completed: "success", Present: "success", Verified: "success", Resolved: "success", Resident: "success", Valid: "success", Issued: "success", Joined: "success", Accepted: "success", Converted: "success", Enrolled: "success", Available: "success", Open: "info", Cleared: "success", Granted: "success", Operational: "success", Received: "success", Graded: "success", Current: "success", Sent: "success", Closed: "neutral", "On Duty": "success", Delivered: "success", Good: "success", Excellent: "success", Done: "success",
  Pending: "warning", Partial: "warning", "Under Review": "warning", Scheduled: "info", Upcoming: "info", Draft: "neutral", "On Leave": "warning", Submitted: "info", "In Progress": "warning", "In Review": "warning", "Awaiting Reply": "warning", "Pending Approval": "warning", "Expiring Soon": "warning", Shortlisted: "info", Waitlisted: "warning", Contacted: "info", New: "info", "Visit Scheduled": "info", Ordered: "info", Requested: "warning", Offered: "info", Ongoing: "info", Planned: "info", Fair: "warning", Paused: "warning", "Half Day": "warning", Medium: "warning", Normal: "neutral", "In Use": "info", Issued2: "info", "Checked In": "info", Inside: "info", "Checked Out": "neutral", Left: "neutral", "In Store": "neutral", Mixed: "warning", Unassigned: "warning",
  Overdue: "danger", Rejected: "danger", Failed: "danger", Absent: "danger", Suspended: "danger", Expired: "danger", Escalated: "danger", Cancelled: "danger", Declined: "danger", Critical: "danger", High: "danger", Urgent: "danger", "Needs Repair": "danger", Major: "warning", "Not Cleared": "danger", Lost: "danger", Disposed: "neutral", Retired: "neutral", Archived: "neutral", Inactive: "neutral", Resigned: "neutral", Transferred: "neutral", Low: "neutral", Minor: "neutral", "Under Renovation": "warning", Maintenance: "warning", "In Maintenance": "warning", "Under Maintenance": "warning", Full: "warning", Unpublished: "neutral",
};

export function StatusBadge({ value, tones }: { value: string; tones?: Record<string, Tone> }) {
  const tone = tones?.[value] ?? STATUS_TONES[value] ?? "neutral";
  return <Pill tone={tone}>{value}</Pill>;
}

/** Card surface used across OryCMS (rounded-xl, hairline border, surface bg). */
export function Panel({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("rounded-xl border border-border bg-surface", className)} {...rest}>
      {children}
    </div>
  );
}

export function PanelHeader({ title, description, action, className }: { title: React.ReactNode; description?: React.ReactNode; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-start justify-between gap-3 border-b border-border px-5 py-3.5", className)}>
      <div className="min-w-0">
        <div className="text-[13.5px] font-semibold">{title}</div>
        {description && <div className="mt-0.5 text-[11.5px] text-muted-foreground">{description}</div>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export interface PageAction {
  label: string;
  onClick?: () => void;
  href?: string;
  variant?: "primary" | "secondary";
  icon?: React.ComponentType<{ className?: string }>;
  disabled?: boolean;
}

export function PageHeader({ eyebrow, title, description, actions, extra, className }: { eyebrow?: React.ReactNode; title: React.ReactNode; description?: React.ReactNode; actions?: PageAction[]; extra?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-4", className)}>
      <div className="min-w-0">
        {eyebrow && <div className="text-[12px] text-muted-foreground">{eyebrow}</div>}
        <h1 className="mt-1 text-[24px] font-semibold leading-tight tracking-tight sm:text-[26px]">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-[13.5px] text-muted-foreground">{description}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {extra}
        {actions?.map((a) => {
          const Icon = a.icon;
          const cls = cn(
            "inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-[12.5px] font-medium transition-colors disabled:opacity-50",
            a.variant === "primary" ? "bg-foreground text-background hover:opacity-90" : "border border-border bg-surface hover:border-border-strong",
          );
          const inner = (
            <>
              {Icon && <Icon className="h-3.5 w-3.5" />}
              {a.label}
            </>
          );
          return a.href ? (
            <Link key={a.label} href={a.href} className={cls}>{inner}</Link>
          ) : (
            <button key={a.label} type="button" onClick={a.onClick} disabled={a.disabled} className={cls}>{inner}</button>
          );
        })}
      </div>
    </div>
  );
}

export interface StatItem {
  label: string;
  value: React.ReactNode;
  foot?: React.ReactNode;
  trend?: { value: string; up?: boolean; good?: boolean };
  href?: string;
  icon?: React.ComponentType<{ className?: string }>;
  tone?: Tone;
}

export function Trend({ value, up = true, good = true }: { value: string; up?: boolean; good?: boolean }) {
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={cn("num inline-flex h-[20px] items-center gap-0.5 rounded-full px-1.5 text-[11.5px] font-medium", good ? "bg-success/12 text-success" : "bg-destructive/12 text-destructive")}>
      <Icon className="h-3 w-3" />
      {value}
    </span>
  );
}

/** Connected KPI strip (matches the OryCMS Dashboard ExecMetrics block). */
export function StatStrip({ items, className }: { items: StatItem[]; className?: string }) {
  const cols = items.length >= 4 ? "lg:grid-cols-4" : items.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2";
  return (
    <Panel className={cn("overflow-hidden", className)}>
      <div className={cn("grid grid-cols-2 divide-x divide-y divide-border lg:divide-y-0", cols, items.length % 2 === 1 && "[&>*:last-child]:col-span-2 lg:[&>*:last-child]:col-span-1")}>
        {items.map((m) => {
          const body = (
            <div className="p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[12px] text-muted-foreground">{m.label}</div>
                {m.trend && <Trend {...m.trend} />}
              </div>
              <div className="num mt-1.5 text-[22px] font-semibold tracking-tight sm:text-[24px]">{m.value}</div>
              {m.foot && <div className="mt-1 truncate text-[11.5px] text-muted-foreground">{m.foot}</div>}
            </div>
          );
          return m.href ? (
            <Link key={m.label} href={m.href} className="block transition-colors hover:bg-surface-muted/60">{body}</Link>
          ) : (
            <div key={m.label}>{body}</div>
          );
        })}
      </div>
    </Panel>
  );
}

export function StatCard({ label, value, foot, trend, icon: Icon, href, tone }: StatItem) {
  const inner = (
    <Panel className={cn("p-4 transition-colors", href && "hover:border-border-strong")}>
      <div className="flex items-start justify-between">
        <div className="text-[12px] text-muted-foreground">{label}</div>
        {Icon && (
          <span className={cn("grid h-7 w-7 place-items-center rounded-md", tone ? TONE[tone] : "bg-muted text-muted-foreground")}>
            <Icon className="h-3.5 w-3.5" />
          </span>
        )}
      </div>
      <div className="num mt-1.5 text-[22px] font-semibold tracking-tight">{value}</div>
      <div className="mt-1 flex items-center gap-2 text-[11.5px] text-muted-foreground">
        {trend && <Trend {...trend} />}
        {foot && <span className="truncate">{foot}</span>}
      </div>
    </Panel>
  );
  return href ? <Link href={href} className="block">{inner}</Link> : inner;
}

export function Segmented<T extends string>({ value, onChange, options, className, size = "md" }: { value: T; onChange: (v: T) => void; options: { value: T; label: React.ReactNode; count?: number }[]; className?: string; size?: "sm" | "md" }) {
  return (
    <div role="tablist" className={cn("inline-flex max-w-full items-center overflow-x-auto rounded-md border border-border bg-surface-muted p-0.5 text-[12px] no-scrollbar", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={value === o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded px-2.5 font-medium transition-colors",
            size === "sm" ? "h-6" : "h-7",
            value === o.value ? "bg-surface text-foreground shadow-xs hairline" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {o.label}
          {o.count !== undefined && <span className="num rounded-full bg-muted px-1.5 text-[10.5px] text-muted-foreground">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function EmptyState({ title = "Nothing here yet", hint, action, icon: Icon = Inbox, className }: { title?: string; hint?: React.ReactNode; action?: React.ReactNode; icon?: React.ComponentType<{ className?: string }>; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center justify-center px-6 py-14 text-center", className)}>
      <span className="grid h-11 w-11 place-items-center rounded-full bg-muted text-muted-foreground">
        <Icon className="h-5 w-5" />
      </span>
      <div className="mt-3 text-[14px] font-semibold">{title}</div>
      {hint && <p className="mt-1 max-w-sm text-[12.5px] text-muted-foreground">{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function NoResults({ onClear }: { onClear?: () => void }) {
  return (
    <EmptyState
      icon={SearchX}
      title="No matching records"
      hint="Try a different search term or clear the filters."
      action={onClear && <button type="button" onClick={onClear} className="h-8 rounded-md border border-border bg-surface px-3 text-[12.5px] font-medium hover:border-border-strong">Clear filters</button>}
    />
  );
}

export function ErrorState({ title = "Something went wrong", message, onRetry }: { title?: string; message?: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <span className="grid h-11 w-11 place-items-center rounded-full bg-destructive/12 text-destructive">
        <AlertTriangle className="h-5 w-5" />
      </span>
      <div className="mt-3 text-[14px] font-semibold">{title}</div>
      <p className="mt-1 max-w-sm text-[12.5px] text-muted-foreground">{message ?? "This view could not be loaded. Your data is safe: it is stored locally in this browser."}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="mt-4 inline-flex h-8 items-center gap-1.5 rounded-md bg-foreground px-3 text-[12.5px] font-medium text-background hover:opacity-90">
          <RefreshCw className="h-3.5 w-3.5" /> Try again
        </button>
      )}
    </div>
  );
}

export function TableSkeleton({ rows = 6, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="divide-y divide-border" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-3.5">
          {Array.from({ length: cols }).map((__, j) => (
            <Skeleton key={j} className={cn("h-3.5 bg-foreground/8", j === 0 ? "w-40" : "w-24 flex-1 max-w-[140px]")} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true">
      <Skeleton className="h-8 w-64 bg-foreground/8" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 bg-foreground/6" />)}
      </div>
      <Skeleton className="h-72 bg-foreground/6" />
    </div>
  );
}

const AV_TONES = ["bg-[#e8eefc] text-[#2f4bb0]", "bg-[#e3f4ea] text-[#1f7a4a]", "bg-[#fdf0d8] text-[#9a6200]", "bg-[#fbe4df] text-[#b8391f]", "bg-[#efe6fa] text-[#6b3fb0]", "bg-[#dff3f6] text-[#14788a]"];

export function InitialAvatar({ name, size = 32, className }: { name: string; size?: number; className?: string }) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return (
    <span
      className={cn("grid shrink-0 place-items-center rounded-full text-[11px] font-semibold", AV_TONES[h % AV_TONES.length], className)}
      style={{ width: size, height: size, fontSize: Math.max(10, size * 0.36) }}
      aria-hidden
    >
      {initials(name)}
    </span>
  );
}

export function PersonCell({ name, sub, href, size = 30 }: { name: string; sub?: React.ReactNode; href?: string; size?: number }) {
  const body = (
    <div className="flex min-w-0 items-center gap-2.5">
      <InitialAvatar name={name} size={size} />
      <div className="min-w-0">
        <div className="truncate text-[13px] font-medium leading-tight">{name}</div>
        {sub && <div className="mt-0.5 truncate text-[11.5px] text-muted-foreground">{sub}</div>}
      </div>
    </div>
  );
  return href ? <Link href={href} className="hover:underline underline-offset-2">{body}</Link> : body;
}

export function ProgressBar({ value, tone = "brand", className }: { value: number; tone?: "brand" | "success" | "warning" | "danger" | "info"; className?: string }) {
  const color = { brand: "bg-[#ff5500]", success: "bg-success", warning: "bg-warning", danger: "bg-destructive", info: "bg-info" }[tone];
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-muted", className)} role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
      <div className={cn("h-full rounded-full", color)} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function DefList({ items, cols = 2, className }: { items: { label: string; value: React.ReactNode }[]; cols?: 1 | 2 | 3; className?: string }) {
  return (
    <dl className={cn("grid gap-x-6 gap-y-3.5", cols === 1 ? "grid-cols-1" : cols === 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {items.map((i) => (
        <div key={i.label} className="min-w-0">
          <dt className="text-[11.5px] text-muted-foreground">{i.label}</dt>
          <dd className="mt-0.5 break-words text-[13px] font-medium">{i.value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

export function SectionTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-2.5 flex items-center justify-between">
      <h2 className="text-[10.5px] font-medium uppercase tracking-[0.08em] text-muted-foreground">{children}</h2>
      {action}
    </div>
  );
}

export function ToolButton({ children, onClick, icon: Icon, variant = "secondary", disabled, type = "button", className, title }: { children?: React.ReactNode; onClick?: () => void; icon?: React.ComponentType<{ className?: string }>; variant?: "primary" | "secondary" | "danger" | "ghost"; disabled?: boolean; type?: "button" | "submit"; className?: string; title?: string }) {
  return (
    <button
      type={type}
      title={title}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-[12.5px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" && "bg-foreground text-background hover:opacity-90",
        variant === "secondary" && "border border-border bg-surface hover:border-border-strong",
        variant === "danger" && "bg-destructive text-destructive-foreground hover:opacity-90",
        variant === "ghost" && "hover:bg-muted",
        className,
      )}
    >
      {Icon && <Icon className="h-3.5 w-3.5" />}
      {children}
    </button>
  );
}
