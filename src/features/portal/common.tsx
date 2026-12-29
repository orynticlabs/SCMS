"use client";

import * as React from "react";
import { C } from "@/data/collections";
import { useCollection } from "@/lib/store";
import { formatDate, monthShort } from "@/lib/utils";
import { EmptyState, PageHeader, Panel, Pill } from "@/components/erp/primitives";
import { Segmented } from "@/components/erp/primitives";
import type { Student } from "@/data/people";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function NoticesList({ audience }: { audience: string[] }) {
  const { rows } = useCollection(C.notices);
  const list = rows.filter((n) => n.status === "Published" && audience.some((a) => n.audience.toLowerCase().includes(a.toLowerCase()) || n.audience === "All")).sort((a, b) => (b.pinned === "Yes" ? 1 : 0) - (a.pinned === "Yes" ? 1 : 0) || b.date.localeCompare(a.date));
  const [open, setOpen] = React.useState<string | null>(list[0]?.id ?? null);
  return (
    <div className="space-y-5">
      <PageHeader title="Notices" description="Circulars and announcements from the school." />
      {list.length === 0 ? <Panel><EmptyState title="No notices right now" /></Panel> : (
        <div className="space-y-3">{list.map((n) => (
          <Panel key={n.id}>
            <button type="button" onClick={() => setOpen(open === n.id ? null : n.id)} aria-expanded={open === n.id} className="flex w-full items-start gap-3 p-4 text-left">
              <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="text-[14px] font-semibold">{n.title}</span>{n.pinned === "Yes" && <Pill tone="brand" dot={false}>Pinned</Pill>}<Pill tone={n.category === "Urgent" ? "danger" : "neutral"} dot={false}>{n.category}</Pill></div><div className="mt-0.5 text-[11.5px] text-muted-foreground">{n.postedBy} · {formatDate(n.date)}</div></div>
            </button>
            {open === n.id && <div className="border-t border-border px-4 py-3 text-[13px] leading-relaxed">{n.body}</div>}
          </Panel>
        ))}</div>
      )}
    </div>
  );
}

export function EventsList() {
  const { rows } = useCollection(C.events);
  const [f, setF] = React.useState("upcoming");
  const list = rows.filter((e) => (f === "upcoming" ? e.status === "Upcoming" || e.status === "Ongoing" : e.status === "Completed")).sort((a, b) => (f === "upcoming" ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)));
  return (
    <div className="space-y-5">
      <PageHeader title="Events" description="School calendar: exams, holidays, celebrations and meetings." extra={<Segmented value={f} onChange={setF} options={[{ value: "upcoming", label: "Upcoming" }, { value: "past", label: "Past" }]} />} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((e) => { const d = new Date(`${e.date}T12:00:00`); return (
          <Panel key={e.id} className="flex gap-3 p-4"><div className="h-fit w-12 shrink-0 rounded-lg border border-border text-center"><div className="bg-muted py-0.5 text-[10px] font-semibold uppercase text-muted-foreground">{monthShort(e.date)}</div><div className="num py-1 text-[17px] font-semibold">{d.getDate()}</div></div>
            <div className="min-w-0"><div className="text-[13.5px] font-semibold leading-snug">{e.title}</div><div className="mt-0.5 text-[11.5px] text-muted-foreground">{e.time} · {e.venue}{e.endDate !== e.date ? ` · until ${formatDate(e.endDate, { day: "2-digit", month: "short" })}` : ""}</div><p className="mt-1.5 line-clamp-2 text-[12px] text-muted-foreground">{e.description}</p><div className="mt-2"><Pill dot={false}>{e.type}</Pill></div></div></Panel>
        ); })}
        {list.length === 0 && <div className="sm:col-span-2 xl:col-span-3"><Panel><EmptyState title="No events" /></Panel></div>}
      </div>
    </div>
  );
}

export function ChildSelect({ kids, value, onChange }: { kids: Student[]; value: string; onChange: (v: string) => void }) {
  if (kids.length <= 1) return null;
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label="Select child" className="h-9 w-[210px] text-[12.5px]"><SelectValue /></SelectTrigger>
      <SelectContent>{kids.map((k) => <SelectItem key={k.id} value={k.id}>{k.name} · {k.classKey}</SelectItem>)}</SelectContent>
    </Select>
  );
}
