"use client";

import * as React from "react";
import { BookOpen, CornerDownLeft, Download } from "lucide-react";
import { toast } from "sonner";
import { C } from "@/data/collections";
import { useCollection } from "@/lib/store";
import { FINE_PER_DAY, type Author, type Book, type BookCategory, type BookIssue } from "@/data/operations";
import { TODAY, addDays } from "@/data/seed-utils";
import { downloadCsv, formatCurrency, formatDate, sum } from "@/lib/utils";
import { EmptyState, PageHeader, Panel, PanelHeader, PersonCell, Pill, Segmented, StatStrip, StatusBadge, ToolButton } from "@/components/erp/primitives";
import { col } from "@/components/erp/resource-view";
import type { ResourceConfig } from "@/components/erp/types";
import { BarsChart, Donut, Legend, SERIES } from "@/components/erp/charts";
import { Field, SelectField } from "@/components/erp/fields";
import { Input } from "@/components/ui/input";
import { Resource } from "../shared";
import type { ModuleImpl } from "../types";

const daysLate = (due: string, to = TODAY) => Math.max(0, Math.round((new Date(to).getTime() - new Date(due).getTime()) / 86400000));
export const liveFine = (r: BookIssue) => (r.returnDate ? daysLate(r.dueDate, r.returnDate) : daysLate(r.dueDate)) * FINE_PER_DAY;

const booksConfig: ResourceConfig<Book> = {
  key: "books", title: "Book Inventory", singular: "Book", source: C.books, description: "Catalogue of all titles with copies and shelf locations.", searchFields: ["title", "author", "isbn", "accessionNo", "category"],
  filters: [{ key: "category", label: "Category" }, { key: "publisher", label: "Publisher" }],
  tabs: [{ label: "All", where: () => true }, { label: "Available", where: (b) => b.available > 0 }, { label: "All issued", where: (b) => b.available === 0 }],
  stats: (rows) => [{ label: "Titles", value: rows.length }, { label: "Total copies", value: sum(rows.map((r) => r.copies)) }, { label: "On loan", value: sum(rows.map((r) => r.copies - r.available)) }, { label: "Collection value", value: formatCurrency(sum(rows.map((r) => r.copies * r.price))) }],
  columns: [col.text("title", "Title", { cell: (r) => <div><div className="font-medium">{r.title}</div><div className="text-[11.5px] text-muted-foreground">{r.author}</div></div> }), col.text("category", "Category", { hideBelow: "md", cell: (r) => <Pill dot={false}>{r.category}</Pill> }), col.text("accessionNo", "Acc. no.", { hideBelow: "lg" }), col.text("shelf", "Shelf", { hideBelow: "lg" }), col.num("copies", "Copies", { hideBelow: "md" }), col.text("available", "Available", { sortValue: (r) => r.available, cell: (r) => <Pill tone={r.available === 0 ? "danger" : r.available <= 1 ? "warning" : "success"}>{r.available} / {r.copies}</Pill> })],
  fields: [{ name: "title", label: "Title", required: true, full: true }, { name: "author", label: "Author", required: true }, { name: "category", label: "Category", type: "select", options: () => C.bookCategories.getAll().map((c) => c.name), required: true }, { name: "isbn", label: "ISBN", required: true, pattern: /^[\d-]{10,17}$/, patternMessage: "Digits and hyphens only" }, { name: "publisher", label: "Publisher", required: true }, { name: "copies", label: "Copies", type: "number", min: 1, max: 99, required: true }, { name: "shelf", label: "Shelf", required: true, placeholder: "A-4" }, { name: "price", label: "Price (₹)", type: "currency", min: 0 }],
  defaults: () => ({ copies: 1, price: 399 }),
  prepare: (v, mode, ex, all) => mode === "create" ? { accessionNo: `LIB-${1001 + all.length}`, available: Number(v.copies) } : { available: Math.max(0, Number(v.copies) - ((ex?.copies ?? 0) - (ex?.available ?? 0))) },
};

const categoriesConfig: ResourceConfig<BookCategory> = {
  key: "book-categories", title: "Book Categories", singular: "Category", source: C.bookCategories, description: "Subject areas used to organise the library.", searchFields: ["name", "code", "description"],
  columns: [col.text("name", "Category", { cell: (r) => <PersonCell name={r.name} sub={r.code} size={28} /> }), col.text("description", "Description", { hideBelow: "md" }), col.num("titles", "Titles")],
  fields: [{ name: "name", label: "Category name", required: true }, { name: "code", label: "Code", required: true, maxLength: 4 }, { name: "titles", label: "Titles", type: "number", min: 0, default: 0 }, { name: "description", label: "Description", type: "textarea" }],
};
const authorsConfig: ResourceConfig<Author> = {
  key: "authors", title: "Authors", singular: "Author", source: C.authors, description: "Authors represented in the collection.", searchFields: ["name", "country", "genre"], filters: [{ key: "country", label: "Country" }, { key: "genre", label: "Genre" }],
  columns: [col.text("name", "Author", { cell: (r) => <PersonCell name={r.name} size={28} /> }), col.text("country", "Country", { hideBelow: "md" }), col.text("genre", "Main genre"), col.num("titles", "Titles")],
  fields: [{ name: "name", label: "Author name", required: true }, { name: "country", label: "Country", required: true }, { name: "genre", label: "Main genre", required: true }, { name: "titles", label: "Titles held", type: "number", min: 0, default: 1 }],
};

function Circulation() {
  const { rows: books } = useCollection(C.books);
  const { rows: issues } = useCollection(C.bookIssues);
  const { rows: students } = useCollection(C.students);
  const { rows: emps } = useCollection(C.employees);
  const [tab, setTab] = React.useState("issue");
  const [type, setType] = React.useState("Student");
  const [member, setMember] = React.useState("");
  const [bookId, setBookId] = React.useState("");
  const [due, setDue] = React.useState(addDays(TODAY, 14));
  const [err, setErr] = React.useState<Record<string, string>>({});
  const [q, setQ] = React.useState("");
  const members = type === "Student" ? students.map((s) => ({ value: s.id, label: `${s.name} · ${s.classKey}` })) : emps.map((e) => ({ value: e.id, label: `${e.name} · ${e.designation}` }));
  const avail = books.filter((b) => b.available > 0).map((b) => ({ value: b.id, label: `${b.title} (${b.available} left)` }));
  const open = issues.filter((i) => i.status !== "Returned");

  const issue = () => {
    const e: Record<string, string> = {};
    if (!member) e.member = "Select a member"; if (!bookId) e.book = "Select a book";
    if (due <= TODAY) e.due = "Due date must be in the future";
    const held = open.filter((i) => i.memberId === member).length;
    if (member && held >= 3) e.member = "This member already holds 3 books";
    setErr(e);
    if (Object.keys(e).length) return;
    const b = books.find((x) => x.id === bookId)!; const m = members.find((x) => x.value === member)!;
    C.bookIssues.create({ bookId, bookTitle: b.title, memberId: member, memberName: m.label.split(" · ")[0], memberType: type as BookIssue["memberType"], issueDate: TODAY, dueDate: due, returnDate: "", fine: 0, status: "Issued" });
    C.books.update(bookId, { available: b.available - 1 });
    toast.success(`Issued “${b.title}”`, { description: `${m.label.split(" · ")[0]} · due ${formatDate(due)}` });
    setBookId(""); setMember("");
  };
  const ret = (i: BookIssue) => {
    const fine = daysLate(i.dueDate) * FINE_PER_DAY;
    C.bookIssues.update(i.id, { status: "Returned", returnDate: TODAY, fine });
    const b = C.books.getAll().find((x) => x.id === i.bookId);
    if (b) C.books.update(b.id, { available: Math.min(b.copies, b.available + 1) });
    toast.success(`Returned “${i.bookTitle}”`, { description: fine ? `Fine due: ${formatCurrency(fine)}` : "No fine, returned on time." });
  };
  const list = open.filter((i) => `${i.bookTitle} ${i.memberName}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="space-y-5">
      <PageHeader title="Issue & Return" description={`Circulation desk. Fine is ₹${FINE_PER_DAY} per day after the due date.`} />
      <StatStrip items={[{ label: "Currently issued", value: open.length }, { label: "Overdue", value: open.filter((i) => i.dueDate < TODAY).length }, { label: "Accrued fines", value: formatCurrency(sum(open.map(liveFine))) }, { label: "Returned this session", value: issues.filter((i) => i.status === "Returned").length }]} />
      <Segmented value={tab} onChange={setTab} options={[{ value: "issue", label: "Issue book" }, { value: "return", label: "Return book", count: open.length }]} />
      {tab === "issue" ? (
        <Panel>
          <PanelHeader title="Issue a book" description="Maximum 3 books per member." />
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <Field id="lb-type" label="Member type"><SelectField id="lb-type" value={type} onChange={(v) => { setType(v); setMember(""); }} options={["Student", "Staff"].map((x) => ({ value: x, label: x }))} /></Field>
            <Field id="lb-mem" label="Member" required error={err.member}><SelectField id="lb-mem" value={member} onChange={setMember} options={members} placeholder="Search & select" invalid={!!err.member} /></Field>
            <Field id="lb-book" label="Book" required error={err.book}><SelectField id="lb-book" value={bookId} onChange={setBookId} options={avail} placeholder="Choose an available book" invalid={!!err.book} /></Field>
            <Field id="lb-due" label="Due date" required error={err.due}><Input id="lb-due" type="date" value={due} onChange={(e) => setDue(e.target.value)} className="h-9 text-[13px]" aria-invalid={!!err.due} /></Field>
            <div className="sm:col-span-2 flex justify-end"><ToolButton variant="primary" icon={BookOpen} onClick={issue}>Issue book</ToolButton></div>
          </div>
        </Panel>
      ) : (
        <Panel>
          <div className="border-b border-border p-3"><input aria-label="Search issued books" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by title or member…" className="h-9 w-full max-w-xs rounded-md border border-input bg-transparent px-3 text-[13px] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" /></div>
          {list.length === 0 ? <EmptyState title="Nothing to return" /> : <ul className="divide-y divide-border">{list.map((i) => (
            <li key={i.id} className="flex flex-wrap items-center gap-3 px-5 py-3"><div className="min-w-0 flex-1"><div className="truncate text-[13px] font-medium">{i.bookTitle}</div><div className="text-[11.5px] text-muted-foreground">{i.memberName} ({i.memberType}) · issued {formatDate(i.issueDate)} · due {formatDate(i.dueDate)}</div></div>{liveFine(i) > 0 && <Pill tone="danger">Fine {formatCurrency(liveFine(i))}</Pill>}<StatusBadge value={i.dueDate < TODAY ? "Overdue" : "Issued"} /><ToolButton icon={CornerDownLeft} onClick={() => ret(i)}>Return</ToolButton></li>
          ))}</ul>}
        </Panel>
      )}
    </div>
  );
}

const finesConfig: ResourceConfig<BookIssue> = {
  key: "library-fines", title: "Due Dates & Fines", singular: "Loan", source: C.bookIssues, description: "Track due dates and fines (₹2 per day after due date).", searchFields: ["bookTitle", "memberName"], filters: [{ key: "memberType", label: "Member type" }],
  tabs: [{ label: "Overdue", where: (r) => r.status !== "Returned" && r.dueDate < TODAY }, { label: "Due this week", where: (r) => r.status !== "Returned" && r.dueDate >= TODAY && r.dueDate <= addDays(TODAY, 7) }, { label: "With fines", where: (r) => liveFine(r) > 0 }, { label: "All loans", where: () => true }],
  allowCreate: false, allowDelete: false, initialSort: { key: "dueDate", dir: "asc" },
  statusKey: "status", statusOptions: ["Issued", "Overdue", "Returned"],
  columns: [col.text("bookTitle", "Book", { cell: (r) => <div><div className="font-medium">{r.bookTitle}</div><div className="text-[11.5px] text-muted-foreground">{r.memberName} · {r.memberType}</div></div> }), col.date("issueDate", "Issued", { hideBelow: "md" }), col.date("dueDate", "Due"), col.text("fine", "Fine", { sortValue: (r) => liveFine(r), cell: (r) => liveFine(r) ? <span className="num font-medium text-destructive">{formatCurrency(liveFine(r))}</span> : <span className="text-muted-foreground">—</span> }), col.status("status")],
  fields: [{ name: "dueDate", label: "Due date", type: "date", required: true }, { name: "status", label: "Status", type: "select", options: ["Issued", "Overdue", "Returned"], required: true }],
};

function Reports() {
  const { rows: issues } = useCollection(C.bookIssues);
  const { rows: books } = useCollection(C.books);
  const byCat = [...new Set(books.map((b) => b.category))].map((c) => ({ category: c, issues: issues.filter((i) => books.find((b) => b.id === i.bookId)?.category === c).length })).filter((x) => x.issues).sort((a, b) => b.issues - a.issues);
  const top = Object.entries(issues.reduce<Record<string, number>>((a, i) => ({ ...a, [i.bookTitle]: (a[i.bookTitle] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const mt = [{ name: "Student", value: issues.filter((i) => i.memberType === "Student").length, color: SERIES[0] }, { name: "Staff", value: issues.filter((i) => i.memberType === "Staff").length, color: SERIES[1] }];
  return (
    <div className="space-y-5">
      <PageHeader title="Library Reports" description="Circulation patterns and fines." actions={[{ label: "Export loans", icon: Download, onClick: () => downloadCsv("library-loans.csv", issues.map((i) => ({ Book: i.bookTitle, Member: i.memberName, Issued: i.issueDate, Due: i.dueDate, Returned: i.returnDate, Fine: liveFine(i) }))) }]} />
      <StatStrip items={[{ label: "Total loans", value: issues.length }, { label: "Fines collected + accrued", value: formatCurrency(sum(issues.map(liveFine))) }, { label: "Titles", value: books.length }, { label: "Utilisation", value: `${Math.round((sum(books.map((b) => b.copies - b.available)) / Math.max(1, sum(books.map((b) => b.copies)))) * 100)}%`, foot: "Copies on loan" }]} />
      <div className="grid gap-5 lg:grid-cols-3">
        <Panel className="lg:col-span-2"><PanelHeader title="Loans by category" /><div className="p-4"><BarsChart data={byCat} xKey="category" series={[{ key: "issues", label: "Loans" }]} /></div></Panel>
        <Panel><PanelHeader title="Members" /><div className="space-y-3 p-4"><Donut data={mt} /><Legend items={mt.map((m) => ({ label: m.name, color: m.color, value: m.value }))} /></div></Panel>
      </div>
      <Panel><PanelHeader title="Most borrowed" /><ul className="divide-y divide-border">{top.map(([t, n]) => <li key={t} className="flex justify-between px-5 py-2.5 text-[13px]"><span>{t}</span><span className="num text-muted-foreground">{n} loans</span></li>)}</ul></Panel>
    </div>
  );
}

const impl: ModuleImpl = { books: () => <Resource config={booksConfig} />, categories: () => <Resource config={categoriesConfig} />, authors: () => <Resource config={authorsConfig} />, circulation: Circulation, fines: () => <Resource config={finesConfig} />, reports: Reports };
export default impl;
