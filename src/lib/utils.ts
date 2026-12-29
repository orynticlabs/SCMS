import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatCurrency(value: number) {
  return inrFormatter.format(value);
}

/** Indian-style compact currency: ₹1.2L, ₹3.4Cr, ₹45k */
export function formatCompactCurrency(value: number) {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 10000000) return `${sign}₹${(abs / 10000000).toFixed(2)}Cr`;
  if (abs >= 100000) return `${sign}₹${(abs / 100000).toFixed(abs >= 1000000 ? 0 : 1).replace(/\.0$/, "")}L`;
  if (abs >= 1000) return `${sign}₹${(abs / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return `${sign}₹${abs}`;
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat("en-IN").format(value);
}

/** Up to two initials from a display name ("Aarav Sharma" -> "AS"). */
export function initials(name: string | null | undefined, fallback = "?"): string {
  const fromName = name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
  return fromName || fallback[0]?.toUpperCase() || "?";
}

const MON_S = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MON_L = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAY_S = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY_L = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Deterministic (ICU-independent) so server and browser render identical text. */
export function formatDate(iso: string | undefined | null, opts?: { weekday?: "short" | "long"; day?: "2-digit" | "numeric"; month?: "short" | "long"; year?: "numeric" }) {
  if (!iso) return "—";
  const d = new Date(iso.length <= 10 ? `${iso}T12:00:00` : iso);
  if (Number.isNaN(d.getTime())) return iso;
  const o = opts ?? { day: "2-digit", month: "short", year: "numeric" };
  const parts: string[] = [];
  if (o.day) parts.push(o.day === "2-digit" ? String(d.getDate()).padStart(2, "0") : String(d.getDate()));
  if (o.month) parts.push(o.month === "long" ? MON_L[d.getMonth()] : MON_S[d.getMonth()]);
  if (o.year) parts.push(String(d.getFullYear()));
  const body = parts.join(" ");
  const wd = o.weekday ? (o.weekday === "long" ? DAY_L : DAY_S)[d.getDay()] : "";
  return wd ? (body ? `${wd}, ${body}` : wd) : body;
}

export function monthShort(iso: string) { return MON_S[new Date(`${iso.slice(0, 7)}-15T12:00:00`).getMonth()]; }

export function formatDateTime(iso: string | undefined | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const h = d.getHours();
  return `${String(d.getDate()).padStart(2, "0")} ${MON_S[d.getMonth()]}, ${((h + 11) % 12) + 1}:${String(d.getMinutes()).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

/** Relative to the fixed demo "now" so server and client agree. */
export const DEMO_NOW = new Date("2026-12-29T12:00:00").getTime();
export function timeAgo(iso: string) {
  const diff = DEMO_NOW - new Date(iso).getTime();
  const m = Math.round(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  return `${d}d ago`;
}

export function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`;
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function pct(n: number, d: number) {
  return d === 0 ? 0 : Math.round((n / d) * 100);
}

export function sum(arr: number[]) {
  return arr.reduce((a, b) => a + b, 0);
}

export function downloadCsv(filename: string, rows: Record<string, unknown>[]) {
  if (typeof window === "undefined" || rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const esc = (v: unknown) => {
    const s = v === null || v === undefined ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [headers.join(","), ...rows.map((r) => headers.map((h) => esc(r[h])).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
