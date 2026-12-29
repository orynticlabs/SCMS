"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { EyeOff, FileQuestion, MessageCircle } from "lucide-react";
import { themedConfig, useSiteView } from "@/lib/site-store";
import type { SiteConfig, ThemeId } from "@/data/site";
import { SiteFooter, SiteHeader, SiteProvider, useSite } from "@/components/site/site-shell";
import { AboutPage, AcademicsPage, AdmissionsPage, ContactPage, CoursesPage, EventsPage, FacultyPage, GalleryPage, HomePage, InfrastructurePage, InquiryPage, LoginPage, NewsPage, PlacementsPage } from "@/components/site/site-pages";

const PAGES: Record<string, React.ComponentType> = {
  "": HomePage, about: AboutPage, academics: AcademicsPage, courses: CoursesPage, admissions: AdmissionsPage, faculty: FacultyPage, infrastructure: InfrastructurePage,
  placements: PlacementsPage, gallery: GalleryPage, events: EventsPage, news: NewsPage, contact: ContactPage, inquiry: InquiryPage, login: LoginPage,
};

function Notice({ icon: Icon, title, body, children }: { icon: React.ComponentType<{ className?: string }>; title: string; body: string; children?: React.ReactNode }) {
  return <div className="grid min-h-[70vh] place-items-center px-6 text-center"><div className="max-w-md"><span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-black/5"><Icon className="h-6 w-6" /></span><h1 className="mt-4 text-[26px] font-bold">{title}</h1><p className="mt-2 text-[15px] text-black/60">{body}</p><div className="mt-6 flex justify-center gap-3">{children}</div></div></div>;
}

function Floating() {
  const { config, href, L } = useSite();
  if (L.header !== "portal" && L.header !== "classic") return null;
  return (
    <>
      <Link href={href(config.header.ctaHref)} style={{ background: "var(--s-accent)", writingMode: "vertical-rl" }} className="fixed right-0 top-1/2 z-40 -translate-y-1/2 rounded-l-lg px-2.5 py-4 text-[13px] font-bold tracking-wider text-white shadow-xl hover:brightness-110">APPLY NOW 2027</Link>
      <a href={`https://wa.me/${config.contact.admissionsPhone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp" className="fixed bottom-5 right-5 z-40 grid h-12 w-12 place-items-center rounded-full bg-[#25d366] text-white shadow-xl transition-transform hover:scale-105"><MessageCircle className="h-6 w-6" /></a>
    </>
  );
}

function Site() {
  const params = useParams<{ slug?: string[] }>();
  const sp = useSearchParams();
  const preview = sp.get("preview") === "draft";
  const { config: base, available } = useSiteView(preview ? "draft" : "live");
  const frozen = sp.get("frozen") === "1";
  // Theme Hub previews: ?theme=…&palette=…&primary=… override the draft without saving anything.
  const themeParam = preview ? (sp.get("theme") as ThemeId | null) : null;
  const ov: Partial<SiteConfig["branding"]> = {};
  if (sp.get("primary")) ov.primary = sp.get("primary")!;
  if (sp.get("accent")) ov.accent = sp.get("accent")!;
  if (sp.get("hf")) ov.headingFont = sp.get("hf")!;
  if (sp.get("bf")) ov.bodyFont = sp.get("bf")!;
  if (sp.get("radius")) ov.radius = sp.get("radius") as SiteConfig["branding"]["radius"];
  if (sp.get("name")) ov.siteName = sp.get("name")!;
  const config = themeParam ? themedConfig(base, themeParam, sp.get("palette") ?? undefined, ov) : base;
  const carry = themeParam ? ["theme", "palette", "primary", "accent", "hf", "bf", "radius", "name"].filter((k) => sp.get(k)).map((k) => `${k}=${encodeURIComponent(sp.get(k)!)}`).join("&") : "";
  const slug = params.slug?.[0] ?? "";
  const Page = PAGES[slug];
  const def = config.pages.find((p) => (p.slug === "/" ? "" : p.slug.replace(/^\//, "")) === slug);

  React.useEffect(() => {
    const t = def?.seoTitle && slug ? def.seoTitle : config.seo.title;
    document.title = t;
    let m = document.querySelector('meta[name="description"]');
    if (!m) { m = document.createElement("meta"); m.setAttribute("name", "description"); document.head.appendChild(m); }
    m.setAttribute("content", config.seo.description);
    let r = document.querySelector('meta[name="robots"]');
    if (!r) { r = document.createElement("meta"); r.setAttribute("name", "robots"); document.head.appendChild(r); }
    r.setAttribute("content", config.seo.robots);
  }, [config.seo, def, slug]);

  if (!available) {
    return <Notice icon={EyeOff} title="This website is not published" body="The administrator has taken the website offline. Check back soon.">
      <Link href="/admin/frontstore/preview" className="inline-flex h-10 items-center rounded-lg bg-black px-4 text-[13.5px] font-medium text-white">Open Frontstore (admin)</Link>
      <Link href="/site?preview=draft" className="inline-flex h-10 items-center rounded-lg border border-black/20 px-4 text-[13.5px] font-medium">Preview draft</Link></Notice>;
  }
  if (!Page || (def && def.status === "Draft" && !preview)) {
    return <SiteProvider config={config} preview={preview} frozen={frozen} carry={carry}><SiteHeader /><Notice icon={FileQuestion} title="Page not available" body="This page doesn't exist or hasn't been published yet."><Link href={preview ? "/site?preview=draft" : "/site"} className="inline-flex h-10 items-center rounded-lg bg-black px-4 text-[13.5px] font-medium text-white">Go to home</Link></Notice><SiteFooter /></SiteProvider>;
  }
  return <SiteProvider config={config} preview={preview} frozen={frozen} carry={carry}><SiteHeader /><main id="main">{def && def.status === "Draft" && <div className="bg-[#fff3cd] px-4 py-2 text-center text-[13px]">This page is a draft and is hidden from visitors.</div>}<Page /></main><SiteFooter />{!frozen && <Floating />}</SiteProvider>;
}

export default function SitePage() {
  return <React.Suspense fallback={<div className="grid min-h-screen place-items-center text-[14px] text-black/50">Loading…</div>}><Site /></React.Suspense>;
}
