"use client";

import * as React from "react";
import Link from "next/link";
import { Check, ChevronDown, ChevronUp, Copy, ExternalLink, Laptop, Monitor, Plus, Smartphone, Tablet, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { C } from "@/data/collections";
import { useCollection, viewSource } from "@/lib/store";
import { siteSource, useSiteDirty, useSiteDraft, useSiteStatus } from "@/lib/site-store";
import { SITE_THEMES, type HomeSection, type SectionType, type SiteConfig } from "@/data/site";
import { cn, formatDateTime, uid } from "@/lib/utils";
import { EmptyState, PageHeader, Panel, PanelHeader, PersonCell, Pill, Segmented, StatStrip, StatusBadge, ToolButton } from "@/components/erp/primitives";
import { ResourceView, col } from "@/components/erp/resource-view";
import type { ResourceConfig } from "@/components/erp/types";
import { SettingsForm } from "@/components/erp/settings-form";
import { FileDrop } from "@/components/erp/fields";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Artwork } from "@/components/site/artwork";
import { Resource } from "../shared";
import type { ModuleImpl } from "../types";
import { PublishControls, SiteStateBadge, usePublishChecks } from "./publish";
import { ThemeHubPage } from "./theme-hub";
import type { Enquiry } from "@/data/admissions";

type Rec = Record<string, unknown>;
const ART = ["campus", "lab", "library", "stage", "sports", "garden", "classroom"];
const STATUS2 = ["Published", "Draft"];

/* ------------------------------- Overview ------------------------------- */
function Overview() {
  const { draft } = useSiteDraft();
  const { status } = useSiteStatus();
  const dirty = useSiteDirty();
  const { errors, warnings } = usePublishChecks();
  const { rows: enq } = useCollection(C.enquiries);
  const web = enq.filter((e) => e.source === "Website");
  const stats = [
    ["Pages", draft.pages.filter((p) => p.status === "Published").length, `${draft.pages.length} total`, "pages"], ["Programs", draft.programs.filter((p) => p.status === "Published").length, `${draft.programs.length} total`, "programs"],
    ["Faculty", draft.faculty.filter((p) => p.status === "Published").length, "On the website", "faculty"], ["Gallery items", draft.gallery.length, `${new Set(draft.gallery.map((g) => g.category)).size} albums`, "gallery"],
  ] as const;
  return (
    <div className="space-y-5">
      <PageHeader title="Website Overview" description="Manage the public website for Meridian Valley University: content, theme, SEO and publishing." extra={<SiteStateBadge />} actions={[{ label: "Open live site", href: "/site", icon: ExternalLink }, { label: "Preview draft", href: "/admin/frontstore/preview", icon: Laptop }]} />
      <Panel className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="min-w-0"><div className="text-[12px] text-muted-foreground">Live address</div><div className="mt-0.5 font-mono text-[14px] font-medium">{status.liveUrl}</div><div className="mt-3 text-[12.5px] text-muted-foreground">{status.state === "published" ? `Last published ${formatDateTime(status.publishedAt)}` : status.state === "unpublished" ? "The website is offline." : "Never published."}{dirty && status.state === "published" && <span className="ml-2 font-medium text-[oklch(0.55_0.13_70)]">You have unpublished changes.</span>}</div></div>
          <PublishControls />
        </div>
        <div className="mt-5 grid gap-5 border-t border-border pt-5 md:grid-cols-2">
          <div><div className="mb-2 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">Pre-publish checklist</div><ul className="space-y-1.5 text-[13px]">{errors.map((e) => <li key={e} className="text-destructive">✕ {e}</li>)}{warnings.map((w) => <li key={w} className="text-[oklch(0.5_0.12_70)]">! {w}</li>)}{!errors.length && !warnings.length && <li className="text-success">✓ Everything looks good.</li>}</ul></div>
          <div><div className="mb-2 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">Active theme</div><div className="flex items-center gap-3"><div className="w-28 overflow-hidden rounded-lg border border-border" style={{ ["--s-primary" as string]: draft.branding.primary, ["--s-accent" as string]: draft.branding.accent, ["--s-tint" as string]: "#f6f2e6" }}><Artwork kind="campus" rounded="rounded-none" /></div><div><div className="text-[14px] font-semibold">{SITE_THEMES.find((t) => t.id === draft.themeId)?.name}</div><div className="text-[12px] text-muted-foreground">Palette: {SITE_THEMES.find((t) => t.id === draft.themeId)?.palettes.find((p) => p.id === draft.paletteId)?.name ?? "Custom"}</div><Link href="/admin/frontstore/themes" className="text-[12px] font-medium text-[#d94600] hover:underline">Change theme →</Link></div></div></div>
        </div>
      </Panel>
      <StatStrip items={stats.map(([label, value, foot, sec]) => ({ label, value, foot, href: `/admin/frontstore/${sec}` }))} />
      <div className="grid gap-5 lg:grid-cols-3">
        <Panel className="lg:col-span-2"><PanelHeader title="Publishing history" /><ul className="divide-y divide-border">{status.history.map((h) => <li key={h.id} className="flex items-center gap-3 px-5 py-3 text-[13px]"><Pill tone={h.action === "Published" ? "success" : h.action === "Unpublished" ? "neutral" : "warning"}>{h.action}</Pill><div className="min-w-0 flex-1"><div className="truncate">{h.note}</div><div className="text-[11.5px] text-muted-foreground">{h.by} · {formatDateTime(h.at)}</div></div></li>)}</ul></Panel>
        <Panel><PanelHeader title="Website enquiries" action={<Link href="/admin/frontstore/enquiries" className="text-[11.5px] text-muted-foreground hover:text-foreground">View all →</Link>} /><div className="p-5"><div className="num text-[30px] font-semibold">{web.length}</div><div className="text-[12.5px] text-muted-foreground">{web.filter((e) => e.status === "New").length} new from the website form. Submit one from <Link href="/site/inquiry" target="_blank" className="font-medium text-[#d94600] hover:underline">the public inquiry page</Link>.</div></div></Panel>
      </div>
    </div>
  );
}

/* -------------------------------- Pages --------------------------------- */
const pagesConfig: ResourceConfig<SiteConfig["pages"][number]> = {
  key: "site-pages", title: "Website Pages", singular: "Page", description: "Every page of the public website. Draft pages stay hidden until published.", source: siteSource("pages"),
  searchFields: ["title", "slug", "template"], filters: [{ key: "template", label: "Template" }], statusKey: "status", statusOptions: STATUS2,
  columns: [col.text("title", "Page", { cell: (r) => <div><div className="font-medium">{r.title}</div><div className="font-mono text-[11.5px] text-muted-foreground">/site{r.slug === "/" ? "" : r.slug}</div></div> }), col.text("template", "Template", { hideBelow: "md" }), col.text("inMenu", "In menu", { hideBelow: "lg" }), col.date("updatedAt", "Updated", { hideBelow: "md" }), col.status("status")],
  fields: [{ name: "title", label: "Page title", required: true }, { name: "slug", label: "URL slug", required: true, pattern: /^\/[a-z0-9-]*$/, patternMessage: "Start with / and use lowercase letters, numbers, hyphens", validate: (v) => (String(v) !== "/" && String(v).includes("//") ? "Invalid slug" : undefined) }, { name: "template", label: "Template", type: "select", options: ["Home", "About", "Academics", "Programs", "Admissions", "Faculty", "Facilities", "Gallery", "Events", "News", "Contact", "Inquiry Form", "Portal Login", "Custom"], required: true }, { name: "inMenu", label: "Show in menu", type: "select", options: ["Yes", "No"] }, { name: "seoTitle", label: "SEO title", full: true, maxLength: 70 }, { name: "status", label: "Status", type: "select", options: STATUS2, required: true }],
  defaults: () => ({ template: "Custom", inMenu: "No", status: "Draft" }), prepare: () => ({ updatedAt: "2026-12-29" }),
  rowActions: () => [{ label: "Preview", icon: ExternalLink, onSelect: (r) => window.open(`/site${r.slug === "/" ? "" : r.slug}?preview=draft`, "_blank") }],
};

/* -------------------------------- Branding ------------------------------- */
const FONTS = ["Fraunces", "Playfair Display", "Lora", "Nunito", "Plus Jakarta Sans", "Source Sans 3", "Inter"];
function Branding() {
  const { draft, setDraft } = useSiteDraft();
  return (
    <div className="space-y-5">
      <PageHeader title="Branding" description="Name, logo, favicon, colours, typography and corner style used across the website." extra={<SiteStateBadge />} />
      <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
        <SettingsForm<Rec> value={draft.branding as unknown as Rec} onSave={(v) => setDraft((d) => ({ ...d, branding: v as unknown as SiteConfig["branding"], paletteId: "custom" }))} successMessage="Branding saved to draft" footerNote="Saved to draft. Publish to go live."
          groups={[
            { title: "Identity", fields: [{ name: "siteName", label: "Website name", required: true, maxLength: 70 }, { name: "shortName", label: "Short name", required: true, maxLength: 10 }, { name: "tagline", label: "Tagline", maxLength: 120, full: true }, { name: "logoUrl", label: "Logo", type: "image" }, { name: "faviconUrl", label: "Favicon", type: "image" }] },
            { title: "Colours & typography", fields: [{ name: "primary", label: "Primary colour", type: "color", required: true }, { name: "accent", label: "Accent colour", type: "color", required: true }, { name: "headingFont", label: "Heading font", type: "select", options: FONTS }, { name: "bodyFont", label: "Body font", type: "select", options: FONTS }, { name: "radius", label: "Corner style", type: "select", options: [{ value: "sharp", label: "Sharp" }, { value: "soft", label: "Soft" }, { value: "round", label: "Round" }] }] },
          ]} />
        <Panel className="h-fit xl:sticky xl:top-4"><PanelHeader title="Live sample" /><div className="space-y-3 p-5" style={{ ["--s-primary" as string]: draft.branding.primary, ["--s-accent" as string]: draft.branding.accent, ["--s-radius" as string]: { sharp: "2px", soft: "14px", round: "26px" }[draft.branding.radius] } as React.CSSProperties}>
          <div style={{ fontFamily: `"${draft.branding.headingFont}", serif` }} className="text-[22px] font-bold leading-tight">{draft.branding.siteName || "Website name"}</div>
          <p style={{ fontFamily: `"${draft.branding.bodyFont}", sans-serif` }} className="text-[13px] text-muted-foreground">{draft.branding.tagline}</p>
          <div className="flex gap-2"><span style={{ background: draft.branding.primary, borderRadius: "var(--s-radius)" }} className="px-4 py-2 text-[12.5px] font-semibold text-white">Primary</span><span style={{ background: draft.branding.accent, borderRadius: "var(--s-radius)" }} className="px-4 py-2 text-[12.5px] font-semibold text-black">Accent</span></div>
          <div className="aspect-[16/10] overflow-hidden"><Artwork kind="campus" /></div></div></Panel>
      </div>
    </div>
  );
}

function HeaderFooter() {
  const { draft, setDraft } = useSiteDraft();
  return (
    <div className="space-y-6">
      <PageHeader title="Header & Footer" description="Top bar, call-to-action, login link and footer details." extra={<SiteStateBadge />} />
      <SettingsForm<Rec> value={draft.header as unknown as Rec} onSave={(v) => setDraft((d) => ({ ...d, header: v as unknown as SiteConfig["header"] }))} successMessage="Header saved to draft"
        groups={[{ title: "Header", fields: [{ name: "topBar", label: "Show top information bar", type: "select", options: ["Yes", "No"] }, { name: "topBarText", label: "Top bar message", maxLength: 140, full: true, hidden: (f) => f.topBar !== "Yes" }, { name: "sticky", label: "Sticky header", type: "select", options: ["Yes", "No"] }, { name: "showLogin", label: "Show portal login link", type: "select", options: ["Yes", "No"] }, { name: "ctaLabel", label: "Button label", required: true, maxLength: 24 }, { name: "ctaHref", label: "Button link", required: true, type: "url" }] }]} />
      <SettingsForm<Rec> value={draft.footer as unknown as Rec} onSave={(v) => setDraft((d) => ({ ...d, footer: v as unknown as SiteConfig["footer"] }))} successMessage="Footer saved to draft"
        groups={[{ title: "Footer", fields: [{ name: "about", label: "About text", type: "textarea", maxLength: 300, full: true }, { name: "copyright", label: "Copyright line", required: true, full: true }, { name: "newsletter", label: "Newsletter signup", type: "select", options: ["Yes", "No"] }, { name: "facebook", label: "Facebook URL", type: "url" }, { name: "instagram", label: "Instagram URL", type: "url" }, { name: "youtube", label: "YouTube URL", type: "url" }, { name: "x", label: "X (Twitter) URL", type: "url" }] }]} />
    </div>
  );
}

/* --------------------------------- Menus --------------------------------- */
const menusConfig: ResourceConfig<SiteConfig["menus"][number]> = {
  key: "site-menus", title: "Navigation Menus", singular: "Menu item", description: "Links shown in the website header and footer.", source: siteSource("menus"),
  searchFields: ["label", "href"], filters: [{ key: "location", label: "Location" }], tabs: [{ label: "Header", where: (r) => r.location === "Header" }, { label: "Footer", where: (r) => r.location === "Footer" }, { label: "All", where: () => true }], initialSort: { key: "order", dir: "asc" },
  columns: [col.num("order", "#"), col.text("label", "Label", { cell: (r) => <span className="font-medium">{r.label}</span> }), col.text("href", "Link", { cell: (r) => <span className="font-mono text-[12px] text-muted-foreground">{r.href}</span> }), col.text("location", "Location", { hideBelow: "md" }), col.text("visible", "Visible", { cell: (r) => <Pill tone={r.visible === "Yes" ? "success" : "neutral"}>{r.visible === "Yes" ? "Visible" : "Hidden"}</Pill> })],
  fields: [{ name: "label", label: "Label", required: true, maxLength: 28 }, { name: "href", label: "Link", required: true, type: "url", placeholder: "/site/about" }, { name: "location", label: "Location", type: "select", options: ["Header", "Footer"], required: true }, { name: "order", label: "Order", type: "number", min: 1, max: 30, required: true }, { name: "visible", label: "Visible", type: "select", options: ["Yes", "No"] }, { name: "newTab", label: "Open in new tab", type: "select", options: ["Yes", "No"] }],
  defaults: () => ({ location: "Header", visible: "Yes", newTab: "No", order: 20 }), pageSize: 15,
};

/* ----------------------------- Homepage sections -------------------------- */
const TYPE_LABEL: Record<SectionType, string> = { hero: "Hero banner", tour: "Campus tour banner", faq: "FAQ accordion", rankings: "Accreditations & rankings", stats: "Statistics strip", about: "About", programs: "Courses & programs (tabs)", schools: "Schools", placements: "Placements", recruiters: "Recruiter marquee", why: "Why choose us", faculty: "Faculty", testimonials: "Testimonials", events: "Events", news: "News", gallery: "Gallery", scholarships: "Scholarships", cta: "Call to action", contact: "Contact strip" };
function Homepage() {
  const { draft, setDraft } = useSiteDraft();
  const [edit, setEdit] = React.useState<HomeSection | null>(null);
  const [add, setAdd] = React.useState(false);
  const secs = draft.sections;
  const set = (s: HomeSection[]) => setDraft((d) => ({ ...d, sections: s }));
  const move = (i: number, dir: -1 | 1) => { const j = i + dir; if (j < 0 || j >= secs.length) return; const n = [...secs]; [n[i], n[j]] = [n[j], n[i]]; set(n); };
  const unused = (Object.keys(TYPE_LABEL) as SectionType[]).filter((t) => !secs.some((s) => s.type === t));
  return (
    <div className="space-y-5">
      <PageHeader title="Homepage Sections" description="Reorder, show or hide and rename the sections on the home page." extra={<SiteStateBadge />} actions={[{ label: "Add section", icon: Plus, onClick: () => setAdd(true), disabled: unused.length === 0, variant: "primary" }]} />
      <Panel><ul className="divide-y divide-border">{secs.map((s, i) => (
        <li key={s.id} className={cn("flex items-center gap-3 px-4 py-3", !s.visible && "bg-surface-muted/50")}>
          <div className="flex flex-col"><button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)} className="grid h-5 w-6 place-items-center text-muted-foreground hover:text-foreground disabled:opacity-30"><ChevronUp className="h-4 w-4" /></button><button type="button" aria-label="Move down" disabled={i === secs.length - 1} onClick={() => move(i, 1)} className="grid h-5 w-6 place-items-center text-muted-foreground hover:text-foreground disabled:opacity-30"><ChevronDown className="h-4 w-4" /></button></div>
          <span className="num grid h-7 w-7 place-items-center rounded-md bg-muted text-[12px] font-semibold">{i + 1}</span>
          <div className="min-w-0 flex-1"><div className={cn("truncate text-[13.5px] font-medium", !s.visible && "text-muted-foreground")}>{s.title}</div><div className="text-[11.5px] text-muted-foreground">{TYPE_LABEL[s.type]}{s.subtitle ? ` · ${s.subtitle.slice(0, 60)}` : ""}</div></div>
          <label className="flex items-center gap-2 text-[12px] text-muted-foreground"><Switch aria-label={`Show ${s.title}`} checked={s.visible} onCheckedChange={(v) => set(secs.map((x) => (x.id === s.id ? { ...x, visible: v } : x)))} /><span className="hidden sm:inline">{s.visible ? "Visible" : "Hidden"}</span></label>
          <ToolButton onClick={() => setEdit(s)}>Edit</ToolButton>
          <button type="button" aria-label={`Delete ${s.title}`} onClick={() => { set(secs.filter((x) => x.id !== s.id)); toast.success("Section removed", { action: { label: "Undo", onClick: () => set(secs) } }); }} className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
        </li>
      ))}</ul>{secs.length === 0 && <EmptyState title="No sections" hint="Add sections to build the home page." />}</Panel>
      <p className="text-[12px] text-muted-foreground">Section content (hero slides, programs, faculty…) is edited in its own Frontstore page. This screen controls order and visibility.</p>
      <SectionDialog s={edit} onClose={() => setEdit(null)} onSave={(s) => { set(secs.map((x) => (x.id === s.id ? s : x))); setEdit(null); toast.success("Section updated"); }} />
      <Dialog open={add} onOpenChange={setAdd}><DialogContent><DialogHeader><DialogTitle>Add a section</DialogTitle><DialogDescription>Choose a section type that is not on the home page yet.</DialogDescription></DialogHeader><div className="grid gap-2">{unused.map((t) => <button key={t} type="button" onClick={() => { set([...secs, { id: uid("sec"), type: t, title: TYPE_LABEL[t], subtitle: "", visible: true }]); setAdd(false); toast.success(`${TYPE_LABEL[t]} added`); }} className="rounded-lg border border-border px-3 py-2.5 text-left text-[13px] font-medium hover:border-border-strong">{TYPE_LABEL[t]}</button>)}</div></DialogContent></Dialog>
    </div>
  );
}
function SectionDialog({ s, onClose, onSave }: { s: HomeSection | null; onClose: () => void; onSave: (s: HomeSection) => void }) {
  const [t, setT] = React.useState(""); const [sub, setSub] = React.useState(""); const [err, setErr] = React.useState("");
  React.useEffect(() => { setT(s?.title ?? ""); setSub(s?.subtitle ?? ""); setErr(""); }, [s]);
  return <Dialog open={!!s} onOpenChange={(o) => !o && onClose()}><DialogContent><DialogHeader><DialogTitle>Edit section</DialogTitle><DialogDescription>{s && TYPE_LABEL[s.type]}</DialogDescription></DialogHeader>
    <div className="space-y-4"><div className="space-y-1.5"><label htmlFor="sd-t" className="text-[12px] font-medium">Heading *</label><Input id="sd-t" value={t} onChange={(e) => { setT(e.target.value); setErr(""); }} aria-invalid={!!err} className="h-9 text-[13px]" />{err && <p role="alert" className="text-[11.5px] text-destructive">{err}</p>}</div><div className="space-y-1.5"><label htmlFor="sd-s" className="text-[12px] font-medium">Sub-heading</label><Input id="sd-s" value={sub} onChange={(e) => setSub(e.target.value)} className="h-9 text-[13px]" /></div></div>
    <div className="flex justify-end gap-2"><ToolButton onClick={onClose}>Cancel</ToolButton><ToolButton variant="primary" onClick={() => (t.trim() ? s && onSave({ ...s, title: t.trim(), subtitle: sub.trim() }) : setErr("Heading is required"))}>Save</ToolButton></div></DialogContent></Dialog>;
}

/* ------------------------- Content resource configs ----------------------- */
const heroConfig: ResourceConfig<SiteConfig["hero"][number]> = {
  key: "site-hero", title: "Hero Banners", singular: "Banner", description: "Rotating banners at the top of the home page. Add a photo or pick an illustration.", source: siteSource("hero"), searchFields: ["headline", "subheadline"], formWidth: "lg",
  columns: [col.text("headline", "Banner", { cell: (r) => <div><div className="font-medium">{r.headline}</div><div className="line-clamp-1 max-w-[420px] text-[11.5px] text-muted-foreground">{r.subheadline}</div></div> }), col.text("ctaLabel", "Button", { hideBelow: "md" }), col.text("art", "Illustration", { hideBelow: "lg" }), col.text("active", "Active", { cell: (r) => <Pill tone={r.active === "Yes" ? "success" : "neutral"}>{r.active === "Yes" ? "Active" : "Hidden"}</Pill> })],
  fields: [{ name: "headline", label: "Headline", required: true, maxLength: 80, full: true }, { name: "subheadline", label: "Sub-headline", type: "textarea", maxLength: 220, full: true }, { name: "ctaLabel", label: "Primary button", required: true, maxLength: 24 }, { name: "ctaHref", label: "Primary link", type: "url", required: true }, { name: "secondaryLabel", label: "Secondary button", maxLength: 24 }, { name: "secondaryHref", label: "Secondary link", type: "url" }, { name: "imageUrl", label: "Banner image (optional)", type: "image" }, { name: "art", label: "Illustration (if no image)", type: "select", options: ART }, { name: "active", label: "Active", type: "select", options: ["Yes", "No"] }],
  defaults: () => ({ active: "Yes", art: "campus", ctaHref: "/site/inquiry", secondaryHref: "/site/courses" }),
};
function useDraftSchoolNames() { return siteSource("schools").getAll().map((x) => x.name); }
const programsConfig: ResourceConfig<SiteConfig["programs"][number]> = {
  key: "site-programs", title: "Courses & Programs", singular: "Program", description: "Programmes shown on the Courses page and home page.", source: siteSource("programs"), searchFields: ["name", "level", "school", "description"], filters: [{ key: "level", label: "Level" }, { key: "school", label: "School" }], statusKey: "status", statusOptions: STATUS2, formWidth: "lg",
  columns: [col.text("name", "Program", { cell: (r) => <div><div className="font-medium">{r.name}</div><div className="text-[11.5px] text-muted-foreground">{r.school} · {r.level} · {r.duration}</div></div> }), col.text("eligibility", "Eligibility", { hideBelow: "lg" }), col.num("seats", "Seats", { hideBelow: "md" }), col.text("featured", "Featured", { hideBelow: "md", cell: (r) => r.featured === "Yes" ? <Pill tone="brand" dot={false}>Featured</Pill> : <span className="text-muted-foreground">—</span> }), col.status("status")],
  fields: [{ name: "name", label: "Program name", required: true, full: true }, { name: "school", label: "School / department", type: "select", options: () => ["Research Centre", ...useDraftSchoolNames()], required: true }, { name: "level", label: "Level", type: "select", options: ["Undergraduate", "Postgraduate", "Doctoral", "Diploma", "School (K-12)"], required: true }, { name: "duration", label: "Duration", required: true }, { name: "eligibility", label: "Eligibility", required: true }, { name: "seats", label: "Seats", type: "number", min: 1, required: true }, { name: "featured", label: "Featured on home", type: "select", options: ["Yes", "No"] }, { name: "description", label: "Description", type: "textarea", required: true, maxLength: 260 }, { name: "status", label: "Status", type: "select", options: STATUS2, required: true }, { name: "imageUrl", label: "Cover image (optional, defaults to the school image)", type: "image" }],
  defaults: () => ({ status: "Draft", featured: "No", level: "Undergraduate", seats: 60, school: "School of Engineering" }),
};
const facultyConfig: ResourceConfig<SiteConfig["faculty"][number]> = {
  key: "site-faculty", title: "Faculty", singular: "Faculty member", description: "Profiles shown on the Faculty page.", source: siteSource("faculty"), searchFields: ["name", "designation", "department"], filters: [{ key: "department", label: "Department" }], statusKey: "status", statusOptions: STATUS2, formWidth: "lg",
  columns: [col.text("name", "Name", { cell: (r) => <PersonCell name={r.name} sub={r.designation} /> }), col.text("department", "Department", { hideBelow: "md" }), col.text("qualification", "Qualification", { hideBelow: "lg" }), col.text("experience", "Experience", { hideBelow: "lg" }), col.text("featured", "Featured", { hideBelow: "md" }), col.status("status")],
  fields: [{ name: "name", label: "Name", required: true }, { name: "designation", label: "Designation", required: true }, { name: "department", label: "Department", required: true }, { name: "qualification", label: "Qualification", required: true }, { name: "experience", label: "Experience", required: true, placeholder: "12 years" }, { name: "featured", label: "Featured on home", type: "select", options: ["Yes", "No"] }, { name: "bio", label: "Short bio", type: "textarea", maxLength: 220 }, { name: "imageUrl", label: "Photo (optional)", type: "image" }, { name: "status", label: "Status", type: "select", options: STATUS2, required: true }],
  defaults: () => ({ status: "Published", featured: "No" }),
};
const testimonialsConfig: ResourceConfig<SiteConfig["testimonials"][number]> = {
  key: "site-testimonials", title: "Testimonials", singular: "Testimonial", description: "Quotes from parents, students and alumni.", source: siteSource("testimonials"), searchFields: ["name", "role", "quote"], statusKey: "status", statusOptions: STATUS2,
  columns: [col.text("name", "Name", { cell: (r) => <PersonCell name={r.name} sub={r.role} /> }), col.text("quote", "Quote", { hideBelow: "md", cell: (r) => <span className="line-clamp-2 max-w-[420px] text-muted-foreground">{r.quote}</span> }), col.num("rating", "Rating", { hideBelow: "lg" }), col.status("status")],
  fields: [{ name: "name", label: "Name", required: true }, { name: "role", label: "Role / relation", required: true }, { name: "quote", label: "Quote", type: "textarea", required: true, maxLength: 260 }, { name: "rating", label: "Rating (1-5)", type: "number", min: 1, max: 5, required: true }, { name: "status", label: "Status", type: "select", options: STATUS2, required: true }, { name: "imageUrl", label: "Photo (optional)", type: "image" }],
  defaults: () => ({ rating: 5, status: "Draft" }),
};
const galleryConfig: ResourceConfig<SiteConfig["gallery"][number]> = {
  key: "site-gallery", title: "Gallery", singular: "Photo", description: "Albums shown on the Gallery page. Upload a photo or use an illustration.", source: siteSource("gallery"), searchFields: ["title", "category"], filters: [{ key: "category", label: "Album" }], statusKey: "status", statusOptions: STATUS2,
  columns: [col.text("title", "Title", { cell: (r) => <div className="flex items-center gap-3"><div className="h-10 w-14 shrink-0 overflow-hidden rounded-md" style={{ ["--s-primary" as string]: "#1f5a3d", ["--s-accent" as string]: "#c8962b", ["--s-tint" as string]: "#f6f2e6" }}>{r.imageUrl ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={r.imageUrl} alt="" className="h-full w-full object-cover" /> : <Artwork kind={r.art} rounded="rounded-none" />}</div><span className="font-medium">{r.title}</span></div> }), col.text("category", "Album", { hideBelow: "md" }), col.status("status")],
  fields: [{ name: "title", label: "Title", required: true, full: true }, { name: "category", label: "Album", type: "select", options: ["Campus", "Events", "Sports", "Academics", "Arts"], required: true }, { name: "art", label: "Illustration (if no photo)", type: "select", options: ART }, { name: "imageUrl", label: "Photo (optional)", type: "image" }, { name: "status", label: "Status", type: "select", options: STATUS2, required: true }],
  defaults: () => ({ category: "Campus", art: "campus", status: "Published" }),
};
const eventsConfig: ResourceConfig<SiteConfig["events"][number]> = {
  key: "site-events", title: "Events", singular: "Event", description: "Events on the website calendar (separate from the internal school calendar).", source: siteSource("events"), searchFields: ["title", "venue", "category"], statusKey: "status", statusOptions: STATUS2, initialSort: { key: "date", dir: "asc" },
  columns: [col.text("title", "Event", { cell: (r) => <div><div className="font-medium">{r.title}</div><div className="text-[11.5px] text-muted-foreground">{r.venue}</div></div> }), col.date("date", "Date"), col.text("time", "Time", { hideBelow: "md" }), col.text("category", "Type", { hideBelow: "lg" }), col.status("status")],
  fields: [{ name: "title", label: "Title", required: true, full: true }, { name: "date", label: "Date", type: "date", required: true }, { name: "time", label: "Time", required: true }, { name: "venue", label: "Venue", required: true }, { name: "category", label: "Type", required: true }, { name: "description", label: "Description", type: "textarea" }, { name: "status", label: "Status", type: "select", options: STATUS2, required: true }],
  defaults: () => ({ status: "Published", date: "2027-01-31", time: "10:00 AM", category: "Cultural" }),
};
const newsConfig: ResourceConfig<SiteConfig["news"][number]> = {
  key: "site-news", title: "News & Announcements", singular: "Article", description: "News posts and announcements for the website.", source: siteSource("news"), searchFields: ["title", "excerpt", "category"], filters: [{ key: "category", label: "Category" }], statusKey: "status", statusOptions: STATUS2, initialSort: { key: "date", dir: "desc" }, formWidth: "lg",
  columns: [col.text("title", "Article", { cell: (r) => <div><div className="font-medium">{r.title}</div><div className="line-clamp-1 max-w-[420px] text-[11.5px] text-muted-foreground">{r.excerpt}</div></div> }), col.text("category", "Category", { hideBelow: "md", cell: (r) => <Pill dot={false}>{r.category}</Pill> }), col.date("date", "Date", { hideBelow: "md" }), col.status("status")],
  fields: [{ name: "title", label: "Headline", required: true, full: true, maxLength: 110 }, { name: "category", label: "Category", type: "select", options: ["Announcement", "News", "Achievement", "Circular"], required: true }, { name: "date", label: "Date", type: "date", required: true }, { name: "excerpt", label: "Summary", type: "textarea", required: true, maxLength: 200 }, { name: "body", label: "Full text", type: "textarea", required: true }, { name: "status", label: "Status", type: "select", options: STATUS2, required: true }, { name: "imageUrl", label: "Cover image (optional)", type: "image" }],
  defaults: () => ({ category: "News", status: "Draft", date: "2026-12-29" }),
};
const facilitiesConfig: ResourceConfig<SiteConfig["facilities"][number]> = {
  key: "site-facilities", title: "Infrastructure", singular: "Facility", description: "Campus facilities shown on the Infrastructure page.", source: siteSource("facilities"), searchFields: ["name", "description"], statusKey: "status", statusOptions: STATUS2,
  columns: [col.text("name", "Facility", { cell: (r) => <div><div className="font-medium">{r.name}</div><div className="line-clamp-1 max-w-[460px] text-[11.5px] text-muted-foreground">{r.description}</div></div> }), col.text("icon", "Icon", { hideBelow: "md" }), col.status("status")],
  fields: [{ name: "name", label: "Facility name", required: true }, { name: "icon", label: "Icon", type: "select", options: ["flask", "library", "trophy", "theater", "monitor", "bus", "home", "heart", "users", "shield", "palette", "book-open"], required: true }, { name: "description", label: "Description", type: "textarea", required: true, maxLength: 220 }, { name: "status", label: "Status", type: "select", options: STATUS2, required: true }, { name: "imageUrl", label: "Photo (optional)", type: "image" }],
  defaults: () => ({ icon: "monitor", status: "Published" }),
};

const schoolsConfig: ResourceConfig<SiteConfig["schools"][number]> = {
  key: "site-schools", title: "Schools & Departments", singular: "School", description: "Schools shown on the home page, the mega-menu and the Academics page.", source: siteSource("schools"), searchFields: ["name", "head", "description"], statusKey: "status", statusOptions: STATUS2,
  columns: [col.text("name", "School", { cell: (r) => <div><div className="font-medium">{r.name}</div><div className="line-clamp-1 max-w-[460px] text-[11.5px] text-muted-foreground">{r.description}</div></div> }), col.text("head", "Dean / head", { hideBelow: "md" }), col.text("icon", "Icon", { hideBelow: "lg" }), col.status("status")],
  fields: [{ name: "name", label: "School name", required: true, full: true }, { name: "head", label: "Dean / head", required: true }, { name: "icon", label: "Icon", type: "select", options: ["cpu", "monitor", "briefcase", "landmark", "flask", "graduation", "library", "users"], required: true }, { name: "description", label: "Description", type: "textarea", required: true, maxLength: 200 }, { name: "status", label: "Status", type: "select", options: STATUS2, required: true }, { name: "imageUrl", label: "Photo (optional)", type: "image" }],
  defaults: () => ({ icon: "graduation", status: "Draft" }),
};
const rankingsConfig: ResourceConfig<SiteConfig["rankings"][number]> = {
  key: "site-rankings", title: "Accreditations & Rankings", singular: "Badge", description: "The accreditation strip under the hero banner.", source: siteSource("rankings"), searchFields: ["title", "detail", "badge"], statusKey: "status", statusOptions: STATUS2,
  columns: [col.text("badge", "Badge", { cell: (r) => <span className="grid h-9 w-9 place-items-center rounded-full bg-foreground text-[11px] font-bold text-background">{r.badge}</span> }), col.text("title", "Title", { cell: (r) => <div><div className="font-medium">{r.title}</div><div className="text-[11.5px] text-muted-foreground">{r.detail}</div></div> }), col.status("status")],
  fields: [{ name: "badge", label: "Badge text", required: true, maxLength: 6, help: "Short, e.g. A+, #87, UGC" }, { name: "title", label: "Title", required: true, maxLength: 30 }, { name: "detail", label: "Detail", required: true, maxLength: 70 }, { name: "status", label: "Status", type: "select", options: STATUS2, required: true }],
  defaults: () => ({ status: "Published" }),
};
const recruitersConfig: ResourceConfig<SiteConfig["recruiters"][number]> = {
  key: "site-recruiters", title: "Recruiters", singular: "Recruiter", description: "Companies in the recruiter marquee.", source: siteSource("recruiters"), searchFields: ["name", "sector"], filters: [{ key: "sector", label: "Sector" }],
  columns: [col.text("name", "Company", { cell: (r) => <span className="font-medium">{r.name}</span> }), col.text("sector", "Sector")],
  fields: [{ name: "name", label: "Company name", required: true }, { name: "sector", label: "Sector", required: true }],
};
const topPlacementsConfig: ResourceConfig<SiteConfig["topPlacements"][number]> = {
  key: "site-top-placements", title: "Top offers", singular: "Offer", description: "Highlight cards on the Placements page and home page.", source: siteSource("topPlacements"), searchFields: ["student", "company", "program"], initialSort: { key: "packageLpa", dir: "desc" },
  columns: [col.text("student", "Student", { cell: (r) => <PersonCell name={r.student} sub={r.program} size={28} /> }), col.text("company", "Company", { hideBelow: "md" }), col.num("packageLpa", "Package (LPA)")],
  fields: [{ name: "student", label: "Student name", required: true }, { name: "program", label: "Programme", required: true }, { name: "company", label: "Company", required: true }, { name: "packageLpa", label: "Package (LPA)", type: "number", min: 1, max: 500, required: true }, { name: "imageUrl", label: "Photo (optional)", type: "image" }],
  defaults: () => ({ packageLpa: 10 }),
};
const scholarshipsConfig: ResourceConfig<SiteConfig["scholarships"][number]> = {
  key: "site-scholarships", title: "Scholarships", singular: "Scholarship", description: "Scholarship cards on the home and Admissions pages.", source: siteSource("scholarships"), searchFields: ["name", "benefit", "criteria"], statusKey: "status", statusOptions: STATUS2,
  columns: [col.text("name", "Scholarship", { cell: (r) => <div><div className="font-medium">{r.name}</div><div className="text-[11.5px] text-muted-foreground">{r.criteria}</div></div> }), col.text("benefit", "Benefit", { hideBelow: "md" }), col.status("status")],
  fields: [{ name: "name", label: "Name", required: true, full: true }, { name: "benefit", label: "Benefit", required: true }, { name: "criteria", label: "Eligibility", type: "textarea", required: true, maxLength: 160 }, { name: "status", label: "Status", type: "select", options: STATUS2, required: true }],
  defaults: () => ({ status: "Published" }),
};
const faqsConfig: ResourceConfig<SiteConfig["faqs"][number]> = {
  key: "site-faqs", title: "FAQs", singular: "Question", description: "Frequently asked questions shown in the home-page accordion and on the Admissions page.", source: siteSource("faqs"), searchFields: ["question", "answer", "category"], filters: [{ key: "category", label: "Category" }], statusKey: "status", statusOptions: STATUS2, formWidth: "lg",
  columns: [col.text("question", "Question", { cell: (r) => <div><div className="font-medium">{r.question}</div><div className="line-clamp-1 max-w-[520px] text-[11.5px] text-muted-foreground">{r.answer}</div></div> }), col.text("category", "Category", { hideBelow: "md", cell: (r) => <Pill dot={false}>{r.category}</Pill> }), col.status("status")],
  fields: [{ name: "question", label: "Question", required: true, full: true, maxLength: 140 }, { name: "category", label: "Category", type: "select", options: ["Admissions", "Fees & scholarships", "Campus life", "Placements", "Academics"], required: true }, { name: "answer", label: "Answer", type: "textarea", required: true, maxLength: 500, full: true }, { name: "status", label: "Status", type: "select", options: STATUS2, required: true }],
  defaults: () => ({ category: "Admissions", status: "Published" }),
};
function TourAdmin() {
  const { draft, setDraft } = useSiteDraft();
  return <div className="space-y-5"><PageHeader title="Campus Tour Banner" description="The full-width photo banner with a play button. Add or hide it from Homepage Sections." extra={<SiteStateBadge />} /><SettingsForm<Rec> value={draft.tour as unknown as Rec} onSave={(v) => setDraft((d) => ({ ...d, tour: v as unknown as SiteConfig["tour"] }))} successMessage="Campus tour banner saved to draft" footerNote="Saved to draft. Publish to go live."
    groups={[{ title: "Banner", fields: [{ name: "title", label: "Headline", required: true, full: true, maxLength: 70 }, { name: "text", label: "Text", type: "textarea", required: true, full: true, maxLength: 240 }, { name: "ctaLabel", label: "Button label", required: true, maxLength: 28 }, { name: "ctaHref", label: "Button link", type: "url", required: true }, { name: "imageUrl", label: "Background photo", type: "image", full: true }] }]} /></div>;
}
function PlacementsAdmin() {
  const { draft, setDraft } = useSiteDraft();
  const [tab, setTab] = React.useState("summary");
  return (
    <div className="space-y-5">
      <PageHeader title="Placements" description="Headline numbers, top offers and recruiters for the Placements page and home page." extra={<SiteStateBadge />} />
      <Segmented value={tab} onChange={setTab} options={[{ value: "summary", label: "Headline numbers" }, { value: "offers", label: "Top offers" }, { value: "recruiters", label: "Recruiters" }]} />
      {tab === "summary" && <SettingsForm<Rec> value={draft.placement as unknown as Rec} onSave={(v) => setDraft((d) => ({ ...d, placement: v as unknown as SiteConfig["placement"] }))} successMessage="Placement numbers saved to draft"
        groups={[{ title: "Placement highlights", fields: [{ name: "headline", label: "Headline", required: true, full: true, maxLength: 70 }, { name: "highest", label: "Highest package", required: true }, { name: "average", label: "Average package", required: true }, { name: "recruiters", label: "Recruiters", required: true }, { name: "offers", label: "Offers made", required: true }] }]} />}
      {tab === "offers" && <ResourceView config={{ ...topPlacementsConfig, embedded: true }} />}
      {tab === "recruiters" && <ResourceView config={{ ...recruitersConfig, embedded: true }} />}
    </div>
  );
}

function AboutPage() {
  const { draft, setDraft } = useSiteDraft();
  return <div className="space-y-5"><PageHeader title="About Section" description="The story, mission, vision and principal's message." extra={<SiteStateBadge />} /><SettingsForm<Rec> value={draft.about as unknown as Rec} onSave={(v) => setDraft((d) => ({ ...d, about: v as unknown as SiteConfig["about"] }))} successMessage="About section saved to draft" footerNote="Saved to draft. Publish to go live."
    groups={[{ title: "Story", fields: [{ name: "heading", label: "Heading", required: true, full: true }, { name: "body", label: "Story", type: "textarea", required: true, help: "Use a blank line between paragraphs." }, { name: "established", label: "Established", required: true, pattern: /^\d{4}$/, patternMessage: "4-digit year" }, { name: "highlights", label: "Highlights", help: "Comma separated", full: true }, { name: "imageUrl", label: "Image", type: "image" }] }, { title: "Mission, vision & principal", fields: [{ name: "mission", label: "Mission", type: "textarea" }, { name: "vision", label: "Vision", type: "textarea" }, { name: "principalName", label: "Principal's name", required: true }, { name: "principalMessage", label: "Principal's message", type: "textarea", required: true }] }]} /></div>;
}
function ContactPageAdmin() {
  const { draft, setDraft } = useSiteDraft();
  return <div className="space-y-5"><PageHeader title="Contact Information" description="Shown on the Contact page, footer and top bar." extra={<SiteStateBadge />} /><SettingsForm<Rec> value={draft.contact as unknown as Rec} onSave={(v) => setDraft((d) => ({ ...d, contact: v as unknown as SiteConfig["contact"] }))} successMessage="Contact details saved to draft"
    groups={[{ title: "Contact details", fields: [{ name: "address", label: "Address", type: "textarea", required: true, full: true }, { name: "phone", label: "Main phone", type: "tel", required: true }, { name: "admissionsPhone", label: "Admissions phone", type: "tel", required: true }, { name: "tollFree", label: "Toll-free number", required: true }, { name: "email", label: "Email", type: "email", required: true }, { name: "hours", label: "Office hours", full: true }, { name: "mapNote", label: "Location note", full: true }] }]} /></div>;
}
function Seo() {
  const { draft, setDraft } = useSiteDraft();
  const len = draft.seo.title.length, dl = draft.seo.description.length;
  return (
    <div className="space-y-5">
      <PageHeader title="SEO Settings" description="How the website appears in Google and when links are shared. Per-page titles are edited under Pages." extra={<SiteStateBadge />} />
      <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
        <SettingsForm<Rec> value={draft.seo as unknown as Rec} onSave={(v) => setDraft((d) => ({ ...d, seo: v as unknown as SiteConfig["seo"] }))} successMessage="SEO settings saved to draft"
          groups={[{ title: "Search appearance", fields: [{ name: "title", label: "Default title", required: true, maxLength: 70, help: "Recommended: under 60 characters", full: true }, { name: "description", label: "Meta description", type: "textarea", required: true, maxLength: 170, help: "Recommended: 120-160 characters" }, { name: "keywords", label: "Keywords", help: "Comma separated", full: true }, { name: "canonical", label: "Canonical URL", type: "url" }, { name: "robots", label: "Search engine indexing", type: "select", options: ["index, follow", "noindex, nofollow"] }, { name: "ogImage", label: "Social share image", type: "image" }] }]} />
        <Panel className="h-fit xl:sticky xl:top-4"><PanelHeader title="Google preview" /><div className="space-y-1 p-5"><div className="truncate text-[12px] text-[#1e6b3a]">{draft.seo.canonical.replace(/^https?:\/\//, "")}</div><div className="line-clamp-2 text-[18px] leading-snug text-[#1a0dab]">{draft.seo.title || "Page title"}</div><div className="line-clamp-3 text-[13px] text-[#4d5156]">{draft.seo.description || "Meta description"}</div><div className="mt-3 text-[11.5px] text-muted-foreground"><span className={len > 60 ? "text-destructive" : ""}>Title {len}/60</span> · <span className={dl > 160 || dl < 70 ? "text-[oklch(0.55_0.13_70)]" : ""}>Description {dl}/160</span></div></div></Panel>
      </div>
    </div>
  );
}

/* --------------------------------- Media -------------------------------- */
function Media() {
  const { draft, setDraft } = useSiteDraft();
  const [kind, setKind] = React.useState("All");
  const [file, setFile] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const list = draft.media.filter((m) => kind === "All" || m.kind === kind);
  const add = () => {
    const name = file.replace(/ \(.*\)$/, ""); const size = file.match(/\((.*)\)$/)?.[1] ?? "—";
    const k = /\.(pdf|docx?)$/i.test(name) ? "Document" : /\.(mp4|mov)$/i.test(name) ? "Video" : "Image";
    setDraft((d) => ({ ...d, media: [{ id: uid("md"), name, kind: k, size, url: "", art: k === "Image" ? "campus" : "doc", uploadedOn: "2026-12-29", usedIn: "-" }, ...d.media] }));
    toast.success("File added to the media library (mock upload)"); setFile(""); setOpen(false);
  };
  return (
    <div className="space-y-5">
      <PageHeader title="Media Library" description="Images, documents and videos used across the website. Uploads are simulated; files stay in your browser." extra={<><SiteStateBadge /><Segmented value={kind} onChange={setKind} options={["All", "Image", "Document", "Video"].map((v) => ({ value: v, label: v }))} /></>} actions={[{ label: "Upload file", icon: Upload, variant: "primary", onClick: () => setOpen(true) }]} />
      {list.length === 0 ? <Panel><EmptyState title="No files" hint="Upload a file to get started." /></Panel> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{list.map((m) => (
          <Panel key={m.id} className="overflow-hidden"><div className="aspect-[4/3] bg-muted" style={{ ["--s-primary" as string]: "#1f5a3d", ["--s-accent" as string]: "#c8962b", ["--s-tint" as string]: "#f6f2e6" }}><Artwork kind={m.art} rounded="rounded-none" /></div>
            <div className="p-3"><div className="truncate text-[13px] font-medium" title={m.name}>{m.name}</div><div className="text-[11.5px] text-muted-foreground">{m.kind} · {m.size} · used in {m.usedIn}</div>
              <div className="mt-2 flex gap-1.5"><ToolButton icon={Copy} onClick={() => { void navigator.clipboard?.writeText(`/media/${m.name}`); toast.success("Path copied"); }}>Copy path</ToolButton><button type="button" aria-label={`Delete ${m.name}`} onClick={() => { setDraft((d) => ({ ...d, media: d.media.filter((x) => x.id !== m.id) })); toast.success("File removed"); }} className="grid h-9 w-9 place-items-center rounded-lg border border-border text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button></div></div></Panel>
        ))}</div>
      )}
      <Dialog open={open} onOpenChange={setOpen}><DialogContent><DialogHeader><DialogTitle>Upload to media library</DialogTitle><DialogDescription>Mock upload: only the file name and size are stored.</DialogDescription></DialogHeader><FileDrop id="media-up" value={file} onChange={setFile} /><div className="flex justify-end gap-2"><ToolButton onClick={() => setOpen(false)}>Cancel</ToolButton><ToolButton variant="primary" disabled={!file} onClick={add}>Add to library</ToolButton></div></DialogContent></Dialog>
    </div>
  );
}

/* -------------------------------- Preview -------------------------------- */
const DEVICES = { desktop: { w: "100%", icon: Monitor, label: "Desktop" }, tablet: { w: "820px", icon: Tablet, label: "Tablet" }, mobile: { w: "390px", icon: Smartphone, label: "Mobile" } } as const;
function Preview() {
  const { draft } = useSiteDraft();
  const [device, setDevice] = React.useState<keyof typeof DEVICES>("desktop");
  const [page, setPage] = React.useState("/site");
  const [which, setWhich] = React.useState("draft");
  const dirty = useSiteDirty();
  const src = `${page}${which === "draft" ? "?preview=draft" : ""}`;
  return (
    <div className="space-y-5">
      <PageHeader title="Preview & Publish" description="See the website as visitors will, on any device, then publish when you're happy." extra={<SiteStateBadge />} actions={[{ label: "Open in new tab", icon: ExternalLink, onClick: () => window.open(src, "_blank") }]} />
      <Panel className="p-4"><div className="flex flex-wrap items-center justify-between gap-3"><PublishControls /><div className="text-[12.5px] text-muted-foreground">{dirty ? "Draft differs from the live site." : "Draft matches the live site."}</div></div></Panel>
      <Panel className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-border p-3">
          <Segmented value={device} onChange={(v) => setDevice(v)} options={(Object.keys(DEVICES) as (keyof typeof DEVICES)[]).map((k) => ({ value: k, label: <span className="inline-flex items-center gap-1.5">{React.createElement(DEVICES[k].icon, { className: "h-3.5 w-3.5" })}{DEVICES[k].label}</span> }))} />
          <Segmented value={which} onChange={setWhich} options={[{ value: "draft", label: "Draft" }, { value: "live", label: "Live" }]} />
          <Select value={page} onValueChange={setPage}><SelectTrigger aria-label="Page" className="h-8 w-[200px] text-[12.5px]"><SelectValue /></SelectTrigger><SelectContent className="max-h-72">{draft.pages.filter((p) => p.slug !== "/alumni").map((p) => { const path = p.slug === "/" ? "/site" : `/site${p.slug}`; return <SelectItem key={p.id} value={path}>{p.title}</SelectItem>; })}</SelectContent></Select>
        </div>
        <div className="bg-[#e9e9ec] p-4"><div className="mx-auto overflow-hidden rounded-lg border border-border-strong bg-white shadow-pop transition-[width] duration-300" style={{ width: DEVICES[device].w, maxWidth: "100%" }}><iframe key={src} title="Website preview" src={src} className="block h-[720px] w-full border-0" /></div></div>
      </Panel>
    </div>
  );
}

/* ------------------------------ Enquiries ------------------------------- */
function useWebEnquiries(): ResourceConfig<Enquiry> {
  return React.useMemo<ResourceConfig<Enquiry>>(() => ({
    key: "website-enquiries", title: "Website Enquiries", singular: "Enquiry", description: "Admission enquiries submitted through the public website form. They also appear in Admissions → Enquiries.", source: viewSource(C.enquiries, (e) => e.source === "Website"),
    searchFields: ["studentName", "parentName", "phone", "email"], filters: [{ key: "classApplying", label: "Class" }], statusKey: "status", statusOptions: ["New", "Contacted", "Visit Scheduled", "Converted", "Closed"], allowCreate: false, initialSort: { key: "date", dir: "desc" },
    columns: [col.text("studentName", "Student", { cell: (r) => <PersonCell name={r.studentName} sub={`${r.enquiryNo} · ${r.classApplying}`} size={28} /> }), col.text("parentName", "Parent", { hideBelow: "md", cell: (r) => <div><div>{r.parentName}</div><div className="num text-[11.5px] text-muted-foreground">{r.phone}</div></div> }), col.date("date", "Received", { hideBelow: "md" }), col.text("notes", "Message", { hideBelow: "lg", cell: (r) => <span className="line-clamp-1 max-w-[260px] text-muted-foreground">{r.notes}</span> }), col.status("status")],
    fields: [{ name: "status", label: "Status", type: "select", options: ["New", "Contacted", "Visit Scheduled", "Converted", "Closed"], required: true }, { name: "followUp", label: "Next follow-up", type: "date", required: true }, { name: "notes", label: "Notes", type: "textarea" }],
  }), []);
}

const impl: ModuleImpl = {
  overview: Overview, pages: () => <Resource config={pagesConfig} />, themes: ({ rest }) => <ThemeHubPage rest={rest} />, branding: Branding, layout: HeaderFooter, menus: () => <Resource config={menusConfig} />, homepage: Homepage,
  hero: () => <Resource config={heroConfig} />, about: AboutPage, programs: () => <Resource config={programsConfig} />, schools: () => <Resource config={schoolsConfig} />, rankings: () => <Resource config={rankingsConfig} />, placements: PlacementsAdmin, scholarships: () => <Resource config={scholarshipsConfig} />, faqs: () => <Resource config={faqsConfig} />, tour: TourAdmin, faculty: () => <Resource config={facultyConfig} />, testimonials: () => <Resource config={testimonialsConfig} />,
  gallery: () => <Resource config={galleryConfig} />, events: () => <Resource config={eventsConfig} />, news: () => <Resource config={newsConfig} />, facilities: () => <Resource config={facilitiesConfig} />,
  contact: ContactPageAdmin, media: Media, seo: Seo, enquiries: () => <ResourceView config={useWebEnquiries()} />, preview: Preview,
};
export default impl;
export { StatusBadge, ResourceView };
