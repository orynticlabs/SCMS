"use client";

import * as React from "react";
import { CheckCheck, Save } from "lucide-react";
import { toast } from "sonner";
import { C } from "@/data/collections";
import { useCollection } from "@/lib/store";
import type { AttStatus } from "@/data/attendance";
import { TODAY, isSchoolDay } from "@/data/seed-utils";
import { formatDate, pct } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { EmptyState, InitialAvatar, PageHeader, Panel, PanelHeader, Segmented, StatStrip, ToolButton } from "@/components/erp/primitives";
import { StatusToggle } from "./marker";

export function StaffAttendanceMarker({ title = "Teacher & Staff Attendance" }: { title?: string }) {
  const { rows: days } = useCollection(C.staffAttendance);
  const { rows: emps } = useCollection(C.employees);
  const [date, setDate] = React.useState(TODAY);
  const [group, setGroup] = React.useState("Teaching");
  const existing = days.find((d) => d.id === date);
  const [marks, setMarks] = React.useState<Record<string, AttStatus>>({});
  const [dirty, setDirty] = React.useState(false);
  React.useEffect(() => { setMarks(existing?.marks ?? {}); setDirty(false); }, [existing, date]);
  const list = emps.filter((e) => (group === "Teaching" ? e.category === "Teaching" : e.category !== "Teaching") && e.status !== "Resigned");
  const c = (k: AttStatus) => list.filter((e) => marks[e.id] === k).length;
  const save = () => {
    const merged = { ...(existing?.marks ?? {}), ...marks };
    if (existing) C.staffAttendance.update(date, { marks: merged });
    else C.staffAttendance.create({ id: date, date, marks: merged });
    setDirty(false);
    toast.success("Staff attendance saved", { description: formatDate(date) });
  };
  return (
    <div className="space-y-5">
      <PageHeader title={title} description="Daily attendance for teaching and non-teaching staff." />
      <Panel>
        <div className="flex flex-wrap items-end gap-3 p-4">
          <div className="space-y-1.5"><label htmlFor="sa-date" className="text-[12px] font-medium">Date</label>
            <Input id="sa-date" type="date" value={date} max={TODAY} onChange={(e) => { if (e.target.value) { if (!isSchoolDay(e.target.value)) toast.warning("Weekend selected"); setDate(e.target.value); } }} className="h-9 w-[160px] text-[13px]" /></div>
          <Segmented value={group} onChange={setGroup} options={[{ value: "Teaching", label: "Teachers" }, { value: "Other", label: "Non-teaching & admin" }]} />
          <div className="ml-auto flex gap-2">
            <ToolButton icon={CheckCheck} onClick={() => { setMarks((m) => ({ ...m, ...Object.fromEntries(list.map((e) => [e.id, "P" as AttStatus])) })); setDirty(true); }}>Mark all present</ToolButton>
            <ToolButton variant="primary" icon={Save} disabled={!dirty} onClick={save}>Save</ToolButton>
          </div>
        </div>
      </Panel>
      <StatStrip items={[
        { label: "Headcount", value: list.length }, { label: "Present", value: c("P") + c("HD"), foot: `${pct(c("P") + c("HD") * 0.5, list.length)}%` },
        { label: "Absent", value: c("A") }, { label: "On leave", value: c("L") },
      ]} />
      <Panel>
        <PanelHeader title={group === "Teaching" ? "Teachers" : "Non-teaching & administration"} description={formatDate(date)} />
        {list.length === 0 ? <EmptyState title="No staff" /> : (
          <ul className="divide-y divide-border">
            {list.map((e) => (
              <li key={e.id} className="flex items-center gap-3 px-4 py-2.5">
                <InitialAvatar name={e.name} size={30} />
                <div className="min-w-0 flex-1"><div className="truncate text-[13px] font-medium">{e.name}</div><div className="truncate text-[11.5px] text-muted-foreground">{e.designation} · {e.empCode}</div></div>
                <StatusToggle value={marks[e.id]} onChange={(v) => { setMarks((m) => ({ ...m, [e.id]: v })); setDirty(true); }} />
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
