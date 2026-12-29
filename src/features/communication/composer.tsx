"use client";

import * as React from "react";
import { Clock, Mail, MessageCircle, Send, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { C } from "@/data/collections";
import { useCollection } from "@/lib/store";
import type { MessageLog } from "@/data/comms";
import { CLASS_NAMES } from "@/data/institution";
import { TODAY } from "@/data/seed-utils";
import { cn, formatDateTime } from "@/lib/utils";
import { PageHeader, Panel, PanelHeader, Pill, StatusBadge, ToolButton } from "@/components/erp/primitives";
import { Field, SelectField } from "@/components/erp/fields";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Channel = MessageLog["channel"];
const META: Record<Channel, { icon: React.ComponentType<{ className?: string }>; limit: number; tone: string }> = { Email: { icon: Mail, limit: 5000, tone: "bg-info/12 text-info" }, SMS: { icon: Smartphone, limit: 480, tone: "bg-success/12 text-success" }, WhatsApp: { icon: MessageCircle, limit: 1000, tone: "bg-[#25d366]/15 text-[#128c4a]" } };

export function Composer({ channel, sender = "Neha Kapoor" }: { channel: Channel; sender?: string }) {
  const { rows: log } = useCollection(C.messages);
  const { rows: templates } = useCollection(C.templates);
  const { rows: students } = useCollection(C.students);
  const { rows: parents } = useCollection(C.parents);
  const { rows: emps } = useCollection(C.employees);
  const [audience, setAudience] = React.useState("All parents");
  const [subject, setSubject] = React.useState("");
  const [body, setBody] = React.useState("");
  const [when, setWhen] = React.useState("now");
  const [date, setDate] = React.useState(TODAY);
  const [err, setErr] = React.useState<Record<string, string>>({});
  const audiences = ["All parents", "All students", "All teachers", "All staff", "Parents with pending fees", ...CLASS_NAMES.map((c) => `Parents of ${c}`)];
  const count = (a: string) => a === "All parents" ? parents.length : a === "All students" ? students.length : a === "All teachers" ? emps.filter((e) => e.category === "Teaching").length : a === "All staff" ? emps.length : a === "Parents with pending fees" ? new Set(C.invoices.getAll().filter((i) => i.balance > 0).map((i) => students.find((s) => s.id === i.studentId)?.parentId)).size : new Set(students.filter((s) => s.className === a.replace("Parents of ", "")).map((s) => s.parentId)).size;
  const n = count(audience);
  const M = META[channel]; const Icon = M.icon;
  const myTemplates = templates.filter((t) => t.channel === channel);
  const history = log.filter((m) => m.channel === channel).sort((a, b) => b.sentAt.localeCompare(a.sentAt));

  const send = () => {
    const e: Record<string, string> = {};
    if (channel === "Email" && !subject.trim()) e.subject = "Subject is required";
    if (!body.trim()) e.body = "Message cannot be empty"; else if (body.length > M.limit) e.body = `Too long (max ${M.limit} characters)`;
    if (when === "later" && date <= TODAY) e.date = "Pick a future date";
    setErr(e); if (Object.keys(e).length) return;
    C.messages.create({ channel, subject: subject.trim() || body.trim().slice(0, 40), body: body.trim(), audience, recipients: n, sentBy: sender, sentAt: when === "now" ? `${TODAY}T12:00:00` : `${date}T09:00:00`, deliveredPct: when === "now" ? 96 : 0, status: when === "now" ? "Sent" : "Scheduled" });
    toast.success(when === "now" ? `${channel} sent to ${n} recipients` : `${channel} scheduled for ${date}`, { description: "Simulated: no real message is delivered in this POC." });
    setBody(""); setSubject("");
  };

  return (
    <div className="space-y-5">
      <PageHeader title={channel === "Email" ? "Email" : channel === "SMS" ? "SMS" : "WhatsApp"} description={`Compose and track ${channel} messages to parents, students and staff. Delivery is simulated.`} />
      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <Panel>
          <PanelHeader title="Compose message" action={<span className={cn("inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[11.5px] font-medium", M.tone)}><Icon className="h-3 w-3" />{channel}</span>} />
          <div className="space-y-4 p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="cm-aud" label="Audience" help={`${n} recipients`}><SelectField id="cm-aud" value={audience} onChange={setAudience} options={audiences.map((a) => ({ value: a, label: a }))} /></Field>
              <Field id="cm-tpl" label="Template"><SelectField id="cm-tpl" value="" onChange={(v) => { const t = myTemplates.find((x) => x.id === v); if (t) { setBody(t.body); if (channel === "Email") setSubject(t.name); } }} options={myTemplates.map((t) => ({ value: t.id, label: t.name }))} placeholder="Insert a template…" /></Field>
            </div>
            {channel === "Email" && <Field id="cm-sub" label="Subject" required error={err.subject}><Input id="cm-sub" value={subject} onChange={(e) => setSubject(e.target.value)} aria-invalid={!!err.subject} className="h-9 text-[13px]" /></Field>}
            <Field id="cm-body" label="Message" required error={err.body} help={`${body.length} / ${M.limit}${channel === "SMS" ? ` · ${Math.max(1, Math.ceil(body.length / 160))} SMS part(s)` : ""} · variables: {parent} {student} {date} {amount}`}><Textarea id="cm-body" rows={channel === "Email" ? 9 : 5} value={body} onChange={(e) => setBody(e.target.value)} aria-invalid={!!err.body} className="text-[13px]" /></Field>
            <div className="flex flex-wrap items-end gap-3">
              <Field id="cm-when" label="Send"><SelectField id="cm-when" value={when} onChange={setWhen} options={[{ value: "now", label: "Send now" }, { value: "later", label: "Schedule for later" }]} /></Field>
              {when === "later" && <Field id="cm-date" label="Date" error={err.date}><Input id="cm-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="h-9 text-[13px]" /></Field>}
              <ToolButton variant="primary" icon={when === "now" ? Send : Clock} className="ml-auto" onClick={send}>{when === "now" ? "Send message" : "Schedule"}</ToolButton>
            </div>
          </div>
        </Panel>
        <Panel className="h-fit">
          <PanelHeader title="Preview" />
          <div className="bg-surface-muted/50 p-5">
            {channel === "Email" ? (
              <div className="rounded-xl border border-border bg-surface p-4 text-[12.5px]"><div className="text-[11px] text-muted-foreground">From: {sender} &lt;office@mvu.edu.in&gt;</div><div className="mt-0.5 text-[11px] text-muted-foreground">To: {audience}</div><div className="mt-2 border-t border-border pt-2 text-[13.5px] font-semibold">{subject || "(no subject)"}</div><p className="mt-2 whitespace-pre-wrap">{body || "Your message will appear here."}</p></div>
            ) : (
              <div className="mx-auto max-w-[280px]"><div className="mb-2 text-center text-[10.5px] text-muted-foreground">Meridian Valley University</div><div className={cn("rounded-2xl rounded-tl-sm px-3.5 py-2.5 text-[12.5px] shadow-xs", channel === "WhatsApp" ? "bg-[#dcf8c6]" : "bg-surface border border-border")}><p className="whitespace-pre-wrap">{body || "Your message will appear here."}</p><div className="mt-1 text-right text-[10px] text-muted-foreground">12:00 {channel === "WhatsApp" && "✓✓"}</div></div></div>
            )}
          </div>
        </Panel>
      </div>
      <Panel>
        <PanelHeader title={`${channel} history`} description={`${history.length} messages`} />
        <ul className="divide-y divide-border">{history.map((m) => (
          <li key={m.id} className="flex flex-wrap items-center gap-3 px-5 py-3 text-[13px]"><div className="min-w-0 flex-1"><div className="truncate font-medium">{m.subject}</div><div className="truncate text-[11.5px] text-muted-foreground">{m.audience} · {m.recipients} recipients · {m.sentBy}</div></div><span className="num text-[11.5px] text-muted-foreground">{formatDateTime(m.sentAt)}</span>{m.status === "Sent" && <Pill tone="neutral" dot={false}>{m.deliveredPct}% delivered</Pill>}<StatusBadge value={m.status} /></li>
        ))}{history.length === 0 && <li className="p-8 text-center text-[13px] text-muted-foreground">No messages yet.</li>}</ul>
      </Panel>
    </div>
  );
}
