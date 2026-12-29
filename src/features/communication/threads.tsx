"use client";

import * as React from "react";
import { CheckCircle2, MessageSquarePlus, Send } from "lucide-react";
import { toast } from "sonner";
import { C } from "@/data/collections";
import { useCollection } from "@/lib/store";
import type { PtThread } from "@/data/comms";
import { cn, formatDateTime } from "@/lib/utils";
import { EmptyState, InitialAvatar, Panel, StatusBadge, ToolButton } from "@/components/erp/primitives";
import { Field, SelectField } from "@/components/erp/fields";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/** Parent-teacher conversation UI. `as` decides which side the signed-in user speaks as. */
export function ThreadView({ filter, as, defaultParentId, canCreate = true }: { filter?: (t: PtThread) => boolean; as: "Parent" | "Teacher"; defaultParentId?: string; canCreate?: boolean }) {
  const { rows } = useCollection(C.ptThreads);
  const { rows: parents } = useCollection(C.parents);
  const { rows: students } = useCollection(C.students);
  const { rows: emps } = useCollection(C.employees);
  const list = rows.filter((t) => (filter ? filter(t) : true)).sort((a, b) => b.lastAt.localeCompare(a.lastAt));
  const [id, setId] = React.useState<string | null>(null);
  const cur = list.find((t) => t.id === (id ?? list[0]?.id));
  const [text, setText] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [f, setF] = React.useState({ parentId: defaultParentId ?? "", student: "", teacher: "", subject: "", text: "" });
  const [err, setErr] = React.useState<Record<string, string>>({});
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => { ref.current?.scrollTo({ top: ref.current.scrollHeight }); }, [cur?.messages.length, cur?.id]);

  const send = () => {
    if (!cur || !text.trim()) return;
    const at = new Date("2026-12-29T12:00:00").toISOString().slice(0, 19);
    C.ptThreads.update(cur.id, { messages: [...cur.messages, { from: as, text: text.trim(), at }], lastAt: at, status: as === "Teacher" ? "Open" : "Awaiting Reply" });
    setText("");
    toast.success("Message sent");
  };
  const create = () => {
    const e: Record<string, string> = {};
    if (!f.parentId) e.parentId = "Select a parent"; if (!f.teacher) e.teacher = "Select a teacher"; if (!f.subject.trim()) e.subject = "Add a subject"; if (!f.text.trim()) e.text = "Write a message";
    setErr(e); if (Object.keys(e).length) return;
    const p = parents.find((x) => x.id === f.parentId)!;
    const at = "2026-12-29T12:00:00";
    const t = C.ptThreads.create({ parentId: p.id, parent: p.name, student: f.student || "—", teacher: f.teacher, subject: f.subject.trim(), status: "Awaiting Reply", lastAt: at, messages: [{ from: as, text: f.text.trim(), at }] });
    setOpen(false); setId(t.id); setF({ ...f, subject: "", text: "" });
    toast.success("Conversation started");
  };
  const kids = students.filter((s) => s.parentId === f.parentId);
  const teachers = emps.filter((e) => e.category === "Teaching").map((e) => ({ value: e.name, label: e.name }));

  return (
    <div className="grid h-[640px] gap-0 overflow-hidden rounded-xl border border-border bg-surface lg:grid-cols-[320px_1fr]">
      <div className="flex min-h-0 flex-col border-b border-border lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between border-b border-border px-4 py-3"><div className="text-[13.5px] font-semibold">Conversations</div>{canCreate && <ToolButton icon={MessageSquarePlus} onClick={() => setOpen(true)}>New</ToolButton>}</div>
        <ul className="min-h-0 flex-1 divide-y divide-border overflow-y-auto">
          {list.length === 0 && <li className="p-6 text-center text-[13px] text-muted-foreground">No conversations yet.</li>}
          {list.map((t) => { const other = as === "Parent" ? t.teacher : t.parent; return (
            <li key={t.id}><button type="button" onClick={() => setId(t.id)} className={cn("flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-surface-muted", cur?.id === t.id && "bg-accent/60")}>
              <InitialAvatar name={other} size={34} />
              <span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2"><span className="truncate text-[13px] font-medium">{other}</span><span className="shrink-0 text-[10.5px] text-muted-foreground">{formatDateTime(t.lastAt).split(",")[0]}</span></span><span className="block truncate text-[12px]">{t.subject}</span><span className="block truncate text-[11.5px] text-muted-foreground">{t.messages[t.messages.length - 1]?.text}</span></span>
            </button></li>
          ); })}
        </ul>
      </div>
      <div className="flex min-h-0 flex-col">
        {!cur ? <EmptyState title="Select a conversation" /> : (
          <>
            <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3"><div className="min-w-0"><div className="truncate text-[14px] font-semibold">{cur.subject}</div><div className="truncate text-[12px] text-muted-foreground">{cur.parent} ↔ {cur.teacher} · {cur.student}</div></div><div className="flex items-center gap-2"><StatusBadge value={cur.status} />{cur.status !== "Resolved" && <ToolButton icon={CheckCircle2} onClick={() => { C.ptThreads.update(cur.id, { status: "Resolved" }); toast.success("Marked as resolved"); }}>Resolve</ToolButton>}</div></div>
            <div ref={ref} className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-surface-muted/40 p-5">
              {cur.messages.map((m, i) => { const mine = m.from === as; return (
                <div key={i} className={cn("flex", mine ? "justify-end" : "justify-start")}><div className={cn("max-w-[78%] rounded-2xl px-3.5 py-2 text-[13px]", mine ? "rounded-br-sm bg-foreground text-background" : "rounded-bl-sm border border-border bg-surface")}><div>{m.text}</div><div className={cn("mt-1 text-[10px]", mine ? "text-background/60" : "text-muted-foreground")}>{m.from} · {formatDateTime(m.at)}</div></div></div>
              ); })}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-end gap-2 border-t border-border p-3">
              <Textarea aria-label="Write a message" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} rows={2} placeholder="Write a message… (Enter to send)" className="min-h-0 flex-1 resize-none text-[13px]" />
              <ToolButton type="submit" variant="primary" icon={Send} disabled={!text.trim()}>Send</ToolButton>
            </form>
          </>
        )}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent><DialogHeader><DialogTitle>New conversation</DialogTitle><DialogDescription>Start a message thread between a parent and a teacher.</DialogDescription></DialogHeader>
          <div className="space-y-4">
            {as === "Teacher" && <Field id="nt-p" label="Parent" required error={err.parentId}><SelectField id="nt-p" value={f.parentId} onChange={(v) => setF({ ...f, parentId: v, student: "" })} options={parents.map((p) => ({ value: p.id, label: `${p.name} (${p.phone})` }))} invalid={!!err.parentId} /></Field>}
            {kids.length > 0 && <Field id="nt-s" label="Regarding student"><SelectField id="nt-s" value={f.student} onChange={(v) => setF({ ...f, student: v })} options={kids.map((k) => ({ value: `${k.name} (${k.classKey.replace("Class ", "")})`, label: `${k.name} · ${k.classKey}` }))} /></Field>}
            <Field id="nt-t" label="Teacher" required error={err.teacher}><SelectField id="nt-t" value={f.teacher} onChange={(v) => setF({ ...f, teacher: v })} options={teachers} invalid={!!err.teacher} /></Field>
            <Field id="nt-sub" label="Subject" required error={err.subject}><Input id="nt-sub" value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} className="h-9 text-[13px]" aria-invalid={!!err.subject} /></Field>
            <Field id="nt-m" label="Message" required error={err.text}><Textarea id="nt-m" rows={3} value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} className="text-[13px]" aria-invalid={!!err.text} /></Field>
          </div>
          <div className="flex justify-end gap-2"><ToolButton onClick={() => setOpen(false)}>Cancel</ToolButton><ToolButton variant="primary" icon={Send} onClick={create}>Send</ToolButton></div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
export { Panel };
