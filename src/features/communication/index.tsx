"use client";

import { Check } from "lucide-react";
import { toast } from "sonner";
import { C } from "@/data/collections";
import type { Announcement, AppNotification, Notice, SchoolEvent } from "@/data/comms";
import { TODAY } from "@/data/seed-utils";
import { formatDateTime } from "@/lib/utils";
import { PageHeader, Pill } from "@/components/erp/primitives";
import { col } from "@/components/erp/resource-view";
import type { ResourceConfig } from "@/components/erp/types";
import { Resource } from "../shared";
import type { ModuleImpl } from "../types";
import { Composer } from "./composer";
import { ThreadView } from "./threads";

export const noticesConfig: ResourceConfig<Notice> = {
  key: "notices", title: "Notices", singular: "Notice", source: C.notices, description: "Official circulars visible in the student, parent and staff portals and on the website.", searchFields: ["title", "body", "audience", "postedBy"],
  filters: [{ key: "category", label: "Category" }, { key: "audience", label: "Audience" }], tabs: [{ label: "All", where: () => true }, { label: "Published", where: (r) => r.status === "Published" }, { label: "Drafts", where: (r) => r.status === "Draft" }, { label: "Archived", where: (r) => r.status === "Archived" }],
  statusKey: "status", statusOptions: ["Published", "Draft", "Archived"], initialSort: { key: "date", dir: "desc" }, formWidth: "lg",
  detail: (r) => <div className="space-y-3 text-[13px]"><div className="flex flex-wrap gap-2"><Pill tone={r.category === "Urgent" ? "danger" : "info"} dot={false}>{r.category}</Pill><Pill dot={false}>For: {r.audience}</Pill></div><p className="whitespace-pre-wrap leading-relaxed">{r.body}</p><p className="text-muted-foreground">Posted by {r.postedBy} on {r.date}</p></div>, detailTitle: (r) => r.title,
  columns: [col.text("title", "Notice", { cell: (r) => <div className="flex items-center gap-2"><div><div className="font-medium">{r.title}</div><div className="text-[11.5px] text-muted-foreground">{r.postedBy} · {r.audience}</div></div>{r.pinned === "Yes" && <Pill tone="brand" dot={false}>Pinned</Pill>}</div> }), col.text("category", "Category", { hideBelow: "md", cell: (r) => <Pill tone={r.category === "Urgent" ? "danger" : "neutral"} dot={false}>{r.category}</Pill> }), col.date("date", "Posted", { hideBelow: "md" }), col.date("expiresOn", "Expires", { hideBelow: "lg" }), col.status("status")],
  fields: [{ name: "title", label: "Title", required: true, full: true, maxLength: 120 }, { name: "category", label: "Category", type: "select", options: ["General", "Academic", "Holiday", "Exam", "Fee", "Event", "Urgent"], required: true }, { name: "audience", label: "Audience", required: true, placeholder: "All / Parents / Class 10" }, { name: "body", label: "Notice text", type: "textarea", required: true, maxLength: 1200 }, { name: "postedBy", label: "Posted by", required: true }, { name: "date", label: "Date", type: "date", required: true }, { name: "expiresOn", label: "Expires on", type: "date", required: true, validate: (v, f) => (String(v) < String(f.date) ? "Expiry is before the posting date" : undefined) }, { name: "pinned", label: "Pin to top", type: "select", options: ["Yes", "No"] }, { name: "status", label: "Status", type: "select", options: ["Published", "Draft", "Archived"], required: true }],
  defaults: () => ({ category: "General", audience: "All", pinned: "No", status: "Draft", date: TODAY, expiresOn: "2027-01-31", postedBy: "Neha Kapoor" }),
};
const announcementsConfig: ResourceConfig<Announcement> = {
  key: "announcements", title: "Announcements", singular: "Announcement", source: C.announcements, description: "Short broadcasts pushed through the app, SMS, email or WhatsApp.", searchFields: ["title", "message", "audience"], filters: [{ key: "priority", label: "Priority" }, { key: "channel", label: "Channel" }], statusKey: "status", statusOptions: ["Draft", "Scheduled", "Published"], initialSort: { key: "publishOn", dir: "desc" },
  columns: [col.text("title", "Announcement", { cell: (r) => <div><div className="font-medium">{r.title}</div><div className="line-clamp-1 max-w-[380px] text-[11.5px] text-muted-foreground">{r.message}</div></div> }), col.text("priority", "Priority", { cell: (r) => <Pill tone={r.priority === "Urgent" ? "danger" : r.priority === "High" ? "warning" : "neutral"}>{r.priority}</Pill> }), col.text("channel", "Channel", { hideBelow: "md" }), col.text("audience", "Audience", { hideBelow: "lg" }), col.date("publishOn", "Publish", { hideBelow: "md" }), col.status("status")],
  fields: [{ name: "title", label: "Headline", required: true, full: true }, { name: "message", label: "Message", type: "textarea", required: true, maxLength: 300 }, { name: "priority", label: "Priority", type: "select", options: ["Normal", "High", "Urgent"], required: true }, { name: "channel", label: "Channel", type: "select", options: ["App", "Email", "SMS", "WhatsApp"], required: true }, { name: "audience", label: "Audience", required: true }, { name: "publishOn", label: "Publish on", type: "date", required: true }, { name: "status", label: "Status", type: "select", options: ["Draft", "Scheduled", "Published"], required: true }],
  defaults: () => ({ priority: "Normal", channel: "App", status: "Draft", publishOn: TODAY, audience: "All" }),
};
export const eventsConfig: ResourceConfig<SchoolEvent> = {
  key: "events", title: "Events", singular: "Event", source: C.events, description: "School calendar: academic, cultural, sports, holidays and PTMs.", searchFields: ["title", "venue", "organizer", "description"], filters: [{ key: "type", label: "Type" }], tabs: [{ label: "Upcoming", where: (r) => r.status === "Upcoming" || r.status === "Ongoing" }, { label: "Completed", where: (r) => r.status === "Completed" }, { label: "All", where: () => true }],
  statusKey: "status", statusOptions: ["Upcoming", "Ongoing", "Completed", "Cancelled"], initialSort: { key: "date", dir: "asc" }, formWidth: "lg",
  columns: [col.text("title", "Event", { cell: (r) => <div><div className="font-medium">{r.title}</div><div className="text-[11.5px] text-muted-foreground">{r.venue} · {r.audience}</div></div> }), col.text("type", "Type", { hideBelow: "md", cell: (r) => <Pill dot={false}>{r.type}</Pill> }), col.date("date", "Date"), col.text("time", "Time", { hideBelow: "lg" }), col.text("organizer", "Organizer", { hideBelow: "lg" }), col.status("status")],
  fields: [{ name: "title", label: "Event title", required: true, full: true }, { name: "type", label: "Type", type: "select", options: ["Academic", "Cultural", "Sports", "Holiday", "PTM", "Exam", "Workshop"], required: true }, { name: "venue", label: "Venue", required: true }, { name: "date", label: "Start date", type: "date", required: true }, { name: "endDate", label: "End date", type: "date", required: true, validate: (v, f) => (String(v) < String(f.date) ? "End date is before start date" : undefined) }, { name: "time", label: "Time", required: true, placeholder: "10:00 AM" }, { name: "audience", label: "Audience", required: true }, { name: "organizer", label: "Organizer", required: true }, { name: "description", label: "Description", type: "textarea" }, { name: "status", label: "Status", type: "select", options: ["Upcoming", "Ongoing", "Completed", "Cancelled"], required: true }],
  defaults: () => ({ type: "Academic", status: "Upcoming", date: TODAY, endDate: TODAY, audience: "All" }),
};
const notificationsConfig: ResourceConfig<AppNotification> = {
  key: "notifications", title: "Notification Center", singular: "Notification", source: C.notifications, description: "System and module alerts delivered to administrators.", searchFields: ["title", "body", "module"], filters: [{ key: "module", label: "Module" }, { key: "type", label: "Severity" }], tabs: [{ label: "All", where: () => true }, { label: "Unread", where: (r) => !r.read }],
  initialSort: { key: "time", dir: "desc" }, createLabel: "New notification", detail: undefined,
  columns: [col.text("title", "Notification", { cell: (r) => <div className="flex items-start gap-2.5"><span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${r.read ? "bg-border-strong" : "bg-[#ff5500]"}`} /><div><div className={r.read ? "" : "font-semibold"}>{r.title}</div><div className="line-clamp-1 max-w-[420px] text-[11.5px] text-muted-foreground">{r.body}</div></div></div> }), col.text("module", "Module", { hideBelow: "md" }), col.text("type", "Severity", { hideBelow: "md", cell: (r) => <Pill tone={r.type === "danger" ? "danger" : r.type === "warning" ? "warning" : r.type === "success" ? "success" : "info"}>{r.type}</Pill> }), col.text("time", "Received", { sortValue: (r) => r.time, cell: (r) => <span className="num whitespace-nowrap">{formatDateTime(r.time)}</span> })],
  fields: [{ name: "title", label: "Title", required: true, full: true }, { name: "body", label: "Details", type: "textarea", required: true }, { name: "module", label: "Module", type: "select", options: ["Admissions", "Fees", "HR", "Attendance", "Transport", "Inventory", "Exams", "General"], required: true }, { name: "type", label: "Severity", type: "select", options: ["info", "success", "warning", "danger"], required: true }, { name: "href", label: "Link", required: true, placeholder: "/admin" }],
  defaults: () => ({ type: "info", module: "General", href: "/admin", read: false, time: `${TODAY}T12:00:00` }),
  rowActions: () => [{ label: "Mark as read", icon: Check, hidden: (r) => r.read, onSelect: (r) => { C.notifications.update(r.id, { read: true }); toast.success("Marked as read"); } }],
};

const impl: ModuleImpl = {
  notices: () => <Resource config={noticesConfig} />, announcements: () => <Resource config={announcementsConfig} />, events: () => <Resource config={eventsConfig} />,
  email: () => <Composer channel="Email" />, sms: () => <Composer channel="SMS" />, whatsapp: () => <Composer channel="WhatsApp" />,
  "parent-teacher": () => <div className="space-y-5"><PageHeader title="Parent-Teacher Messages" description="Monitor and take part in conversations between parents and teachers." /><ThreadView as="Teacher" /></div>,
  notifications: () => <Resource config={notificationsConfig} />,
};
export default impl;
