"use client";

import * as React from "react";
import { toast } from "sonner";
import { C } from "@/data/collections";
import { useCollection } from "@/lib/store";
import { DAYS, PERIODS, type TimetableEntry } from "@/data/academics";
import { CLASS_NAMES } from "@/data/institution";
import { cn } from "@/lib/utils";
import { PageHeader, Panel, Segmented, ToolButton } from "@/components/erp/primitives";
import { Field, SelectField } from "@/components/erp/fields";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

const PALETTE = ["bg-[#e8eefc] border-[#c9d6f7]", "bg-[#e3f4ea] border-[#bfe3cd]", "bg-[#fdf0d8] border-[#f3dcaa]", "bg-[#efe6fa] border-[#d8c5f0]", "bg-[#dff3f6] border-[#b6e0e8]", "bg-[#fbe4df] border-[#f2c4ba]", "bg-[#f1f1ee] border-[#dedcd5]"];
const colorFor = (subject: string) => { let h = 0; for (const c of subject) h = (h * 31 + c.charCodeAt(0)) >>> 0; return PALETTE[h % PALETTE.length]; };

/** Read-only or clickable weekly grid. */
export function TimetableGrid({ entries, show = "teacher", onCell, highlightToday = true }: { entries: TimetableEntry[]; show?: "teacher" | "class"; onCell?: (day: (typeof DAYS)[number], period: number, entry?: TimetableEntry) => void; highlightToday?: boolean }) {
  const today = "Tue";
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[820px] border-separate border-spacing-1.5 text-[12px]">
        <thead>
          <tr>
            <th className="w-[96px]" />
            {DAYS.map((d) => <th key={d} className={cn("rounded-md py-1.5 text-[11.5px] font-semibold uppercase tracking-wide text-muted-foreground", highlightToday && d === today && "bg-accent text-[#d94600]")}>{d}{highlightToday && d === today && " · today"}</th>)}
          </tr>
        </thead>
        <tbody>
          {PERIODS.map((p) => (
            <React.Fragment key={p.n}>
              {(p.n === 4 || p.n === 6) && (
                <tr><td colSpan={6} className="py-0.5 text-center text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground/70">{p.n === 4 ? "Short break · 10:15 – 10:30" : "Lunch · 12:00 – 12:30"}</td></tr>
              )}
              <tr>
                <td className="px-1 align-middle"><div className="text-[12px] font-semibold">P{p.n}</div><div className="num text-[10.5px] text-muted-foreground">{p.time}</div></td>
                {DAYS.map((d) => {
                  const e = entries.find((x) => x.day === d && x.period === p.n);
                  const inner = e ? (
                    <div className={cn("h-full rounded-lg border px-2.5 py-2 text-left", colorFor(e.subject))}>
                      <div className="truncate text-[12.5px] font-semibold leading-tight">{e.subject}</div>
                      <div className="mt-0.5 truncate text-[11px] text-foreground/65">{show === "teacher" ? e.teacher : e.classKey}</div>
                    </div>
                  ) : <div className="grid h-full place-items-center rounded-lg border border-dashed border-border px-2 py-2 text-[11px] text-muted-foreground/60">Free</div>;
                  return (
                    <td key={d} className="h-[58px] align-stretch">
                      {onCell ? <button type="button" aria-label={`${d} period ${p.n}`} onClick={() => onCell(d, p.n, e)} className="h-full w-full transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg">{inner}</button> : inner}
                    </td>
                  );
                })}
              </tr>
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TimetableBoard({ title = "Timetables", description = "Weekly timetable by class or by teacher. Click any cell to edit; double-booked teachers are flagged." }: { title?: string; description?: string }) {
  const { rows } = useCollection(C.timetable);
  const { rows: sections } = useCollection(C.sections);
  const { rows: emps } = useCollection(C.employees);
  const { rows: subjects } = useCollection(C.subjects);
  const [mode, setMode] = React.useState("class");
  const keys = sections.map((s) => s.classKey).sort((a, b) => CLASS_NAMES.indexOf(a.split("-")[0] as never) - CLASS_NAMES.indexOf(b.split("-")[0] as never) || a.localeCompare(b));
  const teachers = emps.filter((e) => e.category === "Teaching").map((e) => e.name).sort();
  const [classKey, setClassKey] = React.useState("Class 8-A");
  const [teacher, setTeacher] = React.useState("Kavita Sharma");
  const entries = mode === "class" ? rows.filter((r) => r.classKey === classKey) : rows.filter((r) => r.teacher === teacher);
  const [edit, setEdit] = React.useState<{ day: (typeof DAYS)[number]; period: number; entry?: TimetableEntry } | null>(null);
  const [subject, setSubject] = React.useState("");
  const [tch, setTch] = React.useState("");
  const [room, setRoom] = React.useState("");

  const open = (day: (typeof DAYS)[number], period: number, entry?: TimetableEntry) => {
    if (mode !== "class") return toast.info("Switch to class view to edit slots");
    setEdit({ day, period, entry }); setSubject(entry?.subject ?? ""); setTch(entry?.teacher ?? ""); setRoom(entry?.room ?? sections.find((s) => s.classKey === classKey)?.room ?? "");
  };
  const conflict = edit && tch ? rows.find((r) => r.day === edit.day && r.period === edit.period && r.teacher === tch && r.classKey !== classKey) : undefined;
  const save = () => {
    if (!edit || !subject || !tch) return toast.error("Choose a subject and a teacher");
    if (conflict) return toast.error(`${tch} is already teaching ${conflict.classKey} in this period`);
    if (edit.entry) C.timetable.update(edit.entry.id, { subject, teacher: tch, room });
    else C.timetable.create({ id: `tt_${classKey.replace(/\W/g, "")}_${edit.day}_${edit.period}`, classKey, day: edit.day, period: edit.period, subject, teacher: tch, room });
    toast.success("Timetable updated", { description: `${classKey} · ${edit.day} P${edit.period} · ${subject}` });
    setEdit(null);
  };
  const clear = () => { if (edit?.entry) { C.timetable.remove(edit.entry.id); toast.success("Slot cleared"); } setEdit(null); };

  return (
    <div className="space-y-5">
      <PageHeader title={title} description={description} extra={
        <>
          <Segmented value={mode} onChange={setMode} options={[{ value: "class", label: "By class" }, { value: "teacher", label: "By teacher" }]} />
          {mode === "class"
            ? <div className="w-[160px]"><SelectField id="tt-class" value={classKey} onChange={setClassKey} options={keys.map((k) => ({ value: k, label: k }))} /></div>
            : <div className="w-[200px]"><SelectField id="tt-teacher" value={teacher} onChange={setTeacher} options={teachers.map((k) => ({ value: k, label: k }))} /></div>}
        </>
      } />
      <Panel className="p-3 sm:p-4"><TimetableGrid entries={entries} show={mode === "class" ? "teacher" : "class"} onCell={open} /></Panel>
      <p className="text-[12px] text-muted-foreground">{entries.length} of 35 periods scheduled · {mode === "teacher" ? `${teacher} teaches ${entries.length} periods a week` : "Weekly pattern repeats Monday to Friday."}</p>
      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{edit?.entry ? "Edit period" : "Add period"}: {classKey}</DialogTitle><DialogDescription>{edit?.day} · Period {edit?.period} · {PERIODS[(edit?.period ?? 1) - 1].time}</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <Field id="tt-sub" label="Subject" required><SelectField id="tt-sub" value={subject} onChange={setSubject} options={subjects.map((s) => ({ value: s.name, label: s.name }))} /></Field>
            <Field id="tt-t" label="Teacher" required error={conflict ? `${tch} is teaching ${conflict.classKey} (${conflict.subject}) at this time` : undefined}><SelectField id="tt-t" value={tch} onChange={setTch} options={teachers.map((t) => ({ value: t, label: t }))} invalid={!!conflict} /></Field>
            <Field id="tt-r" label="Room"><Input id="tt-r" value={room} onChange={(e) => setRoom(e.target.value)} className="h-9 text-[13px]" /></Field>
          </div>
          <div className="flex justify-between gap-2 pt-2">
            <div>{edit?.entry && <ToolButton variant="danger" onClick={clear}>Clear slot</ToolButton>}</div>
            <div className="flex gap-2"><ToolButton onClick={() => setEdit(null)}>Cancel</ToolButton><ToolButton variant="primary" onClick={save}>Save</ToolButton></div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
