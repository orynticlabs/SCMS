"use client";

import * as React from "react";
import { CheckCheck, Save } from "lucide-react";
import { toast } from "sonner";
import { C } from "@/data/collections";
import { useCollection } from "@/lib/store";
import { ATT_LABEL, type AttStatus } from "@/data/attendance";
import { CLASS_NAMES } from "@/data/institution";
import { TODAY, isSchoolDay } from "@/data/seed-utils";
import { cn, formatDate, pct } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState, InitialAvatar, PageHeader, Panel, PanelHeader, Pill, StatStrip, ToolButton } from "@/components/erp/primitives";

export const ATT_STYLE: Record<AttStatus, string> = {
  P: "bg-success text-white border-success", A: "bg-destructive text-white border-destructive", L: "bg-warning text-[oklch(0.25_0.05_60)] border-warning", HD: "bg-info text-white border-info",
};

export function StatusToggle({ value, onChange, disabled }: { value: AttStatus | undefined; onChange: (v: AttStatus) => void; disabled?: boolean }) {
  return (
    <div role="radiogroup" className="inline-flex gap-1">
      {(["P", "A", "L", "HD"] as AttStatus[]).map((k) => (
        <button key={k} type="button" role="radio" aria-checked={value === k} aria-label={ATT_LABEL[k]} title={ATT_LABEL[k]} disabled={disabled} onClick={() => onChange(k)}
          className={cn("h-7 min-w-8 rounded-md border px-1.5 text-[11.5px] font-semibold transition-colors", value === k ? ATT_STYLE[k] : "border-border bg-surface text-muted-foreground hover:border-border-strong", disabled && "opacity-60")}>
          {k}
        </button>
      ))}
    </div>
  );
}

/** Mark daily attendance for a class-section. Used by admin and the teacher portal. */
export function StudentAttendanceMarker({ allowedClassKeys, defaultClassKey, title = "Student Attendance", description = "Mark daily attendance by class. Saved records appear instantly in reports and parent portals.", markedBy = "Admin" }: { allowedClassKeys?: string[]; defaultClassKey?: string; title?: string; description?: string; markedBy?: string }) {
  const { rows: sessions } = useCollection(C.studentAttendance);
  const { rows: students } = useCollection(C.students);
  const { rows: sections } = useCollection(C.sections);
  const keys = (allowedClassKeys ?? sections.map((s) => s.classKey)).slice().sort((a, b) => CLASS_NAMES.indexOf(a.split("-")[0] as never) - CLASS_NAMES.indexOf(b.split("-")[0] as never) || a.localeCompare(b));
  const [date, setDate] = React.useState(TODAY);
  const [classKey, setClassKey] = React.useState(defaultClassKey ?? keys[0] ?? "Class 8-A");
  const kids = students.filter((s) => s.classKey === classKey && s.status !== "Transferred").sort((a, b) => a.rollNo - b.rollNo);
  const existing = sessions.find((s) => s.id === `${date}|${classKey}`);
  const [marks, setMarks] = React.useState<Record<string, AttStatus>>({});
  const [dirty, setDirty] = React.useState(false);

  React.useEffect(() => { setMarks(existing?.marks ?? {}); setDirty(false); }, [date, classKey, existing]);

  const set = (id: string, v: AttStatus) => { setMarks((m) => ({ ...m, [id]: v })); setDirty(true); };
  const markAll = (v: AttStatus) => { setMarks(Object.fromEntries(kids.map((k) => [k.id, v]))); setDirty(true); };
  const counts = (k: AttStatus) => kids.filter((s) => marks[s.id] === k).length;
  const unmarked = kids.filter((s) => !marks[s.id]).length;

  const save = () => {
    if (unmarked > 0) return toast.error(`${unmarked} student${unmarked > 1 ? "s are" : " is"} not marked`, { description: "Mark everyone, or use “Mark all present” first." });
    const id = `${date}|${classKey}`;
    if (existing) C.studentAttendance.update(id, { marks, markedBy });
    else C.studentAttendance.create({ id, date, classKey, markedBy, marks });
    setDirty(false);
    toast.success(`Attendance saved for ${classKey}`, { description: `${counts("P")} present · ${counts("A")} absent · ${formatDate(date)}` });
  };

  const dayOverview = sections.filter((s) => keys.includes(s.classKey));

  return (
    <div className="space-y-5">
      <PageHeader title={title} description={description} />
      <Panel>
        <div className="flex flex-wrap items-end gap-3 p-4">
          <div className="space-y-1.5"><label htmlFor="att-date" className="text-[12px] font-medium">Date</label>
            <Input id="att-date" type="date" value={date} max={TODAY} onChange={(e) => { const v = e.target.value; if (v && !isSchoolDay(v)) toast.warning("Weekend selected", { description: "Attendance is only taken on school days." }); if (v) setDate(v); }} className="h-9 w-[160px] text-[13px]" /></div>
          <div className="space-y-1.5"><label className="text-[12px] font-medium">Class & section</label>
            <Select value={classKey} onValueChange={setClassKey}><SelectTrigger aria-label="Class and section" className="h-9 w-[160px] text-[13px]"><SelectValue /></SelectTrigger><SelectContent className="max-h-72">{keys.map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}</SelectContent></Select></div>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {existing ? <Pill tone="success">Marked by {existing.markedBy}</Pill> : <Pill tone="warning">Not marked yet</Pill>}
            <ToolButton icon={CheckCheck} onClick={() => markAll("P")}>Mark all present</ToolButton>
            <ToolButton variant="primary" icon={Save} onClick={save} disabled={!dirty && !!existing}>Save attendance</ToolButton>
          </div>
        </div>
      </Panel>
      <StatStrip items={[
        { label: "Students", value: kids.length, foot: classKey }, { label: "Present", value: counts("P") + counts("HD"), foot: `${pct(counts("P") + counts("HD") * 0.5, kids.length)}% attendance` },
        { label: "Absent", value: counts("A"), foot: "Unexcused" }, { label: "On leave", value: counts("L"), foot: unmarked ? `${unmarked} not marked` : "Everyone marked" },
      ]} />
      <div className="grid gap-5 xl:grid-cols-3">
        <Panel className="xl:col-span-2">
          <PanelHeader title={`${classKey} · ${formatDate(date)}`} description="P present · A absent · L leave · HD half day" />
          {kids.length === 0 ? <EmptyState title="No students in this class" /> : (
            <ul className="divide-y divide-border">
              {kids.map((s) => (
                <li key={s.id} className="flex items-center gap-3 px-4 py-2.5">
                  <span className="num w-6 text-right text-[12px] text-muted-foreground">{s.rollNo}</span>
                  <InitialAvatar name={s.name} size={28} />
                  <div className="min-w-0 flex-1"><div className="truncate text-[13px] font-medium">{s.name}</div><div className="text-[11px] text-muted-foreground">{s.admissionNo}</div></div>
                  <StatusToggle value={marks[s.id]} onChange={(v) => set(s.id, v)} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel className="h-fit">
          <PanelHeader title="Daily status by class" description={formatDate(date)} />
          <ul className="max-h-[520px] divide-y divide-border overflow-y-auto">
            {dayOverview.map((sec) => {
              const ses = sessions.find((x) => x.id === `${date}|${sec.classKey}`);
              const n = ses ? Object.values(ses.marks).length : 0;
              const p = ses ? Object.values(ses.marks).filter((m) => m === "P").length + Object.values(ses.marks).filter((m) => m === "HD").length * 0.5 : 0;
              return (
                <li key={sec.id}>
                  <button type="button" onClick={() => setClassKey(sec.classKey)} className={cn("flex w-full items-center justify-between px-4 py-2 text-left text-[12.5px] hover:bg-surface-muted", sec.classKey === classKey && "bg-accent/60")}>
                    <span className="font-medium">{sec.classKey}</span>
                    {ses ? <span className="num text-muted-foreground">{pct(p, n)}% present</span> : <Pill tone="warning">Pending</Pill>}
                  </button>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
