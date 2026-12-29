"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, Facebook, GraduationCap, Instagram, LogIn, Mail, MapPin, Menu, Phone, X, Youtube } from "lucide-react";
import { cn } from "@/lib/utils";
import { SITE_THEMES, type SiteConfig, type ThemeLayout } from "@/data/site";
import { SiteImage } from "./artwork";

interface Ctx { config: SiteConfig; preview: boolean; frozen: boolean; href: (p: string) => string; L: ThemeLayout; pill: boolean }
const SiteCtx = React.createContext<Ctx | null>(null);
export const useSite = () => { const c = React.useContext(SiteCtx); if (!c) throw new Error("SiteCtx missing"); return c; };

const RADIUS = { sharp: "2px", soft: "10px", round: "24px" } as const;
const fam = (n: string) => `"${n}", ${/Fraunces|Playfair|Serif|Lora|DM Serif/i.test(n) ? "Georgia, serif" : "system-ui, sans-serif"}`;

export function SiteProvider({ config, preview, frozen = false, carry = "", children }: { config: SiteConfig; preview: boolean; frozen?: boolean; carry?: string; children: React.ReactNode }) {
  const theme = SITE_THEMES.find((t) => t.id === config.themeId) ?? SITE_THEMES[0];
  const L = theme.layout;
  const pill = config.branding.radius === "round" || L.header === "centered";
  const href = React.useCallback((p: string) => (preview ? `${p}${p.includes("?") ? "&" : "?"}preview=draft${carry ? `&${carry}` : ""}` : p), [preview, carry]);
  const b = config.branding;
  const pal = theme.palettes.find((x) => x.id === config.paletteId);
  const vars = {
    "--s-primary": b.primary, "--s-accent": b.accent,
    "--s-tint": pal?.tint ?? "color-mix(in srgb, var(--s-primary) 7%, #ffffff)",
    "--s-radius": RADIUS[b.radius], "--s-heading": fam(b.headingFont), "--s-body": fam(b.bodyFont), fontFamily: fam(b.bodyFont),
  } as React.CSSProperties;
  return (
    <SiteCtx.Provider value={{ config, preview, frozen, href, L, pill }}>
      <div style={vars} className="site-root min-h-screen bg-white text-[#1d1d1b] antialiased">{children}</div>
    </SiteCtx.Provider>
  );
}

export const H = ({ children, className, as: Tag = "h2" }: { children: React.ReactNode; className?: string; as?: "h1" | "h2" | "h3" }) => (
  <Tag style={{ fontFamily: "var(--s-heading)" }} className={cn("tracking-tight", className)}>{children}</Tag>
);

export function Btn({ href, children, variant = "primary", className, onClick, type }: { href?: string; children: React.ReactNode; variant?: "primary" | "accent" | "outline" | "light" | "ghostLight"; className?: string; onClick?: () => void; type?: "button" | "submit" }) {
  const { pill } = useSite();
  const base = cn("inline-flex h-11 shrink-0 items-center whitespace-nowrap justify-center gap-2 px-5 text-[14px] font-semibold transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2", pill ? "rounded-full" : "rounded-[var(--s-radius)]");
  const style: React.CSSProperties = variant === "primary" ? { background: "var(--s-primary)", color: "#fff" } : variant === "accent" ? { background: "var(--s-accent)", color: "#fff" } : variant === "light" ? { background: "#fff", color: "var(--s-primary)" } : variant === "ghostLight" ? { border: "1.5px solid rgba(255,255,255,.6)", color: "#fff" } : { border: "1.5px solid currentColor", color: "var(--s-primary)" };
  if (href) return <Link href={href} style={style} className={cn(base, className)}>{children}</Link>;
  return <button type={type ?? "button"} onClick={onClick} style={style} className={cn(base, className)}>{children}</button>;
}

export function Logo({ light = false }: { light?: boolean }) {
  const { config } = useSite();
  const b = config.branding;
  return (
    <span className="flex items-center gap-3">
      {b.logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={b.logoUrl} alt="" className="h-11 w-11 rounded-lg object-cover" />
      ) : (
        <svg viewBox="0 0 64 64" className="h-11 w-11 shrink-0" aria-hidden>
          <rect width="64" height="64" rx="15" fill={light ? "#fff" : "var(--s-primary)"} />
          <path d="M12 48V20h9.5L32 36.5 42.5 20H52v28h-8V33.5L35 46h-6l-9-12.5V48z" fill={light ? "var(--s-primary)" : "#fff"} />
          <circle cx="32" cy="12.5" r="4.2" fill="var(--s-accent)" />
          <path d="M13 54.5h38" stroke="#f0b64a" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )}
      <span className="min-w-0 text-left">
        <span style={{ fontFamily: "var(--s-heading)" }} className="block whitespace-nowrap text-[15px] font-bold leading-tight sm:text-[17px]">{b.siteName}</span>
        <span className={cn("hidden whitespace-nowrap text-[10.5px] font-medium uppercase tracking-[0.12em] sm:block", light ? "text-white/60" : "text-black/45")}>{b.tagline}</span>
      </span>
    </span>
  );
}

/* ------------------------------- Header ------------------------------- */

function MegaMenu({ onNavigate }: { onNavigate?: () => void }) {
  const { config, href } = useSite();
  const schools = config.schools.filter((s) => s.status === "Published");
  const programs = config.programs.filter((p) => p.status === "Published");
  return (
    <div className="absolute left-1/2 top-full z-50 w-[min(1000px,94vw)] -translate-x-1/2 pt-3">
      <div className="grid gap-x-6 gap-y-5 rounded-xl border border-black/10 bg-white p-6 shadow-2xl md:grid-cols-3">
        {schools.slice(0, 6).map((s) => (
          <div key={s.id}>
            <Link href={href(`/site/courses?school=${encodeURIComponent(s.name)}`)} onClick={onNavigate} style={{ color: "var(--s-primary)" }} className="text-[13.5px] font-bold hover:underline">{s.name}</Link>
            <ul className="mt-1.5 space-y-1">
              {programs.filter((p) => p.school === s.name).slice(0, 4).map((p) => <li key={p.id}><Link href={href(`/site/courses?q=${encodeURIComponent(p.name.split(" ")[0] + " " + (p.name.split(" ")[1] ?? ""))}`)} onClick={onNavigate} className="block truncate text-[12.5px] text-black/65 hover:text-black hover:underline">{p.name}</Link></li>)}
            </ul>
          </div>
        ))}
        <div className="col-span-full flex items-center justify-between border-t border-black/10 pt-4 text-[13px]"><span className="text-black/55">{programs.length} programmes across {schools.length} schools</span><Link href={href("/site/courses")} onClick={onNavigate} style={{ color: "var(--s-accent)" }} className="inline-flex items-center gap-1 font-semibold">View all programs<ArrowRight className="h-3.5 w-3.5" /></Link></div>
      </div>
    </div>
  );
}

export function SiteHeader() {
  const { config, href, L, preview, frozen } = useSite();
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const [mega, setMega] = React.useState(false);
  const h = config.header;
  const menu = config.menus.filter((m) => m.location === "Header" && m.visible === "Yes").sort((a, b) => a.order - b.order);
  const active = (p: string) => (p === "/site" ? pathname === "/site" : pathname.startsWith(p));
  const nav = (cls: string, withMega = false, activeStyle: React.CSSProperties = { color: "var(--s-primary)", borderColor: "var(--s-accent)" }, activeCls = "font-semibold") => menu.map((m) => {
    const isPrograms = withMega && m.href === "/site/courses";
    const link = (
      <Link key={m.id} href={href(m.href)} target={m.newTab === "Yes" ? "_blank" : undefined} onClick={() => setOpen(false)} className={cn(cls, "whitespace-nowrap", active(m.href) && activeCls)} style={active(m.href) ? activeStyle : undefined}>
        {m.label}{isPrograms && <ChevronDown className="ml-0.5 inline h-3.5 w-3.5" />}
      </Link>
    );
    return isPrograms ? (
      <div key={m.id} className="relative" onMouseEnter={() => setMega(true)} onMouseLeave={() => setMega(false)} onFocus={() => setMega(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setMega(false); }}>
        {link}{mega && !frozen && <MegaMenu onNavigate={() => setMega(false)} />}
      </div>
    ) : link;
  });
  const login = h.showLogin === "Yes" && <Link href={href("/site/login")} className="hidden items-center gap-1.5 whitespace-nowrap text-[13px] font-medium hover:underline lg:inline-flex"><LogIn className="h-3.5 w-3.5" />Portal login</Link>;
  const mobileNav = open && (
    <div className="border-b border-black/10 bg-white text-[#1d1d1b] lg:hidden"><nav aria-label="Mobile" className="mx-auto flex max-w-6xl flex-col px-5 py-2 text-[15px]">{nav("border-b border-black/5 py-3", false, { color: "var(--s-primary)" })}<Link href={href("/site/login")} className="py-3 font-medium" onClick={() => setOpen(false)}>Student / Parent login</Link><Btn href={href(h.ctaHref)} variant="accent" className="my-3">{h.ctaLabel}</Btn></nav></div>
  );
  const burger = <button type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((o) => !o)} className="grid h-10 w-10 place-items-center rounded-md border border-black/10 bg-white text-[#1d1d1b] lg:hidden">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>;
  const previewBanner = preview && !frozen && <div className="bg-[#1d1d1b] px-4 py-1 text-center text-[11.5px] text-white">Draft preview · changes here are not live until you publish</div>;
  const sticky = cn("z-40 bg-white", h.sticky === "Yes" && !frozen && "sticky top-0 shadow-[0_1px_0_rgba(0,0,0,0.06)]");

  /* University portal: utility bar + logo row with mega-menu */
  if (L.header === "portal") {
    return (
      <header className={sticky}>
        {previewBanner}
        {h.topBar === "Yes" && (
          <div style={{ background: "color-mix(in srgb, var(--s-primary) 88%, #000)" }} className="text-[12px] text-white">
            <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-6 px-5 py-1.5">
              <div className="flex items-center gap-4"><span className="inline-flex items-center gap-1.5"><Phone className="h-3 w-3" />Toll free {config.contact.tollFree}</span><span className="hidden items-center gap-1.5 md:inline-flex"><Mail className="h-3 w-3" />{config.contact.email}</span></div>
              <span className="hidden truncate text-white/85 lg:block">{h.topBarText}</span>
              <div className="flex items-center gap-4"><Link href={href("/site/placements")} className="hidden hover:underline sm:block">Placements</Link><Link href={href("/site/news")} className="hidden hover:underline sm:block">News</Link><Link href={href("/site/login")} className="inline-flex items-center gap-1 font-semibold hover:underline"><GraduationCap className="h-3.5 w-3.5" />Student / Parent login</Link></div>
            </div>
          </div>
        )}
        <div className="border-b border-black/10">
          <div className="mx-auto flex max-w-[1240px] items-center gap-6 px-5 py-3">
            <Link href={href("/site")}><Logo /></Link>
            <nav aria-label="Main" className="ml-4 hidden flex-1 items-center justify-center gap-5 text-[13.5px] lg:flex">{nav("border-b-2 border-transparent py-2 font-medium transition-colors hover:text-[color:var(--s-primary)]", true)}</nav>
            <div className="ml-auto flex items-center gap-3"><Btn href={href(h.ctaHref)} variant="accent" className="hidden h-10 px-4 text-[13px] sm:inline-flex">{h.ctaLabel}<ArrowRight className="h-4 w-4" /></Btn>{burger}</div>
          </div>
        </div>
        {mobileNav}
      </header>
    );
  }

  /* Academy classic: utility strip, branded masthead and a full-width navigation band */
  if (L.header === "classic") {
    return (
      <header className={cn(sticky, "bg-white")}>
        {previewBanner}
        <div style={{ background: "color-mix(in srgb, var(--s-primary) 72%, #000)" }} className="text-[12px] text-white">
          <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-6 px-5 py-1.5">
            <span className="truncate text-white/85">{h.topBarText}</span>
            <div className="flex items-center gap-5"><Link href={href("/site/placements")} className="hidden hover:underline sm:block">Placements</Link><Link href={href("/site/news")} className="hidden hover:underline sm:block">News</Link><Link href={href("/site/login")} className="inline-flex items-center gap-1 font-semibold hover:underline"><GraduationCap className="h-3.5 w-3.5" />Student / Parent login</Link></div>
          </div>
        </div>
        <div className="border-b border-black/10">
          <div className="mx-auto flex max-w-[1240px] items-center gap-6 px-5 py-4">
            <Link href={href("/site")}><Logo /></Link>
            <div className="ml-auto hidden items-center gap-7 text-[13px] lg:flex">
              <div className="flex items-center gap-2.5"><span style={{ color: "var(--s-accent)" }} className="grid h-9 w-9 place-items-center rounded-full border border-black/10"><Phone className="h-4 w-4" /></span><div><div className="text-[11px] uppercase tracking-wider text-black/45">Admissions helpline</div><div className="font-semibold">{config.contact.admissionsPhone}</div></div></div>
              <div className="flex items-center gap-2.5"><span style={{ color: "var(--s-accent)" }} className="grid h-9 w-9 place-items-center rounded-full border border-black/10"><Mail className="h-4 w-4" /></span><div><div className="text-[11px] uppercase tracking-wider text-black/45">Write to us</div><div className="font-semibold">{config.contact.email}</div></div></div>
              <Btn href={href(h.ctaHref)} variant="accent" className="h-10 px-5 text-[13px]">{h.ctaLabel}</Btn>
            </div>
            <span className="ml-auto lg:hidden">{burger}</span>
          </div>
        </div>
        <div style={{ background: "var(--s-primary)" }} className="hidden lg:block">
          <nav aria-label="Main" className="mx-auto flex max-w-[1240px] items-center justify-center gap-1 px-5 text-[13.5px] text-white">{nav("border-b-[3px] border-transparent px-4 py-3 font-medium transition-colors hover:bg-white/10", true, { color: "#fff", borderColor: "var(--s-accent)", background: "rgba(255,255,255,.08)" })}</nav>
        </div>
        {mobileNav}
      </header>
    );
  }

  /* Minimal (Scholar / Junior): a single airy row with pill navigation */
  if (L.header === "minimal") {
    return (
      <header className={cn(sticky, "bg-white/95 backdrop-blur")}>
        {previewBanner}
        <div className="border-b border-black/5">
          <div className="mx-auto flex max-w-[1240px] items-center gap-6 px-5 py-3.5">
            <Link href={href("/site")}><Logo /></Link>
            <nav aria-label="Main" className="ml-4 hidden flex-1 items-center justify-center gap-0.5 text-[14px] lg:flex">{nav("rounded-full px-3.5 py-2 font-medium text-black/70 transition-colors hover:bg-[color:var(--s-tint)] hover:text-[color:var(--s-primary)]", false, { color: "var(--s-primary)", background: "var(--s-tint)" })}</nav>
            <div className="ml-auto flex items-center gap-4">{login}<Btn href={href(h.ctaHref)} variant="accent" className="hidden h-10 sm:inline-flex">{h.ctaLabel}<ArrowRight className="h-4 w-4" /></Btn>{burger}</div>
          </div>
        </div>
        {mobileNav}
      </header>
    );
  }

  const top = h.topBar === "Yes" && (
    <div style={{ background: "var(--s-primary)" }} className="text-[12.5px] text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-2">
        <span className="truncate">{h.topBarText}</span>
        <span className="hidden items-center gap-4 opacity-90 md:flex"><span className="inline-flex items-center gap-1.5"><Phone className="h-3 w-3" />{config.contact.phone}</span><span className="inline-flex items-center gap-1.5"><Mail className="h-3 w-3" />{config.contact.email}</span></span>
      </div>
    </div>
  );
  return (
    <header className={sticky}>
      {previewBanner}{top}
      {L.header === "centered" ? (
        <div className="border-b border-black/10">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 lg:flex-col lg:gap-3 lg:py-5">
            <Link href={href("/site")} className="lg:mx-auto"><Logo /></Link>{burger}
            <nav aria-label="Main" className="hidden w-full items-center justify-center gap-7 border-t border-black/10 pt-3 text-[14px] lg:flex">
              {nav("border-b-2 border-transparent pb-1 transition-colors hover:text-[color:var(--s-primary)]")}
              <span className="ml-4 flex items-center gap-4">{login}<Btn href={href(h.ctaHref)} variant="accent" className="h-9 px-4 text-[13px]">{h.ctaLabel}</Btn></span>
            </nav>
          </div>
        </div>
      ) : (
        <div className="border-b border-black/10">
          <div className="mx-auto flex max-w-6xl items-center gap-8 px-5 py-3.5">
            <Link href={href("/site")}><Logo /></Link>
            <nav aria-label="Main" className="hidden flex-1 items-center gap-6 text-[14px] lg:flex">{nav("border-b-2 border-transparent py-1 font-medium transition-colors hover:text-[color:var(--s-primary)]")}</nav>
            <div className="ml-auto flex items-center gap-4">{login}<Btn href={href(h.ctaHref)} variant="accent" className="hidden h-10 sm:inline-flex">{h.ctaLabel}<ArrowRight className="h-4 w-4" /></Btn>{burger}</div>
          </div>
        </div>
      )}
      {mobileNav}
    </header>
  );
}

/* ------------------------------- Footer ------------------------------- */

export function SiteFooter() {
  const { config, href, L } = useSite();
  const f = config.footer, c = config.contact;
  const tone = L.footer;
  const light = tone === "light";
  const bg = tone === "portal" ? "color-mix(in srgb, var(--s-primary) 80%, #000)" : tone === "primary" ? "var(--s-primary)" : tone === "dark" ? "#101322" : "var(--s-tint)";
  const muted = light ? "text-black/65" : "text-white/75";
  const linkCls = light ? "text-black/70 hover:text-black hover:underline" : "text-white/80 hover:text-white hover:underline";
  const links = config.menus.filter((m) => m.location === "Footer" && m.visible === "Yes").sort((a, b) => a.order - b.order);
  const schools = config.schools.filter((s) => s.status === "Published");
  const soc = [[Facebook, f.facebook, "Facebook"], [Instagram, f.instagram, "Instagram"], [Youtube, f.youtube, "YouTube"]] as const;
  const head = (t: string) => <div style={{ color: "var(--s-accent)" }} className="text-[12px] font-bold uppercase tracking-[0.12em]">{t}</div>;
  return (
    <footer style={{ background: bg }} className={light ? "text-[#1d1d1b]" : "text-white"}>
      <div className="mx-auto grid max-w-[1240px] gap-10 px-5 py-14 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.3fr]">
        <div><Logo light={!light} /><p className={cn("mt-4 max-w-sm text-[13.5px] leading-relaxed", muted)}>{f.about}</p>
          <div className="mt-4 flex gap-2.5">{soc.map(([I, url, label]) => url ? <a key={label} href={url} target="_blank" rel="noreferrer" aria-label={label} className={cn("grid h-9 w-9 place-items-center rounded-full transition-colors", light ? "bg-black/5 hover:bg-black/10" : "bg-white/10 hover:bg-white/20")}><I className="h-4 w-4" /></a> : null)}</div></div>
        <div>{head("Schools")}<ul className="mt-3 space-y-2 text-[13.5px]">{schools.map((s) => <li key={s.id}><Link href={href(`/site/courses?school=${encodeURIComponent(s.name)}`)} className={linkCls}>{s.name}</Link></li>)}</ul></div>
        <div>{head("Quick links")}<ul className="mt-3 space-y-2 text-[13.5px]">{links.map((l) => <li key={l.id}><Link href={href(l.href)} className={linkCls}>{l.label}</Link></li>)}</ul></div>
        <div>{head("Contact")}
          <ul className={cn("mt-3 space-y-2.5 text-[13.5px]", light ? "text-black/75" : "text-white/80")}><li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" />{c.address}</li><li className="flex gap-2"><Phone className="mt-0.5 h-4 w-4 shrink-0" />{c.phone} · Admissions {c.admissionsPhone}</li><li className="flex gap-2"><Mail className="mt-0.5 h-4 w-4 shrink-0" />{c.email}</li></ul>
          <div className="mt-4 aspect-[16/8] overflow-hidden rounded-lg opacity-95"><SiteImage src={config.tour.imageUrl} art="campus" alt="Campus aerial view" /></div>
          {f.newsletter === "Yes" && <NewsletterForm light={light} />}</div>
      </div>
      <div className={cn("border-t", light ? "border-black/10" : "border-white/15")}><div className={cn("mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-2 px-5 py-4 text-[12px]", light ? "text-black/55" : "text-white/60")}><span>{f.copyright}</span><span>Demo website. All names, rankings and figures are fictional. Photographs via Unsplash. · Powered by OrynticLabs Catalog</span></div></div>
    </footer>
  );
}

function NewsletterForm({ light = false }: { light?: boolean }) {
  const [email, setEmail] = React.useState("");
  const [state, setState] = React.useState<"idle" | "err" | "ok">("idle");
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); setState(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? "ok" : "err"); }} className="mt-4">
      <label htmlFor="nl" className={cn("text-[12px]", light ? "text-black/60" : "text-white/70")}>Newsletter</label>
      <div className="mt-1 flex gap-2"><input id="nl" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setState("idle"); }} placeholder="you@example.com" aria-invalid={state === "err"} className={cn("h-10 min-w-0 flex-1 rounded-md border px-3 text-[13px] focus-visible:outline-none focus-visible:ring-2", light ? "border-black/20 bg-white text-[#1d1d1b] placeholder:text-black/40 focus-visible:ring-black/30" : "border-white/25 bg-white/10 text-white placeholder:text-white/50 focus-visible:ring-white/60")} /><button type="submit" style={{ background: "var(--s-accent)" }} className="h-10 rounded-md px-3 text-[13px] font-semibold text-white">Join</button></div>
      {state === "err" && <p role="alert" className={cn("mt-1 text-[12px]", light ? "text-[#c0392b]" : "text-[#ffb4a8]")}>Enter a valid email address.</p>}{state === "ok" && <p className={cn("mt-1 text-[12px]", light ? "text-black/65" : "text-white/80")}>Thanks! (Demo: nothing was sent.)</p>}
    </form>
  );
}
