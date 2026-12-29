"use client";

import * as React from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { cn } from "@/lib/utils";
import { useHydrated } from "@/lib/store";

export const CHART = {
  blue: "var(--chart-1)",
  green: "var(--chart-2)",
  amber: "var(--chart-3)",
  red: "var(--chart-4)",
  violet: "var(--chart-5)",
  brand: "#ff5500",
  muted: "oklch(0.88 0.006 260)",
};
export const SERIES = [CHART.blue, CHART.green, CHART.amber, CHART.violet, CHART.red, CHART.brand];

export interface Series { key: string; label: string; color?: string }

function Shell({ height, children, className }: { height: number; children: React.ReactNode; className?: string }) {
  const ready = useHydrated();
  return (
    <div className={cn("w-full", className)} style={{ height }}>
      {ready ? <ResponsiveContainer width="100%" height="100%">{children as React.ReactElement}</ResponsiveContainer> : <div className="h-full w-full animate-pulse rounded-lg bg-muted/50" />}
    </div>
  );
}

const axis = { fontSize: 11, fill: "var(--muted-foreground)" } as const;

function TooltipBox({ active, payload, label, fmt }: { active?: boolean; payload?: { name?: string; value?: number | string; color?: string; dataKey?: string }[]; label?: string; fmt?: (v: number, key?: string) => string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-[12px] shadow-pop">
      {label !== undefined && <div className="mb-1 font-medium">{label}</div>}
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 py-0.5">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
          <span className="text-muted-foreground">{p.name}</span>
          <span className="num ml-auto pl-4 font-medium">{typeof p.value === "number" && fmt ? fmt(p.value, p.dataKey) : p.value}</span>
        </div>
      ))}
    </div>
  );
}

export function Legend({ items, className }: { items: { label: string; color: string; value?: React.ReactNode }[]; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-muted-foreground", className)}>
      {items.map((i) => (
        <span key={i.label} className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full" style={{ background: i.color }} />
          {i.label}
          {i.value !== undefined && <span className="num font-medium text-foreground">{i.value}</span>}
        </span>
      ))}
    </div>
  );
}

export function AreaTrend({ data, xKey, series, height = 240, fmt, stacked = false, yFmt }: { data: Record<string, string | number>[]; xKey: string; series: Series[]; height?: number; fmt?: (v: number, key?: string) => string; stacked?: boolean; yFmt?: (v: number) => string }) {
  const uid = React.useId().replace(/:/g, "");
  return (
    <Shell height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
        <defs>
          {series.map((s, i) => (
            <linearGradient key={s.key} id={`${uid}-${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color ?? SERIES[i]} stopOpacity={0.22} />
              <stop offset="100%" stopColor={s.color ?? SERIES[i]} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
        <XAxis dataKey={xKey} tick={axis} tickLine={false} axisLine={false} />
        <YAxis tick={axis} tickLine={false} axisLine={false} width={yFmt ? 62 : 44} tickFormatter={yFmt} />
        <Tooltip content={<TooltipBox fmt={fmt} />} cursor={{ stroke: "var(--border-strong)" }} />
        {series.map((s, i) => (
          <Area key={s.key} isAnimationActive={false} type="monotone" dataKey={s.key} name={s.label} stackId={stacked ? "a" : undefined} stroke={s.color ?? SERIES[i]} strokeWidth={2} fill={`url(#${uid}-${s.key})`} />
        ))}
      </AreaChart>
    </Shell>
  );
}

export function LineTrend({ data, xKey, series, height = 220, fmt, yDomain, yFmt }: { data: Record<string, string | number>[]; xKey: string; series: Series[]; height?: number; fmt?: (v: number, key?: string) => string; yDomain?: [number | string, number | string]; yFmt?: (v: number) => string }) {
  return (
    <Shell height={height}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
        <XAxis dataKey={xKey} tick={axis} tickLine={false} axisLine={false} />
        <YAxis tick={axis} tickLine={false} axisLine={false} width={44} domain={yDomain} tickFormatter={yFmt} />
        <Tooltip content={<TooltipBox fmt={fmt} />} cursor={{ stroke: "var(--border-strong)" }} />
        {series.map((s, i) => (
          <Line key={s.key} isAnimationActive={false} type="monotone" dataKey={s.key} name={s.label} stroke={s.color ?? SERIES[i]} strokeWidth={2} dot={{ r: 2.5 }} activeDot={{ r: 4 }} />
        ))}
      </LineChart>
    </Shell>
  );
}

export function BarsChart({ data, xKey, series, height = 240, fmt, stacked = false, horizontal = false, yFmt, barSize }: { data: Record<string, string | number>[]; xKey: string; series: Series[]; height?: number; fmt?: (v: number, key?: string) => string; stacked?: boolean; horizontal?: boolean; yFmt?: (v: number) => string; barSize?: number }) {
  return (
    <Shell height={height}>
      <BarChart data={data} layout={horizontal ? "vertical" : "horizontal"} margin={{ top: 8, right: 8, left: horizontal ? 8 : -8, bottom: 0 }}>
        <CartesianGrid horizontal={!horizontal} vertical={horizontal} stroke="var(--border)" strokeDasharray="3 3" />
        {horizontal && <XAxis type="number" tick={axis} tickLine={false} axisLine={false} tickFormatter={yFmt} />}
        {horizontal && <YAxis type="category" dataKey={xKey} tick={axis} tickLine={false} axisLine={false} width={110} />}
        {!horizontal && <XAxis dataKey={xKey} tick={axis} tickLine={false} axisLine={false} interval={0} />}
        {!horizontal && <YAxis tick={axis} tickLine={false} axisLine={false} width={yFmt ? 62 : 40} tickFormatter={yFmt} />}
        <Tooltip content={<TooltipBox fmt={fmt} />} cursor={{ fill: "var(--muted)", opacity: 0.5 }} />
        {series.map((s, i) => (
          <Bar key={s.key} isAnimationActive={false} dataKey={s.key} name={s.label} stackId={stacked ? "s" : undefined} fill={s.color ?? SERIES[i]} radius={stacked ? 0 : [4, 4, 0, 0]} barSize={barSize ?? (horizontal ? 14 : 22)} />
        ))}
      </BarChart>
    </Shell>
  );
}

export function Donut({ data, height = 190, center, fmt }: { data: { name: string; value: number; color?: string }[]; height?: number; center?: React.ReactNode; fmt?: (v: number) => string }) {
  return (
    <div className="relative" style={{ height }}>
      <Shell height={height}>
        <PieChart>
          <Pie isAnimationActive={false} data={data} dataKey="value" nameKey="name" innerRadius="64%" outerRadius="92%" paddingAngle={2} stroke="none">
            {data.map((d, i) => <Cell key={d.name} fill={d.color ?? SERIES[i % SERIES.length]} />)}
          </Pie>
          <Tooltip content={<TooltipBox fmt={fmt} />} />
        </PieChart>
      </Shell>
      {center && <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">{center}</div>}
    </div>
  );
}
