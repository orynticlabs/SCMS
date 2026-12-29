"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Award, BadgeCheck, BookOpen, Briefcase, Bus, Calendar, Check, ChevronDown, ChevronLeft, ChevronRight, Clock, Cpu, FileText, FlaskConical, GraduationCap, Heart, Home, Landmark, Library, MapPin, Minus, Monitor, Palette, Phone, Play, Plus, Quote, Search, Shield, Sparkles, Star, Theater, TrendingUp, Trophy, Users, X } from "lucide-react";
import { toast } from "sonner";
import { C } from "@/data/collections";
import { useAuth } from "@/lib/auth";
import { ACCOUNTS } from "@/data/accounts";
import { roleById } from "@/lib/roles";
import { cn, formatDate, monthShort } from "@/lib/utils";
import type { HomeSection, Program } from "@/data/site";
import { TODAY } from "@/data/seed-utils";
import { SiteImage } from "./artwork";
import { Btn, H, useSite } from "./site-shell";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = { users: Users, "book-open": BookOpen, palette: Palette, shield: Shield, flask: FlaskConical, library: Library, trophy: Trophy, theater: Theater, monitor: Monitor, bus: Bus, home: Home, heart: Heart, cpu: Cpu, briefcase: Briefcase, landmark: Landmark, graduation: GraduationCap };
const initials = (n: string) => n.replace(/^(Dr\.|Prof\.|Mr\.|Mrs\.|Ms\.)\s*/, "").split(" ").map((w) => w[0]).slice(0, 2).join("");

/* ------------------------------ primitives ------------------------------ */
function Section({ children, tinted, className, id }: { children: React.ReactNode; tinted?: boolean; className?: string; id?: string }) {
  return <section id={id} style={tinted ? { background: "var(--s-tint)" } : undefined} className={cn("py-14 sm:py-[72px]", className)}><div className="mx-auto max-w-[1240px] px-5">{children}</div></section>;
}
function Heading({ eyebrow, title, sub, center, light }: { eyebrow?: string; title: string; sub?: string; center?: boolean; light?: boolean }) {
  const { L } = useSite();
  const c = center ?? L.heading !== "left";
  const weight = L.cards === "playful" ? "font-extrabold" : L.heading === "left" ? "font-bold" : "font-semibold";
  return (
    <div className={cn("mb-9 max-w-2xl", c && "mx-auto text-center")}>
      {eyebrow && <div style={{ color: "var(--s-accent)" }} className="mb-2 text-[12px] font-bold uppercase tracking-[0.16em]">{eyebrow}</div>}
      <H className={cn("text-[28px] leading-tight sm:text-[36px]", weight, light && "text-white")}>{title}</H>
      {L.heading === "ornament" && <div className={cn("mt-3 flex items-center gap-2", c && "justify-center")}><span style={{ background: "var(--s-accent)" }} className="h-0.5 w-10" /><span style={{ background: "var(--s-accent)" }} className="h-1.5 w-1.5 rotate-45" /><span style={{ background: "var(--s-accent)" }} className="h-0.5 w-10" /></div>}
      {L.heading === "center" && <div className={cn("mt-3 flex", c && "justify-center")}><span style={{ background: "var(--s-accent)" }} className={cn("h-[3px] w-14", L.cards === "playful" && "rounded-full")} /></div>}
      {sub && <p className={cn("mt-3 text-[15.5px] leading-relaxed", light ? "text-white/75" : "text-black/65")}>{sub}</p>}
    </div>
  );
}
function Card({ children, className, flush, i = 0 }: { children: React.ReactNode; className?: string; flush?: boolean; i?: number }) {
  const { L } = useSite();
  let cls = "", style: React.CSSProperties | undefined;
  if (L.cards === "outline") cls = "rounded-[var(--s-radius)] border border-black/10 bg-white hover:shadow-lg";
  else if (L.cards === "accent") { cls = "rounded-[var(--s-radius)] bg-white shadow-[0_2px_14px_rgba(16,19,34,0.08)] hover:shadow-lg"; style = { borderTop: "3px solid var(--s-accent)" }; }
  else if (L.cards === "flat") cls = "rounded-[var(--s-radius)] bg-white ring-1 ring-black/[0.05] shadow-[0_10px_30px_-14px_rgba(15,23,42,0.22)] hover:-translate-y-0.5 hover:shadow-[0_18px_38px_-14px_rgba(15,23,42,0.3)]";
  else { cls = "rounded-[28px] border-2 hover:-translate-y-1 hover:shadow-lg"; style = { background: i % 3 === 0 ? "color-mix(in srgb, var(--s-primary) 7%, #fff)" : i % 3 === 1 ? "color-mix(in srgb, var(--s-accent) 13%, #fff)" : "#fff", borderColor: "color-mix(in srgb, var(--s-primary) 12%, transparent)" }; }
  return <div style={style} className={cn("overflow-hidden transition-all duration-200", cls, !flush && "p-6", className)}>{children}</div>;
}
function Avatar({ name, src, size = 48 }: { name: string; src?: string; size?: number }) {
  const [bad, setBad] = React.useState(false);
  return (
    <span style={{ width: size, height: size, background: "var(--s-tint)", color: "var(--s-primary)", fontFamily: "var(--s-heading)", fontSize: size * 0.36 }} className="relative grid shrink-0 place-items-center overflow-hidden rounded-full font-bold ring-2 ring-white">
      {src && !bad ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={src} alt={name} loading="lazy" onError={() => setBad(true)} className="h-full w-full object-cover object-top" /> : initials(name)}
    </span>
  );
}
function PageHero({ title, sub }: { title: string; sub?: string }) {
  const { L, href, config } = useSite();
  const path = usePathname();
  const crumb = path.split("/").filter(Boolean).slice(1);
  const mode = L.pageHero;
  const dark = mode !== "tint";
  const photo = config.hero.find((h) => h.active === "Yes" && h.imageUrl)?.imageUrl ?? config.tour.imageUrl;
  const weight = L.cards === "playful" ? "font-extrabold" : L.heading === "left" ? "font-extrabold" : "font-semibold";
  return (
    <div style={{ background: dark ? "var(--s-primary)" : "var(--s-tint)", color: dark ? "#fff" : "#1d1d1b" }} className="relative overflow-hidden border-b border-black/5">
      {mode === "photo" && <><div aria-hidden className="absolute inset-0"><SiteImage src={photo} art="campus" alt="" eager className="rounded-none" /></div><div aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(90deg, color-mix(in srgb, var(--s-primary) 95%, transparent) 20%, color-mix(in srgb, var(--s-primary) 68%, transparent))" }} /></>}
      {L.cards === "playful" && <><span aria-hidden style={{ background: "var(--s-accent)" }} className="absolute -right-10 -top-16 h-56 w-56 rounded-full opacity-20" /><span aria-hidden style={{ background: "var(--s-primary)" }} className="absolute -bottom-20 left-1/3 h-44 w-44 rounded-full opacity-[0.08]" /></>}
      <div className="relative mx-auto max-w-[1240px] px-5 py-12 sm:py-16">
        <nav aria-label="Breadcrumb" className={cn("mb-3 flex items-center gap-1.5 text-[12.5px]", dark ? "text-white/70" : "text-black/55")}><Link href={href("/site")} className="hover:underline">Home</Link>{crumb.map((c) => <React.Fragment key={c}><ChevronRight className="h-3 w-3" /><span className="capitalize">{c.replace("-", " ")}</span></React.Fragment>)}</nav>
        <H as="h1" className={cn("text-[34px] leading-tight sm:text-[46px]", weight)}>{title}</H>
        {sub && <p className={cn("mt-3 max-w-2xl text-[16px] leading-relaxed", dark ? "text-white/80" : "text-black/65")}>{sub}</p>}
        {L.heading !== "left" && <span style={{ background: "var(--s-accent)" }} className="mt-5 block h-[3px] w-14" />}
      </div>
    </div>
  );
}
const Stars = ({ n }: { n: number }) => <span className="flex gap-0.5" aria-label={`${n} out of 5 stars`}>{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-3.5 w-3.5" style={{ color: i < n ? "var(--s-accent)" : "#ddd", fill: i < n ? "var(--s-accent)" : "#ddd" }} />)}</span>;
const field = "mt-1 w-full rounded-[var(--s-radius)] border border-black/20 bg-white px-3.5 py-2.5 text-[14.5px] text-[#1d1d1b] focus-visible:outline-none focus-visible:ring-2";
const Err = ({ m }: { m?: string }) => (m ? <p role="alert" className="mt-1 text-[12.5px] text-[#c0392b]">{m}</p> : null);

/* ---------------------------- enquiry form ---------------------------- */
function useEnquiry() {
  const { config } = useSite();
  const programs = config.programs.filter((p) => p.status === "Published").map((p) => p.name);
  const [f, setF] = React.useState({ studentName: "", parentName: "", phone: "", email: "", city: "", classApplying: "", message: "" });
  const [e, setE] = React.useState<Record<string, string>>({});
  const [done, setDone] = React.useState<string | null>(null);
  const set = (k: keyof typeof f, v: string) => { setF((p) => ({ ...p, [k]: v })); setE((p) => ({ ...p, [k]: "" })); };
  const submit = (opts: { needParent: boolean }) => {
    const er: Record<string, string> = {};
    if (!f.studentName.trim()) er.studentName = "Your name is required";
    if (opts.needParent && !f.parentName.trim()) er.parentName = "Parent / guardian name is required";
    if (!/^\+?[\d][\d\s-]{8,15}$/.test(f.phone)) er.phone = "Enter a valid mobile number";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) er.email = "Enter a valid email address";
    if (!f.classApplying) er.classApplying = "Choose a programme";
    setE(er); if (Object.keys(er).length) return;
    const n = C.enquiries.getAll().length + 1;
    const enquiryNo = `ENQ-27-${100 + n}`;
    C.enquiries.create({ enquiryNo, studentName: f.studentName.trim(), parentName: f.parentName.trim() || f.studentName.trim(), phone: f.phone, email: f.email, classApplying: f.classApplying, source: "Website", date: TODAY, followUp: TODAY, assignedTo: "Pooja Bhatia", status: "New", notes: [f.city && `City: ${f.city}`, f.message.trim() || "Submitted via the website enquiry form."].filter(Boolean).join(" · ") });
    setDone(enquiryNo);
  };
  const reset = () => { setDone(null); setF({ studentName: "", parentName: "", phone: "", email: "", city: "", classApplying: "", message: "" }); };
  return { f, e, set, submit, done, reset, programs };
}

function HeroEnquiry() {
  const { f, e, set, submit, done, reset, programs } = useEnquiry();
  if (done) return (
    <div className="rounded-xl bg-white p-6 text-center text-[#1d1d1b] shadow-2xl"><span style={{ background: "var(--s-accent)" }} className="mx-auto grid h-12 w-12 place-items-center rounded-full text-white"><Check className="h-6 w-6" /></span><H as="h3" className="mt-3 text-[20px] font-bold">Thank you!</H><p className="mt-1 text-[14px] text-black/65">Enquiry <strong>{done}</strong> received. A counsellor will call you within one working day.</p><button type="button" onClick={reset} style={{ color: "var(--s-primary)" }} className="mt-4 text-[13.5px] font-semibold hover:underline">Submit another</button></div>
  );
  return (
    <form noValidate onSubmit={(ev) => { ev.preventDefault(); submit({ needParent: false }); }} className="rounded-xl bg-white p-5 text-[#1d1d1b] shadow-2xl sm:p-6" aria-label="Quick enquiry">
      <H as="h3" className="text-[19px] font-bold">Apply for 2027 admissions</H><p className="mt-0.5 text-[12.5px] text-black/55">Get a free counselling call. No spam.</p>
      <div className="mt-4 space-y-3">
        <div><label htmlFor="he-n" className="sr-only">Full name</label><input id="he-n" placeholder="Full name *" value={f.studentName} onChange={(x) => set("studentName", x.target.value)} aria-invalid={!!e.studentName} className={field} /><Err m={e.studentName} /></div>
        <div className="grid grid-cols-2 gap-3"><div><label htmlFor="he-p" className="sr-only">Mobile</label><input id="he-p" inputMode="tel" placeholder="Mobile *" value={f.phone} onChange={(x) => set("phone", x.target.value)} aria-invalid={!!e.phone} className={field} /><Err m={e.phone} /></div><div><label htmlFor="he-c" className="sr-only">City</label><input id="he-c" placeholder="City" value={f.city} onChange={(x) => set("city", x.target.value)} className={field} /></div></div>
        <div><label htmlFor="he-e" className="sr-only">Email</label><input id="he-e" type="email" placeholder="Email *" value={f.email} onChange={(x) => set("email", x.target.value)} aria-invalid={!!e.email} className={field} /><Err m={e.email} /></div>
        <div><label htmlFor="he-g" className="sr-only">Programme</label><select id="he-g" value={f.classApplying} onChange={(x) => set("classApplying", x.target.value)} aria-invalid={!!e.classApplying} className={field}><option value="">Select programme *</option>{programs.map((p) => <option key={p}>{p}</option>)}</select><Err m={e.classApplying} /></div>
        <Btn type="submit" variant="accent" className="w-full">Apply now<ArrowRight className="h-4 w-4" /></Btn>
      </div>
    </form>
  );
}

/* -------------------------------- sections ------------------------------- */
const overlay = (a: number, b: number, dir = "100deg") => `linear-gradient(${dir}, color-mix(in srgb, var(--s-primary) ${a}%, transparent) 25%, color-mix(in srgb, var(--s-primary) ${b}%, transparent))`;

function Hero() {
  const { config, href, L, frozen } = useSite();
  const slides = config.hero.filter((s) => s.active === "Yes");
  const [i, setI] = React.useState(0);
  React.useEffect(() => { if (frozen || slides.length < 2) return; const t = setInterval(() => setI((x) => (x + 1) % slides.length), 7000); return () => clearInterval(t); }, [slides.length, frozen]);
  if (slides.length === 0) return null;
  const s = slides[Math.min(i, slides.length - 1)];
  const ctrl = slides.length > 1 && (
    <div className="mt-7 flex items-center gap-3"><button type="button" aria-label="Previous slide" onClick={() => setI((i - 1 + slides.length) % slides.length)} className="grid h-9 w-9 place-items-center rounded-full border border-current/30"><ChevronLeft className="h-4 w-4" /></button>
      {slides.map((x, k) => <button key={x.id} type="button" aria-label={`Slide ${k + 1}`} aria-current={k === i} onClick={() => setI(k)} style={{ background: k === i ? "var(--s-accent)" : "currentColor", opacity: k === i ? 1 : 0.3 }} className="h-2 w-6 rounded-full" />)}
      <button type="button" aria-label="Next slide" onClick={() => setI((i + 1) % slides.length)} className="grid h-9 w-9 place-items-center rounded-full border border-current/30"><ChevronRight className="h-4 w-4" /></button></div>
  );
  const photo = (cls?: string) => <SiteImage key={s.id} src={s.imageUrl} art={s.art} alt={s.headline} eager className={cn("rounded-none", cls)} />;

  if (L.hero === "form") {
    return (
      <section style={{ background: "var(--s-primary)", color: "#fff" }} className="relative overflow-hidden">
        <div aria-hidden className="absolute inset-0">{photo()}</div>
        <div aria-hidden className="absolute inset-0" style={{ background: overlay(96, 62) }} />
        <div className="relative mx-auto grid max-w-[1240px] items-center gap-10 px-5 py-14 lg:grid-cols-[1.25fr_420px] lg:py-20">
          <div>
            <span style={{ background: "var(--s-accent)" }} className="inline-flex items-center gap-2 rounded-[var(--s-radius)] px-3 py-1 text-[12px] font-bold uppercase tracking-wider"><Award className="h-3.5 w-3.5" />NAAC A+ · UGC approved</span>
            <H as="h1" className="mt-5 text-[38px] font-extrabold leading-[1.05] sm:text-[54px]">{s.headline}</H>
            <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-white/85">{s.subheadline}</p>
            <div className="mt-7 flex flex-wrap gap-3"><Btn href={href(s.ctaHref)} variant="accent">{s.ctaLabel}<ArrowRight className="h-4 w-4" /></Btn>{s.secondaryLabel && <Btn href={href(s.secondaryHref)} variant="ghostLight">{s.secondaryLabel}</Btn>}</div>
            <div className="text-white">{ctrl}</div>
          </div>
          <HeroEnquiry />
        </div>
      </section>
    );
  }
  if (L.hero === "arch") {
    return (
      <section style={{ background: "var(--s-tint)" }}>
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 md:grid-cols-[1.1fr_1fr] md:py-20">
          <div><div style={{ color: "var(--s-accent)" }} className="mb-3 text-[12px] font-bold uppercase tracking-[0.18em]">Est. {config.about.established}</div>
            <H as="h1" className="text-[38px] font-semibold leading-[1.08] sm:text-[54px]">{s.headline}</H><p className="mt-5 max-w-lg text-[17px] leading-relaxed text-black/70">{s.subheadline}</p>
            <div className="mt-8 flex flex-wrap gap-3"><Btn href={href(s.ctaHref)}>{s.ctaLabel}<ArrowRight className="h-4 w-4" /></Btn>{s.secondaryLabel && <Btn href={href(s.secondaryHref)} variant="outline">{s.secondaryLabel}</Btn>}</div>{ctrl}</div>
          <div className="mx-auto w-full max-w-md"><div style={{ borderRadius: "999px 999px 24px 24px", border: "6px solid #fff", boxShadow: "0 24px 60px -20px rgba(0,0,0,0.3)" }} className="aspect-[4/5] overflow-hidden">{photo()}</div></div>
        </div>
      </section>
    );
  }
  if (L.hero === "split") {
    return (
      <section style={{ background: "var(--s-primary)", color: "#fff" }} className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-24 pt-14 md:grid-cols-[1.15fr_1fr] md:pb-28 md:pt-20">
          <div><span style={{ background: "var(--s-accent)" }} className="inline-block rounded-[var(--s-radius)] px-3 py-1 text-[12px] font-bold uppercase tracking-wider">Admissions open</span>
            <H as="h1" className="mt-5 text-[40px] font-extrabold leading-[1.05] sm:text-[58px]">{s.headline}</H><p className="mt-5 max-w-lg text-[17px] leading-relaxed text-white/80">{s.subheadline}</p>
            <div className="mt-8 flex flex-wrap gap-3"><Btn href={href(s.ctaHref)} variant="accent">{s.ctaLabel}<ArrowRight className="h-4 w-4" /></Btn>{s.secondaryLabel && <Btn href={href(s.secondaryHref)} variant="light">{s.secondaryLabel}</Btn>}</div><div className="text-white">{ctrl}</div></div>
          <div className="relative"><div style={{ background: "var(--s-accent)" }} className="absolute -right-3 -top-3 h-full w-full rounded-[var(--s-radius)]" /><div className="relative aspect-[4/3] overflow-hidden rounded-[var(--s-radius)] bg-white">{photo()}</div></div>
        </div>
      </section>
    );
  }
  if (L.hero === "fullbleed") {
    const quick: [React.ComponentType<{ className?: string; style?: React.CSSProperties }>, string, string, string][] = [[FileText, "Apply online", "Admissions 2027", "/site/inquiry"], [BookOpen, "Programmes", `${config.programs.filter((p) => p.status === "Published").length} courses`, "/site/courses"], [Award, "Scholarships", "Up to 100% waiver", "/site/admissions"], [TrendingUp, "Placements", config.placement.highest + " highest", "/site/placements"], [MapPin, "Campus & hostels", "Visit us", "/site/infrastructure"]];
    return (
      <section>
        <div style={{ background: "var(--s-primary)" }} className="relative min-h-[560px] overflow-hidden text-white">
          <div aria-hidden className="absolute inset-0">{photo()}</div>
          <div aria-hidden className="absolute inset-0" style={{ background: overlay(94, 30, "90deg") }} />
          <div className="relative mx-auto max-w-[1240px] px-5 pb-44 pt-20 md:pt-28">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3"><span style={{ background: "var(--s-accent)" }} className="h-px w-10" /><span style={{ color: "var(--s-accent)" }} className="text-[12px] font-bold uppercase tracking-[0.2em]">Est. {config.about.established} · NAAC A+</span></div>
              <H as="h1" className="mt-5 text-[42px] font-semibold leading-[1.06] sm:text-[62px]">{s.headline}</H>
              <p className="mt-5 max-w-xl text-[17.5px] leading-relaxed text-white/85">{s.subheadline}</p>
              <div className="mt-8 flex flex-wrap gap-3"><Btn href={href(s.ctaHref)} variant="accent">{s.ctaLabel}<ArrowRight className="h-4 w-4" /></Btn>{s.secondaryLabel && <Btn href={href(s.secondaryHref)} variant="ghostLight">{s.secondaryLabel}</Btn>}</div>
              {ctrl}
            </div>
          </div>
        </div>
        <div className="relative z-10 mx-auto -mt-28 max-w-[1240px] px-5">
          <div className="grid grid-cols-2 overflow-hidden bg-white text-[#1d1d1b] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.35)] md:grid-cols-5" style={{ borderTop: "4px solid var(--s-accent)" }}>
            {quick.map(([Icon, t, d, h], k) => <Link key={t} href={href(h)} className={cn("group flex flex-col items-center gap-1.5 px-4 py-6 text-center transition-colors hover:bg-[color:var(--s-tint)]", k > 0 && "md:border-l md:border-black/10", k > 1 && "border-t border-black/10 md:border-t-0")}><Icon className="h-7 w-7" style={{ color: "var(--s-primary)" }} /><span style={{ fontFamily: "var(--s-heading)" }} className="text-[16px] font-semibold">{t}</span><span className="text-[12px] text-black/55">{d}</span></Link>)}
          </div>
        </div>
      </section>
    );
  }
  if (L.hero === "editorial") {
    const st = config.stats.slice(0, 3);
    return (
      <section style={{ background: "var(--s-tint)" }} className="overflow-hidden">
        <div className="mx-auto grid max-w-[1240px] items-center gap-12 px-5 py-14 md:grid-cols-[1.05fr_1fr] md:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[12.5px] font-semibold shadow-sm"><span style={{ background: "var(--s-accent)" }} className="h-2 w-2 rounded-full" />Admissions 2027 are open</span>
            <H as="h1" className="mt-6 text-[40px] font-semibold leading-[1.06] sm:text-[58px]">{s.headline}</H>
            <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-black/65">{s.subheadline}</p>
            <div className="mt-8 flex flex-wrap gap-3"><Btn href={href(s.ctaHref)}>{s.ctaLabel}<ArrowRight className="h-4 w-4" /></Btn>{s.secondaryLabel && <Btn href={href(s.secondaryHref)} variant="outline">{s.secondaryLabel}</Btn>}</div>
            <div className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-black/10 pt-6">{st.map((x) => <div key={x.id}><div style={{ fontFamily: "var(--s-heading)", color: "var(--s-primary)" }} className="text-[26px] font-semibold leading-none">{x.value}</div><div className="mt-1.5 text-[12px] leading-snug text-black/55">{x.label}</div></div>)}</div>
            {ctrl}
          </div>
          <div className="relative mx-auto w-full max-w-lg">
            <div className="aspect-[4/5] overflow-hidden rounded-[32px] shadow-[0_30px_70px_-25px_rgba(15,23,42,0.5)]">{photo()}</div>
            <div className="absolute -left-5 bottom-10 rounded-2xl bg-white px-4 py-3 shadow-xl"><div style={{ fontFamily: "var(--s-heading)", color: "var(--s-primary)" }} className="text-[24px] font-semibold leading-none">{config.placement.highest}</div><div className="mt-1 text-[11.5px] text-black/55">Highest package, Class of 2026</div></div>
            <div style={{ background: "var(--s-accent)" }} className="absolute -right-3 top-8 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12.5px] font-bold text-white shadow-lg"><BadgeCheck className="h-4 w-4" />NAAC A+</div>
          </div>
        </div>
      </section>
    );
  }
  // playful
  return (
    <section style={{ background: "var(--s-tint)" }} className="relative overflow-hidden">
      <span aria-hidden style={{ background: "var(--s-accent)" }} className="absolute -left-24 -top-24 h-72 w-72 rounded-full opacity-[0.16]" />
      <span aria-hidden style={{ background: "var(--s-primary)" }} className="absolute -bottom-28 right-[38%] h-64 w-64 rounded-full opacity-[0.08]" />
      <div className="relative mx-auto grid max-w-[1240px] items-center gap-12 px-5 pb-24 pt-12 md:grid-cols-2 md:pb-28 md:pt-16">
        <div>
          <span style={{ background: "var(--s-accent)" }} className="inline-flex -rotate-2 items-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-extrabold text-white shadow-md"><Sparkles className="h-4 w-4" />Admissions open!</span>
          <H as="h1" className="mt-5 text-[40px] font-extrabold leading-[1.05] sm:text-[60px]">{s.headline}</H>
          <p className="mt-5 max-w-lg text-[17.5px] leading-relaxed text-black/70">{s.subheadline}</p>
          <div className="mt-7 flex flex-wrap gap-3"><Btn href={href(s.ctaHref)} variant="accent">{s.ctaLabel}<ArrowRight className="h-4 w-4" /></Btn>{s.secondaryLabel && <Btn href={href(s.secondaryHref)} variant="outline">{s.secondaryLabel}</Btn>}</div>
          <ul className="mt-7 flex flex-wrap gap-2">{["CBSE · Nursery to Class 12", "Safe, caring campus", "Activity-led learning"].map((c) => <li key={c} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[13px] font-semibold shadow-sm"><Check className="h-3.5 w-3.5" style={{ color: "var(--s-primary)" }} />{c}</li>)}</ul>
          {ctrl}
        </div>
        <div className="relative mx-auto w-full max-w-lg">
          <div className="aspect-[4/3] rotate-2 overflow-hidden rounded-[56px] border-[8px] border-white shadow-[0_26px_60px_-24px_rgba(0,0,0,0.45)]">{photo()}</div>
          <div className="absolute -left-4 top-6 -rotate-6 rounded-2xl bg-white px-4 py-2.5 shadow-xl"><div style={{ fontFamily: "var(--s-heading)", color: "var(--s-primary)" }} className="text-[22px] font-extrabold leading-none">{config.stats[0]?.value}</div><div className="text-[11.5px] font-semibold text-black/55">{config.stats[0]?.label}</div></div>
          <div style={{ background: "var(--s-primary)" }} className="absolute -bottom-4 right-2 inline-flex rotate-3 items-center gap-2 rounded-2xl px-4 py-2.5 text-[13px] font-bold text-white shadow-xl"><Heart className="h-4 w-4" style={{ color: "var(--s-accent)" }} />Safe & caring campus</div>
        </div>
      </div>
      <svg aria-hidden viewBox="0 0 1440 60" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-10 w-full"><path d="M0 30 Q 180 0 360 24 T 720 24 T 1080 24 T 1440 24 V60 H0Z" fill="#fff" /></svg>
    </section>
  );
}

function Rankings() {
  const { config, L } = useSite();
  const list = config.rankings.filter((r) => r.status === "Published");
  return (
    <section style={{ background: L.header === "portal" || L.header === "classic" ? "#fff" : "var(--s-tint)" }} className="border-b border-black/5">
      <div className="mx-auto grid max-w-[1240px] grid-cols-2 gap-px px-5 py-6 sm:grid-cols-3 lg:grid-cols-6">
        {list.map((r) => <div key={r.id} className="flex items-center gap-3 px-3 py-2"><span style={{ background: "var(--s-primary)", fontFamily: "var(--s-heading)" }} className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-[13px] font-extrabold text-white">{r.badge}</span><div className="min-w-0"><div className="truncate text-[13px] font-bold leading-tight">{r.title}</div><div className="line-clamp-2 text-[11.5px] leading-snug text-black/55">{r.detail}</div></div></div>)}
      </div>
    </section>
  );
}

function Stats() {
  const { config, L } = useSite();
  const band = L.statsBand;
  return (
    <section>
      <div className="mx-auto max-w-[1240px] px-5 py-10"><div style={band ? { background: "var(--s-primary)" } : undefined} className={cn("grid grid-cols-2 gap-px overflow-hidden rounded-[var(--s-radius)] md:grid-cols-5", band ? "text-white" : "bg-black/10")}>
        {config.stats.map((s) => <div key={s.id} style={band ? undefined : { background: "#fff" }} className={cn("px-5 py-7 text-center", band && "border-r border-white/15 last:border-0")}><div style={{ fontFamily: "var(--s-heading)", color: band ? "var(--s-accent)" : "var(--s-primary)" }} className="text-[30px] font-extrabold leading-none sm:text-[38px]">{s.value}</div><div className={cn("mt-2 text-[12.5px]", band ? "text-white/80" : "text-black/60")}>{s.label}</div></div>)}
      </div></div>
    </section>
  );
}

function About({ full }: { full?: boolean }) {
  const { config, href, L } = useSite();
  const a = config.about;
  const inset = config.gallery.find((g) => g.imageUrl && g.category === "Campus")?.imageUrl;
  const imgCls = L.hero === "arch" ? "rounded-t-[200px] rounded-b-[var(--s-radius)]" : L.hero === "playful" ? "rounded-[48px]" : L.hero === "editorial" ? "rounded-[32px]" : "";
  return (
    <Section>
      <div className="grid items-center gap-12 md:grid-cols-2">
        <div className="relative pb-6 md:pb-0">
          <div className={cn("aspect-[5/4] overflow-hidden shadow-xl", imgCls || "rounded-[var(--s-radius)]")}><SiteImage src={a.imageUrl} art="classroom" alt="Students in a lecture" className="rounded-none" /></div>
          {inset && L.hero !== "arch" && <div className="absolute -bottom-6 -left-4 hidden aspect-[4/3] w-[38%] overflow-hidden rounded-[var(--s-radius)] border-[5px] border-white shadow-xl sm:block"><SiteImage src={inset} art="campus" alt="Campus" className="rounded-none" /></div>}
          {L.hero !== "arch" && <div style={{ background: "var(--s-accent)" }} className="absolute -bottom-5 -right-3 rounded-[var(--s-radius)] px-5 py-4 text-white shadow-lg"><div style={{ fontFamily: "var(--s-heading)" }} className="text-[30px] font-extrabold leading-none">{a.established}</div><div className="text-[12px] font-semibold">Established</div></div>}
        </div>
        <div><Heading eyebrow="About us" title={a.heading} center={false} />{a.body.split("\n\n").slice(0, full ? 5 : 1).map((p, i) => <p key={i} className="mb-3 text-[15.5px] leading-relaxed text-black/70">{p}</p>)}
          <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">{a.highlights.split(",").map((h) => h.trim()).filter(Boolean).slice(0, full ? 8 : 4).map((h) => <li key={h} className="flex items-start gap-2 text-[14px]"><span style={{ background: "var(--s-accent)" }} className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-white"><Check className="h-3 w-3" /></span>{h}</li>)}</ul>
          {!full && <Btn href={href("/site/about")} variant="outline" className="mt-7">Read our story<ArrowRight className="h-4 w-4" /></Btn>}</div>
      </div>
    </Section>
  );
}

function ProgramCard({ p, i = 0 }: { p: Program; i?: number }) {
  const { config, href } = useSite();
  const img = p.imageUrl || config.schools.find((s) => s.name === p.school)?.imageUrl;
  const art = p.level === "Doctoral" ? "lab" : p.level === "School (K-12)" ? "classroom" : "campus";
  return (
    <Card flush i={i} className="flex h-full flex-col">
      <div className="relative aspect-[16/9] overflow-hidden"><SiteImage src={img} art={art} alt={p.school} className="rounded-none transition-transform duration-500 hover:scale-105" /><span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11.5px] font-semibold shadow-sm" style={{ color: "var(--s-primary)" }}>{p.level}</span><span className="absolute bottom-3 right-3 rounded-full bg-black/55 px-2.5 py-1 text-[11.5px] font-medium text-white backdrop-blur">{p.duration}</span></div>
      <div className="flex flex-1 flex-col p-5">
        <H as="h3" className="text-[17.5px] font-bold leading-snug">{p.name}</H><div className="mt-0.5 text-[12.5px] font-medium" style={{ color: "var(--s-accent)" }}>{p.school}</div><p className="mt-2 flex-1 text-[13.5px] leading-relaxed text-black/65">{p.description}</p>
        <dl className="mt-4 space-y-1 border-t border-black/10 pt-3 text-[12.5px]"><div className="flex gap-2"><dt className="shrink-0 text-black/50">Eligibility</dt><dd className="font-medium">{p.eligibility}</dd></div><div className="flex gap-2"><dt className="text-black/50">Seats</dt><dd className="font-medium">{p.seats}</dd></div></dl>
        <Link href={href(`/site/inquiry?program=${encodeURIComponent(p.name)}`)} style={{ color: "var(--s-primary)" }} className="mt-4 inline-flex items-center gap-1.5 text-[13.5px] font-semibold hover:underline">Apply / enquire<ArrowRight className="h-3.5 w-3.5" /></Link>
      </div>
    </Card>
  );
}

const LEVELS = ["Undergraduate", "Postgraduate", "Doctoral", "Diploma", "School (K-12)"];
function ProgramTabs({ limit = 6 }: { limit?: number }) {
  const { config, href } = useSite();
  const all = config.programs.filter((p) => p.status === "Published");
  const levels = LEVELS.filter((l) => all.some((p) => p.level === l));
  const [lv, setLv] = React.useState(levels[0] ?? "");
  const shown = all.filter((p) => p.level === lv).slice(0, limit);
  return (
    <div>
      <div className="mb-7 flex flex-wrap gap-2" role="tablist">{levels.map((l) => <button key={l} type="button" role="tab" aria-selected={lv === l} onClick={() => setLv(l)} style={lv === l ? { background: "var(--s-primary)", color: "#fff" } : undefined} className={cn("h-10 rounded-full border border-black/15 px-5 text-[13.5px] font-semibold", lv !== l && "bg-white hover:bg-black/5")}>{l}<span className="ml-1.5 text-[11.5px] opacity-70">{all.filter((p) => p.level === l).length}</span></button>)}</div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{shown.map((p, i) => <ProgramCard key={p.id} p={p} i={i} />)}</div>
      <div className="mt-9 text-center"><Btn href={href("/site/courses")} variant="outline">View all {all.length} programs<ArrowRight className="h-4 w-4" /></Btn></div>
    </div>
  );
}

function Schools() {
  const { config, href } = useSite();
  return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{config.schools.filter((s) => s.status === "Published").map((s, k) => { const I = ICONS[s.icon] ?? GraduationCap; const n = config.programs.filter((p) => p.school === s.name && p.status === "Published").length; return (
    <Link key={s.id} href={href(`/site/courses?school=${encodeURIComponent(s.name)}`)} className="group block"><Card flush i={k} className="h-full">
      <div className="aspect-[16/9] overflow-hidden"><SiteImage src={s.imageUrl} art="classroom" alt={s.name} className="rounded-none transition-transform duration-500 group-hover:scale-105" /></div>
      <div className="px-6 pb-6"><span style={{ background: "var(--s-primary)" }} className="relative -mt-7 grid h-12 w-12 place-items-center rounded-[var(--s-radius)] text-white shadow-lg ring-4 ring-white"><I className="h-5 w-5" /></span><H as="h3" className="mt-3 text-[18px] font-bold">{s.name}</H><p className="mt-1.5 text-[14px] leading-relaxed text-black/65">{s.description}</p><div className="mt-4 flex items-center justify-between text-[12.5px]"><span className="text-black/50">Head: {s.head}</span><span style={{ color: "var(--s-primary)" }} className="inline-flex items-center gap-1 font-semibold group-hover:underline">{n} program{n === 1 ? "" : "s"}<ArrowRight className="h-3.5 w-3.5" /></span></div></div></Card></Link>
  ); })}</div>;
}

function PlacementsBlock({ full }: { full?: boolean }) {
  const { config, href } = useSite();
  const p = config.placement;
  const nums = [["Highest package", p.highest], ["Average package", p.average], ["Recruiters", p.recruiters], ["Offers made", p.offers]];
  return (
    <div>
      <div className="grid gap-4 md:grid-cols-[1fr_1.4fr]">
        <div style={{ background: "var(--s-primary)" }} className="relative flex flex-col justify-center overflow-hidden rounded-[var(--s-radius)] p-7 text-white"><span aria-hidden className="absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-20" style={{ background: "var(--s-accent)" }} /><TrendingUp className="relative h-7 w-7" style={{ color: "var(--s-accent)" }} /><H as="h3" className="relative mt-3 text-[26px] font-extrabold leading-tight">{p.headline}</H>{!full && <Btn href={href("/site/placements")} variant="accent" className="relative mt-5 w-fit">Placement report<ArrowRight className="h-4 w-4" /></Btn>}</div>
        <div className="grid grid-cols-2 gap-4">{nums.map(([k, v], i) => <Card key={k} i={i} className="flex flex-col justify-center text-center"><div style={{ fontFamily: "var(--s-heading)", color: "var(--s-primary)" }} className="text-[30px] font-extrabold leading-none">{v}</div><div className="mt-2 text-[12.5px] text-black/60">{k}</div></Card>)}</div>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{config.topPlacements.map((t, i) => <Card key={t.id} i={i}><div className="flex items-center gap-3"><Avatar name={t.student} src={t.imageUrl} size={52} /><div className="min-w-0"><div className="truncate text-[14.5px] font-semibold">{t.student}</div><div className="truncate text-[12px] text-black/55">{t.program}</div></div></div><div style={{ color: "var(--s-accent)", fontFamily: "var(--s-heading)" }} className="mt-4 text-[26px] font-extrabold leading-none">₹{t.packageLpa} LPA</div><div className="mt-2 border-t border-black/10 pt-2 text-[12.5px]">Placed at <strong>{t.company}</strong></div></Card>)}</div>
    </div>
  );
}

function Recruiters() {
  const { config } = useSite();
  const list = [...config.recruiters, ...config.recruiters];
  return (
    <div className="overflow-hidden border-y border-black/10 bg-white py-5" aria-label="Recruiters"><div className="s-marquee gap-10 pr-10">{list.map((r, i) => <div key={`${r.id}-${i}`} className="flex w-[190px] shrink-0 items-center justify-center rounded-[var(--s-radius)] border border-black/10 px-4 py-3 text-center"><div><div style={{ fontFamily: "var(--s-heading)", color: "var(--s-primary)" }} className="text-[14.5px] font-extrabold">{r.name}</div><div className="text-[11px] uppercase tracking-wider text-black/40">{r.sector}</div></div></div>)}</div></div>
  );
}

function Why() {
  const { config } = useSite();
  return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{config.why.map((w, i) => { const I = ICONS[w.icon] ?? Star; return <Card key={w.id} i={i}><span style={{ background: "var(--s-primary)" }} className="grid h-12 w-12 place-items-center rounded-[var(--s-radius)] text-white"><I className="h-5 w-5" /></span><H as="h3" className="mt-4 text-[17px] font-bold">{w.title}</H><p className="mt-1.5 text-[14px] leading-relaxed text-black/65">{w.description}</p></Card>; })}</div>;
}

function Scholarships() {
  const { config, href } = useSite();
  return <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">{config.scholarships.filter((s) => s.status === "Published").map((s, i) => <Card key={s.id} i={i}><Award className="h-6 w-6" style={{ color: "var(--s-accent)" }} /><H as="h3" className="mt-3 text-[16.5px] font-bold">{s.name}</H><div style={{ color: "var(--s-primary)" }} className="mt-1 text-[15px] font-bold">{s.benefit}</div><p className="mt-2 text-[13.5px] leading-relaxed text-black/65">{s.criteria}</p><Link href={href("/site/inquiry")} style={{ color: "var(--s-primary)" }} className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold hover:underline">Check eligibility<ArrowRight className="h-3.5 w-3.5" /></Link></Card>)}</div>;
}

function FacultyGrid({ limit, filter }: { limit?: number; filter?: string }) {
  const { config } = useSite();
  let list = config.faculty.filter((f) => f.status === "Published");
  if (filter && filter !== "All") list = list.filter((f) => f.department === filter);
  if (limit) list = list.filter((f) => f.featured === "Yes").slice(0, limit);
  return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{list.map((f, i) => (
    <Card key={f.id} flush i={i}><div className="aspect-[4/5] overflow-hidden">{f.imageUrl ? <SiteImage src={f.imageUrl} art="classroom" alt={f.name} pos="50% 15%" className="rounded-none" /> : <div style={{ background: "var(--s-tint)", color: "var(--s-primary)", fontFamily: "var(--s-heading)" }} className="grid h-full place-items-center text-[56px] font-bold">{initials(f.name)}</div>}</div>
      <div className="p-5"><H as="h3" className="text-[16.5px] font-bold">{f.name}</H><div style={{ color: "var(--s-accent)" }} className="text-[12.5px] font-semibold">{f.designation}</div><div className="mt-1 text-[12.5px] text-black/55">{f.qualification} · {f.experience}</div><p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-black/65">{f.bio}</p></div></Card>
  ))}</div>;
}

function EventsList({ limit }: { limit?: number }) {
  const { config } = useSite();
  const list = config.events.filter((e) => e.status === "Published").sort((a, b) => a.date.localeCompare(b.date)).slice(0, limit ?? 99);
  return <div className="grid gap-4 md:grid-cols-2">{list.map((e, i) => { const d = new Date(`${e.date}T12:00:00`); return (
    <Card key={e.id} i={i} className="flex gap-4 p-5"><div style={{ background: "var(--s-primary)" }} className="h-fit w-16 shrink-0 rounded-[var(--s-radius)] py-2 text-center text-white"><div className="text-[11px] font-semibold uppercase tracking-wider opacity-80">{monthShort(e.date)}</div><div style={{ fontFamily: "var(--s-heading)" }} className="text-[26px] font-bold leading-none">{d.getDate()}</div></div>
      <div className="min-w-0"><H as="h3" className="text-[16.5px] font-bold leading-snug">{e.title}</H><div className="mt-1 flex flex-wrap gap-x-3 text-[12.5px] text-black/55"><span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{e.time}</span>{e.venue && e.venue !== "-" && <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{e.venue}</span>}</div><p className="mt-2 text-[13.5px] leading-relaxed text-black/65">{e.description}</p></div></Card>
  ); })}{list.length === 0 && <p className="text-black/55">No upcoming events.</p>}</div>;
}

function Testimonials() {
  const { config } = useSite();
  const list = config.testimonials.filter((t) => t.status === "Published");
  return <div className="grid gap-5 md:grid-cols-3">{list.slice(0, 3).map((t, i) => <Card key={t.id} i={i} className="flex flex-col"><Quote style={{ color: "var(--s-accent)" }} className="h-7 w-7" /><p className="mt-3 flex-1 text-[15px] leading-relaxed">{t.quote}</p><div className="mt-5 flex items-center gap-3 border-t border-black/10 pt-4"><Avatar name={t.name} src={t.imageUrl} size={46} /><div className="min-w-0 flex-1"><div className="text-[14px] font-semibold">{t.name}</div><div className="truncate text-[12.5px] text-black/55">{t.role}</div></div><Stars n={t.rating} /></div></Card>)}</div>;
}

function GalleryGrid({ limit }: { limit?: number }) {
  const { config } = useSite();
  const cats = ["All", ...new Set(config.gallery.filter((g) => g.status === "Published").map((g) => g.category))];
  const [cat, setCat] = React.useState("All");
  const [open, setOpen] = React.useState<number | null>(null);
  const list = config.gallery.filter((g) => g.status === "Published" && (cat === "All" || g.category === cat)).slice(0, limit ?? 99);
  const cur = open !== null ? list[open] : undefined;
  const go = React.useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + list.length) % list.length)), [list.length]);
  React.useEffect(() => {
    if (open === null) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [open, go]);
  return (
    <div>
      {!limit && <div className="mb-6 flex flex-wrap gap-2" role="tablist">{cats.map((c) => <button key={c} type="button" role="tab" aria-selected={cat === c} onClick={() => setCat(c)} style={cat === c ? { background: "var(--s-primary)", color: "#fff" } : undefined} className={cn("h-9 rounded-full border border-black/15 px-4 text-[13px] font-medium", cat !== c && "bg-white hover:bg-black/5")}>{c}</button>)}</div>}
      <div className="grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[190px] md:grid-cols-3 lg:grid-cols-4">{list.map((g, k) => <button key={g.id} type="button" onClick={() => setOpen(k)} aria-label={`Open ${g.title}`} className={cn("group relative overflow-hidden rounded-[var(--s-radius)] focus-visible:outline-none focus-visible:ring-2", k === 0 && "md:col-span-2 md:row-span-2", k === 5 && "lg:col-span-2")}><SiteImage src={g.imageUrl} art={g.art} alt={g.title} className="rounded-none transition-transform duration-500 group-hover:scale-105" /><span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 pt-8 text-left text-[12.5px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"><span className="mr-2 rounded bg-white/20 px-1.5 py-0.5 text-[10.5px] uppercase tracking-wider">{g.category}</span>{g.title}</span></button>)}</div>
      {cur && (
        <div role="dialog" aria-modal="true" aria-label={cur.title} onClick={() => setOpen(null)} className="fixed inset-0 z-50 grid place-items-center bg-black/85 p-4">
          <div onClick={(e) => e.stopPropagation()} className="relative w-full max-w-4xl">
            <div className="aspect-[16/10] overflow-hidden rounded-[var(--s-radius)] bg-black"><SiteImage src={cur.imageUrl} art={cur.art} alt={cur.title} eager className="rounded-none !object-contain" /></div>
            <div className="mt-3 flex items-center justify-between text-white"><span className="text-[14px] font-medium">{cur.title} · {cur.category} <span className="ml-2 text-white/50">{(open ?? 0) + 1} / {list.length}</span></span><button type="button" onClick={() => setOpen(null)} className="inline-flex items-center gap-1 rounded-md bg-white/15 px-3 py-1.5 text-[13px] hover:bg-white/25"><X className="h-3.5 w-3.5" />Close</button></div>
            {list.length > 1 && <><button type="button" aria-label="Previous photo" onClick={() => go(-1)} className="absolute left-2 top-[40%] grid h-10 w-10 place-items-center rounded-full bg-white/90 text-black shadow-lg hover:bg-white sm:-left-5"><ChevronLeft className="h-5 w-5" /></button><button type="button" aria-label="Next photo" onClick={() => go(1)} className="absolute right-2 top-[40%] grid h-10 w-10 place-items-center rounded-full bg-white/90 text-black shadow-lg hover:bg-white sm:-right-5"><ChevronRight className="h-5 w-5" /></button></>}
          </div>
        </div>
      )}
    </div>
  );
}

function NewsList({ limit }: { limit?: number }) {
  const { config } = useSite();
  const [open, setOpen] = React.useState<string | null>(null);
  const list = config.news.filter((n) => n.status === "Published").sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit ?? 99);
  return <div className="grid gap-5 md:grid-cols-2">{list.map((n, i) => (
    <Card key={n.id} flush i={i} className="flex flex-col sm:flex-row">
      <div className="aspect-[16/9] shrink-0 overflow-hidden sm:aspect-auto sm:w-[38%]"><SiteImage src={n.imageUrl} art="campus" alt={n.title} className="rounded-none" /></div>
      <div className="flex-1 p-5"><div className="flex flex-wrap items-center gap-2 text-[12px]"><span style={{ background: "var(--s-tint)", color: "var(--s-primary)" }} className="rounded-full px-2.5 py-0.5 font-semibold">{n.category}</span><span className="text-black/50">{formatDate(n.date)}</span></div>
        <H as="h3" className="mt-2.5 text-[17px] font-bold leading-snug">{n.title}</H><p className="mt-2 text-[13.5px] leading-relaxed text-black/65">{open === n.id ? n.body : n.excerpt}</p>
        <button type="button" onClick={() => setOpen(open === n.id ? null : n.id)} aria-expanded={open === n.id} style={{ color: "var(--s-primary)" }} className="mt-3 text-[13.5px] font-semibold hover:underline">{open === n.id ? "Show less" : "Read more"}</button></div></Card>
  ))}</div>;
}

function TourBanner() {
  const { config, href, frozen } = useSite();
  const t = config.tour;
  return (
    <section style={{ background: "var(--s-primary)" }} className="relative overflow-hidden text-white">
      <div aria-hidden className="absolute inset-0"><SiteImage src={t.imageUrl} art="campus" alt="" className="rounded-none" /></div>
      <div aria-hidden className="absolute inset-0" style={{ background: overlay(92, 58, "90deg") }} />
      <div className="relative mx-auto grid max-w-[1240px] items-center gap-10 px-5 py-20 md:grid-cols-[1.3fr_1fr] md:py-28">
        <div><div style={{ color: "var(--s-accent)" }} className="text-[12px] font-bold uppercase tracking-[0.18em]">Campus tour</div><H className="mt-3 text-[32px] font-bold leading-tight sm:text-[44px]">{t.title}</H><p className="mt-4 max-w-xl text-[16.5px] leading-relaxed text-white/85">{t.text}</p>
          <div className="mt-7 flex flex-wrap gap-3"><Btn href={href(t.ctaHref)} variant="accent">{t.ctaLabel}<ArrowRight className="h-4 w-4" /></Btn><Btn href={href("/site/infrastructure")} variant="ghostLight">Explore facilities</Btn></div></div>
        <div className="flex justify-center md:justify-end"><button type="button" onClick={() => !frozen && toast.info("Demo: the campus-tour video is not included in this proof of concept")} aria-label="Play campus tour video" className="group flex flex-col items-center gap-3"><span className="relative grid h-24 w-24 place-items-center rounded-full bg-white shadow-2xl transition-transform group-hover:scale-105"><span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-white/40 [animation-duration:2.4s]" /><Play className="relative h-9 w-9 translate-x-0.5" style={{ color: "var(--s-primary)", fill: "var(--s-primary)" }} /></span><span className="text-[13.5px] font-semibold">Watch the 2-minute tour</span></button></div>
      </div>
    </section>
  );
}

function FaqList() {
  const { config, href } = useSite();
  const list = config.faqs.filter((f) => f.status === "Published");
  const cats = ["All", ...new Set(list.map((f) => f.category))];
  const [cat, setCat] = React.useState("All");
  const [open, setOpen] = React.useState<string | null>(list[0]?.id ?? null);
  const shown = list.filter((f) => cat === "All" || f.category === cat);
  return (
    <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
      <div className="space-y-4 lg:sticky lg:top-28 lg:self-start">
        <div className="flex flex-wrap gap-2" role="tablist">{cats.map((c) => <button key={c} type="button" role="tab" aria-selected={cat === c} onClick={() => setCat(c)} style={cat === c ? { background: "var(--s-primary)", color: "#fff" } : undefined} className={cn("h-9 rounded-full border border-black/15 px-4 text-[13px] font-medium", cat !== c && "bg-white hover:bg-black/5")}>{c}</button>)}</div>
        <Card className="text-center"><span style={{ background: "var(--s-tint)", color: "var(--s-primary)" }} className="mx-auto grid h-12 w-12 place-items-center rounded-full"><Phone className="h-5 w-5" /></span><H as="h3" className="mt-3 text-[17px] font-bold">Still have questions?</H><p className="mt-1 text-[13.5px] text-black/60">Our counsellors are happy to help. Call {config.contact.admissionsPhone}.</p><Btn href={href("/site/contact")} className="mt-4 h-10 w-full text-[13px]">Contact admissions</Btn></Card>
      </div>
      <div className="space-y-3">{shown.map((f) => { const o = open === f.id; return (
        <div key={f.id} className={cn("overflow-hidden rounded-[var(--s-radius)] border bg-white transition-shadow", o ? "border-black/20 shadow-md" : "border-black/10")}>
          <h3><button type="button" aria-expanded={o} aria-controls={`faq-${f.id}`} onClick={() => setOpen(o ? null : f.id)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"><span style={{ fontFamily: "var(--s-heading)" }} className="text-[16px] font-semibold leading-snug">{f.question}</span><span style={o ? { background: "var(--s-primary)", color: "#fff" } : { background: "var(--s-tint)", color: "var(--s-primary)" }} className="grid h-8 w-8 shrink-0 place-items-center rounded-full">{o ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}</span></button></h3>
          {o && <div id={`faq-${f.id}`} role="region" className="border-t border-black/5 px-5 pb-5 pt-3 text-[14.5px] leading-relaxed text-black/70">{f.answer}</div>}
        </div>
      ); })}{shown.length === 0 && <p className="text-black/55">No questions in this category.</p>}</div>
    </div>
  );
}

function CtaBand({ s }: { s: HomeSection }) {
  const { href, L, config } = useSite();
  const solid = L.header === "centered" || L.header === "classic" ? "var(--s-primary)" : "var(--s-accent)";
  const photo = config.hero.find((h) => h.imageUrl)?.imageUrl;
  return (
    <section style={{ background: solid, color: "#fff" }} className="relative overflow-hidden py-16">
      {photo && <div aria-hidden className="absolute inset-0 opacity-[0.16] mix-blend-luminosity"><SiteImage src={photo} art="campus" alt="" className="rounded-none" /></div>}
      <div className="relative mx-auto flex max-w-[1240px] flex-col items-start justify-between gap-6 px-5 md:flex-row md:items-center"><div className="max-w-2xl"><H className="text-[28px] font-bold leading-tight sm:text-[36px]">{s.title}</H><p className="mt-2 text-[16px] opacity-90">{s.subtitle}</p></div><div className="flex flex-wrap gap-3"><Btn href={href("/site/inquiry")} variant="light">Apply now<ArrowRight className="h-4 w-4" /></Btn><Btn href={href("/site/contact")} variant="ghostLight">Talk to a counsellor</Btn></div></div>
    </section>
  );
}

function ContactStrip() {
  const { config } = useSite();
  return <div className="grid gap-4 md:grid-cols-3">{[[MapPin, "Visit us", config.contact.address], [Phone, "Call admissions", `${config.contact.admissionsPhone} · ${config.contact.tollFree}`], [Calendar, "Office hours", config.contact.hours]].map(([I, t, v], i) => { const Icon = I as typeof MapPin; return <Card key={t as string} i={i} className="flex gap-3"><span style={{ color: "var(--s-accent)" }}><Icon className="h-5 w-5" /></span><div><div className="text-[13px] font-semibold">{t as string}</div><div className="text-[13.5px] text-black/65">{v as string}</div></div></Card>; })}</div>;
}

/* ------------------------------ page bodies ------------------------------ */
export function HomePage() {
  const { config, href } = useSite();
  const secs = config.sections.filter((s) => s.visible);
  let tintToggle = false;
  const wrap = (key: string, el: React.ReactNode, eyebrow: string, s: HomeSection, tintDefault?: boolean) => { tintToggle = !tintToggle; return <Section key={key} tinted={tintDefault ?? !tintToggle}><Heading eyebrow={eyebrow} title={s.title} sub={s.subtitle} />{el}</Section>; };
  return (
    <>
      {secs.map((s) => {
        switch (s.type) {
          case "hero": return <Hero key={s.id} />;
          case "rankings": return <Rankings key={s.id} />;
          case "stats": return <Stats key={s.id} />;
          case "about": return <About key={s.id} />;
          case "programs": return <Section key={s.id} tinted><Heading eyebrow="Academics" title={s.title} sub={s.subtitle} /><ProgramTabs /></Section>;
          case "schools": return <Section key={s.id}><Heading eyebrow="Schools" title={s.title} sub={s.subtitle} /><Schools /></Section>;
          case "placements": return <Section key={s.id} tinted><Heading eyebrow="Careers" title={s.title} sub={s.subtitle} /><PlacementsBlock /></Section>;
          case "recruiters": return <section key={s.id} className="py-10"><div className="mx-auto mb-5 max-w-[1240px] px-5"><H as="h3" className="text-[20px] font-bold">{s.title}</H></div><Recruiters /></section>;
          case "why": return <Section key={s.id} tinted><Heading eyebrow="Why us" title={s.title} sub={s.subtitle} /><Why /></Section>;
          case "faculty": return <Section key={s.id}><Heading eyebrow="Our people" title={s.title} sub={s.subtitle} /><FacultyGrid limit={4} /><div className="mt-9 text-center"><Btn href={href("/site/faculty")} variant="outline">Meet all faculty<ArrowRight className="h-4 w-4" /></Btn></div></Section>;
          case "events": return wrap(s.id, <><EventsList limit={4} /><div className="mt-9 text-center"><Btn href={href("/site/events")} variant="outline">Full calendar<ArrowRight className="h-4 w-4" /></Btn></div></>, "What's on", s, true);
          case "testimonials": return <Section key={s.id}><Heading eyebrow="Voices" title={s.title} sub={s.subtitle} /><Testimonials /></Section>;
          case "gallery": return <Section key={s.id} tinted><Heading eyebrow="Campus life" title={s.title} sub={s.subtitle} /><GalleryGrid limit={8} /><div className="mt-9 text-center"><Btn href={href("/site/gallery")} variant="outline">Open gallery<ArrowRight className="h-4 w-4" /></Btn></div></Section>;
          case "tour": return <TourBanner key={s.id} />;
          case "faq": return <Section key={s.id} tinted><Heading eyebrow="FAQ" title={s.title} sub={s.subtitle} /><FaqList /></Section>;
          case "scholarships": return <Section key={s.id}><Heading eyebrow="Financial aid" title={s.title} sub={s.subtitle} /><Scholarships /></Section>;
          case "news": return wrap(s.id, <NewsList limit={4} />, "Latest", s, false);
          case "cta": return <CtaBand key={s.id} s={s} />;
          case "contact": return <Section key={s.id}><Heading eyebrow="Contact" title={s.title} sub={s.subtitle} /><ContactStrip /></Section>;
          default: return null;
        }
      })}
    </>
  );
}

export function AboutPage() {
  const { config } = useSite();
  const a = config.about;
  return (<><PageHero title="About Us" sub={config.branding.tagline} /><About full />
    <Section tinted><div className="grid gap-5 md:grid-cols-2"><Card><H as="h3" className="text-[22px] font-bold">Our mission</H><p className="mt-2 text-[15px] leading-relaxed text-black/70">{a.mission}</p></Card><Card><H as="h3" className="text-[22px] font-bold">Our vision</H><p className="mt-2 text-[15px] leading-relaxed text-black/70">{a.vision}</p></Card></div></Section>
    <Section><div className="mx-auto max-w-3xl text-center"><Quote style={{ color: "var(--s-accent)" }} className="mx-auto h-10 w-10" /><p style={{ fontFamily: "var(--s-heading)" }} className="mt-4 text-[22px] leading-relaxed sm:text-[26px]">{a.principalMessage}</p><div className="mt-5 text-[15px] font-semibold">{a.principalName}</div><div className="text-[13px] text-black/55">Vice Chancellor</div></div></Section><Stats /></>);
}

export function AcademicsPage() {
  const { href } = useSite();
  return (<><PageHero title="Academics" sub="Six schools, outcome-based curricula and a research culture that starts in the first year." />
    <Section><Heading eyebrow="Schools" title="Learn in a school that fits your ambition" center={false} /><Schools /></Section>
    <Section tinted><Heading eyebrow="How we teach" title="Learning that goes beyond marks" center={false} /><Why /><div className="mt-10"><Btn href={href("/site/courses")}>Explore all programs<ArrowRight className="h-4 w-4" /></Btn></div></Section></>);
}

export function CoursesPage() {
  const { config } = useSite();
  const sp = useSearchParams();
  const [q, setQ] = React.useState(sp.get("q") ?? "");
  const [level, setLevel] = React.useState("All");
  const [school, setSchool] = React.useState(sp.get("school") ?? "All");
  const all = config.programs.filter((p) => p.status === "Published");
  const schools = ["All", ...new Set(all.map((p) => p.school))];
  const list = all.filter((p) => (level === "All" || p.level === level) && (school === "All" || p.school === school) && (!q.trim() || `${p.name} ${p.school} ${p.description}`.toLowerCase().includes(q.toLowerCase())));
  return (<><PageHero title="Courses & Programs" sub={`${all.length} programmes across ${schools.length - 1} schools. Filter by level or school.`} />
    <Section>
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1 sm:max-w-sm"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" /><input aria-label="Search programs" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search programs (e.g. MBA, B.Tech)" className={cn(field, "mt-0 pl-9")} /></div>
        <label className="sr-only" htmlFor="cs-school">School</label><select id="cs-school" value={school} onChange={(e) => setSchool(e.target.value)} className={cn(field, "mt-0 w-auto max-w-[260px]")}>{schools.map((s) => <option key={s} value={s}>{s === "All" ? "All schools" : s}</option>)}</select>
      </div>
      <div className="mb-8 flex flex-wrap gap-2" role="tablist">{["All", ...LEVELS].map((l) => <button key={l} type="button" role="tab" aria-selected={level === l} onClick={() => setLevel(l)} style={level === l ? { background: "var(--s-primary)", color: "#fff" } : undefined} className={cn("h-9 rounded-full border border-black/15 px-4 text-[13px] font-medium", level !== l && "hover:bg-black/5")}>{l === "All" ? "All levels" : l}</button>)}</div>
      <p className="mb-4 text-[13px] text-black/55" aria-live="polite">{list.length} program{list.length === 1 ? "" : "s"} found</p>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <ProgramCard key={p.id} p={p} />)}</div>{list.length === 0 && <p className="py-10 text-center text-black/55">No programs match. Try clearing the filters.</p>}</Section></>);
}

export function AdmissionsPage() {
  const { config, href } = useSite();
  const steps = [["Register", "Create your application with the quick enquiry form."], ["Apply & upload", "Complete the application and upload your documents."], ["Entrance & counselling", "Appear for MVU-CET (or submit JEE / CUET / CAT score) and attend counselling."], ["Offer & enrol", "Receive your offer, pay the admission fee and confirm your seat."]];
  const dates = config.events.filter((e) => e.category === "Admissions" && e.status === "Published");
  return (<><PageHero title="Admissions 2027" sub="Applications are open. Our counsellors reply to every enquiry within one working day." />
    <Section><Heading eyebrow="Process" title="Four simple steps" /><div className="grid gap-5 md:grid-cols-4">{steps.map(([t, d], i) => <Card key={t}><div style={{ fontFamily: "var(--s-heading)", color: "var(--s-accent)" }} className="text-[38px] font-extrabold leading-none">{i + 1}</div><H as="h3" className="mt-3 text-[18px] font-bold">{t}</H><p className="mt-1.5 text-[14px] leading-relaxed text-black/65">{d}</p></Card>)}</div></Section>
    <Section tinted><div className="grid gap-8 md:grid-cols-2"><div><Heading eyebrow="Important dates" title="Mark your calendar" center={false} />{dates.length === 0 ? <p className="text-black/55">Dates will be announced soon.</p> : <ul className="space-y-2">{dates.map((e) => <li key={e.id} className="flex items-center justify-between gap-3 rounded-[var(--s-radius)] bg-white px-4 py-3 text-[14px]"><span className="font-semibold">{e.title}</span><span className="shrink-0 text-black/55">{formatDate(e.date)}</span></li>)}</ul>}</div>
      <div><Heading eyebrow="Documents" title="What to keep ready" center={false} /><ul className="space-y-2.5 text-[14.5px]">{["10th and 12th marksheets (or latest result)", "Entrance / JEE / CUET / CAT scorecard", "Aadhaar and passport-size photographs (4)", "Category or income certificate, if applicable", "Migration / transfer certificate"].map((d) => <li key={d} className="flex items-start gap-2.5"><span style={{ background: "var(--s-accent)" }} className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-white"><Check className="h-3 w-3" /></span>{d}</li>)}</ul></div></div></Section>
    <Section><Heading eyebrow="Financial aid" title="Scholarships" center={false} /><Scholarships /><div className="mt-10 flex flex-wrap gap-3"><Btn href={href("/site/inquiry")}>Start your application<ArrowRight className="h-4 w-4" /></Btn><Btn href={href("/site/contact")} variant="outline">Book a campus visit</Btn></div></Section>
    <Section tinted><Heading eyebrow="FAQ" title="Questions applicants ask" /><FaqList /></Section></>);
}

export function PlacementsPage() {
  const { config } = useSite();
  return (<><PageHero title="Placements" sub={`${config.placement.headline}. Highest package ${config.placement.highest}, average ${config.placement.average}.`} />
    <Section><PlacementsBlock full /></Section>
    <section className="py-6"><div className="mx-auto mb-5 max-w-[1240px] px-5"><H as="h3" className="text-[22px] font-bold">Recruiters who hire from MVU</H></div><Recruiters /></section>
    <Section tinted><Heading eyebrow="Voices" title="From our placed students" center={false} /><Testimonials /><div className="mt-9"><Btn onClick={() => toast.info("Demo: the report PDF is not included in this proof of concept")}>Download placement report (PDF)</Btn></div></Section></>);
}

export function FacultyPage() {
  const { config } = useSite();
  const depts = ["All", ...new Set(config.faculty.filter((f) => f.status === "Published").map((f) => f.department))];
  const [d, setD] = React.useState("All");
  return (<><PageHero title="Our Faculty" sub="Teachers, researchers and industry mentors." /><Section><div className="mb-8 flex flex-wrap gap-2" role="tablist">{depts.map((x) => <button key={x} type="button" role="tab" aria-selected={d === x} onClick={() => setD(x)} style={d === x ? { background: "var(--s-primary)", color: "#fff" } : undefined} className={cn("h-9 rounded-full border border-black/15 px-4 text-[13px] font-medium", d !== x && "hover:bg-black/5")}>{x}</button>)}</div><FacultyGrid filter={d} /></Section></>);
}

export function InfrastructurePage() {
  const { config, href } = useSite();
  const shots = config.gallery.filter((g) => g.status === "Published" && g.imageUrl).slice(0, 6);
  return (<><PageHero title="Campus & Infrastructure" sub="A 120-acre campus designed for learning, research, sport and well-being." />
    <Section><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{config.facilities.filter((f) => f.status === "Published").map((f, i) => { const I = ICONS[f.icon] ?? Star; return (
      <Card key={f.id} flush i={i}><div className="relative aspect-[4/3] overflow-hidden">{f.imageUrl ? <SiteImage src={f.imageUrl} art="campus" alt={f.name} className="rounded-none transition-transform duration-500 hover:scale-105" /> : <div style={{ background: "linear-gradient(135deg, var(--s-primary), color-mix(in srgb, var(--s-primary) 55%, var(--s-accent)))" }} className="grid h-full place-items-center text-white"><I className="h-14 w-14 opacity-90" /></div>}<span style={{ background: "var(--s-primary)" }} className="absolute bottom-3 left-3 grid h-10 w-10 place-items-center rounded-[var(--s-radius)] text-white shadow-lg"><I className="h-5 w-5" /></span></div>
        <div className="p-5"><H as="h3" className="text-[17px] font-bold">{f.name}</H><p className="mt-1.5 text-[14px] leading-relaxed text-black/65">{f.description}</p></div></Card>); })}</div></Section>
    <Section tinted><Heading eyebrow="Campus in pictures" title="A day in the life at MVU" center={false} /><div className="grid auto-rows-[160px] grid-cols-2 gap-3 sm:auto-rows-[200px] md:grid-cols-3">{shots.map((g, k) => <div key={g.id} className={cn("overflow-hidden rounded-[var(--s-radius)]", k === 0 && "md:col-span-2 md:row-span-2")}><SiteImage src={g.imageUrl} art={g.art} alt={g.title} className="rounded-none" /></div>)}</div><div className="mt-9"><Btn href={href("/site/gallery")} variant="outline">Open full gallery<ArrowRight className="h-4 w-4" /></Btn></div></Section></>);
}
export const GalleryPage = () => (<><PageHero title="Gallery" sub="Glimpses of everyday learning and celebration." /><Section><GalleryGrid /></Section></>);
export const EventsPage = () => (<><PageHero title="Events" sub="What's happening on campus." /><Section><EventsList /></Section></>);
export const NewsPage = () => (<><PageHero title="News & Announcements" sub="Updates from the university office." /><Section><NewsList /></Section></>);

export function ContactPage() {
  const { config } = useSite();
  const c = config.contact;
  const [f, setF] = React.useState({ name: "", email: "", message: "" });
  const [e, setE] = React.useState<Record<string, string>>({});
  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const er: Record<string, string> = {};
    if (!f.name.trim()) er.name = "Please enter your name"; if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) er.email = "Enter a valid email"; if (f.message.trim().length < 10) er.message = "Tell us a little more (10+ characters)";
    setE(er); if (Object.keys(er).length) return;
    toast.success("Message sent (demo)", { description: "Nothing is actually emailed in this POC." }); setF({ name: "", email: "", message: "" });
  };
  return (<><PageHero title="Contact Us" sub={c.mapNote} /><Section><div className="grid gap-10 md:grid-cols-[1fr_1.1fr]">
    <div className="space-y-5"><Card className="space-y-4">{[[MapPin, "Address", c.address], [Phone, "Phone", `${c.phone} · Admissions ${c.admissionsPhone} · Toll free ${c.tollFree}`], [Calendar, "Office hours", c.hours]].map(([I, t, v]) => { const Icon = I as typeof MapPin; return <div key={t as string} className="flex gap-3"><span style={{ color: "var(--s-accent)" }}><Icon className="h-5 w-5" /></span><div><div className="text-[13px] font-semibold">{t as string}</div><div className="text-[14px] text-black/65">{v as string}</div></div></div>; })}<div className="text-[14px]"><span className="font-semibold">Email: </span>{c.email}</div></Card><div className="aspect-[16/9] overflow-hidden rounded-[var(--s-radius)]"><SiteImage src={config.tour.imageUrl} art="campus" alt="Aerial view of the campus" /></div></div>
    <form onSubmit={submit} noValidate className="space-y-4"><H className="text-[24px] font-bold">Send us a message</H>
      {([["name", "Your name", "text"], ["email", "Email", "email"]] as const).map(([k, l, t]) => <div key={k}><label htmlFor={`c-${k}`} className="text-[13px] font-medium">{l}</label><input id={`c-${k}`} type={t} value={f[k]} onChange={(x) => setF({ ...f, [k]: x.target.value })} aria-invalid={!!e[k]} className={field} /><Err m={e[k]} /></div>)}
      <div><label htmlFor="c-msg" className="text-[13px] font-medium">Message</label><textarea id="c-msg" rows={5} value={f.message} onChange={(x) => setF({ ...f, message: x.target.value })} aria-invalid={!!e.message} className={field} /><Err m={e.message} /></div><Btn type="submit">Send message</Btn></form></div></Section></>);
}

export function InquiryPage() {
  const { href } = useSite();
  const sp = useSearchParams();
  const { f, e, set, submit, done, reset, programs } = useEnquiry();
  React.useEffect(() => { const p = sp.get("program"); if (p) set("classApplying", p); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (done) return (<><PageHero title="Admission Enquiry" /><Section><Card className="mx-auto max-w-xl text-center"><span style={{ background: "var(--s-accent)" }} className="mx-auto grid h-14 w-14 place-items-center rounded-full text-white"><Check className="h-7 w-7" /></span><H as="h3" className="mt-4 text-[24px] font-bold">Thank you!</H><p className="mt-2 text-[15px] text-black/65">Your enquiry <strong>{done}</strong> has been received. Our admissions team will contact you within one working day.</p><p className="mt-2 text-[12.5px] text-black/45">Demo note: this was saved to Admissions → Enquiries in the admin panel.</p><div className="mt-6 flex justify-center gap-3"><Btn href={href("/site")}>Back to home</Btn><Btn variant="outline" onClick={reset}>Another enquiry</Btn></div></Card></Section></>);
  const input = (k: "studentName" | "parentName" | "phone" | "email" | "city", l: string, t = "text", req = true) => <div><label htmlFor={`q-${k}`} className="text-[13px] font-medium">{l} {req && <span className="text-[#c0392b]">*</span>}</label><input id={`q-${k}`} type={t} value={f[k]} onChange={(x) => set(k, x.target.value)} aria-invalid={!!e[k]} className={field} /><Err m={e[k]} /></div>;
  return (<><PageHero title="Apply / Enquire" sub="Tell us about the programme you are interested in and we'll get in touch with fees, seat availability and the next steps." /><Section><form onSubmit={(ev) => { ev.preventDefault(); submit({ needParent: true }); }} noValidate className="mx-auto max-w-2xl space-y-5">
    <div className="grid gap-5 sm:grid-cols-2">{input("studentName", "Student's name")}{input("parentName", "Parent / guardian name")}{input("phone", "Mobile", "tel")}{input("email", "Email", "email")}{input("city", "City", "text", false)}</div>
    <div><label htmlFor="q-class" className="text-[13px] font-medium">Programme <span className="text-[#c0392b]">*</span></label><select id="q-class" value={f.classApplying} onChange={(x) => set("classApplying", x.target.value)} aria-invalid={!!e.classApplying} className={field}><option value="">Select…</option>{programs.map((p) => <option key={p}>{p}</option>)}</select><Err m={e.classApplying} /></div>
    <div><label htmlFor="q-msg" className="text-[13px] font-medium">Anything else? (optional)</label><textarea id="q-msg" rows={4} value={f.message} onChange={(x) => set("message", x.target.value)} className={field} /></div>
    <Btn type="submit" className="w-full sm:w-auto">Submit enquiry<ArrowRight className="h-4 w-4" /></Btn></form></Section></>);
}

/** A real sign-in for student / parent / teacher accounts (same demo accounts as the OryCMS login). */
export function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [id, setId] = React.useState("");
  const [pw, setPw] = React.useState("");
  const [err, setErr] = React.useState("");
  const portal = ACCOUNTS.filter((a) => ["student", "parent", "teacher"].includes(a.roleId));
  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const r = login(id, pw);
    if (!r.ok) return setErr(r.error);
    router.push(roleById(r.roleId).home);
  };
  return (<><PageHero title="Student / Parent Login" sub="Sign in to your portal with the login ID shared by the university." />
    <Section><div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-2">
      <form onSubmit={submit} noValidate className="space-y-4"><H className="text-[22px] font-bold">Portal sign in</H>
        <div><label htmlFor="pl-id" className="text-[13px] font-medium">Login ID</label><input id="pl-id" value={id} onChange={(e) => { setId(e.target.value); setErr(""); }} autoComplete="username" className={field} /></div>
        <div><label htmlFor="pl-pw" className="text-[13px] font-medium">Password</label><input id="pl-pw" type="password" value={pw} onChange={(e) => { setPw(e.target.value); setErr(""); }} autoComplete="current-password" aria-invalid={!!err} className={field} /><Err m={err} /></div>
        <Btn type="submit" className="w-full">Sign in</Btn><p className="text-[12.5px] text-black/50">Staff and administrators sign in at <Link href="/admin/login" style={{ color: "var(--s-primary)" }} className="font-semibold hover:underline">OryCMS admin</Link>.</p></form>
      <Card><div className="text-[13px] font-semibold">Demo portal accounts</div><ul className="mt-3 space-y-2">{portal.map((a) => <li key={a.roleId}><button type="button" onClick={() => { setId(a.loginId); setPw(a.password); setErr(""); }} className="flex w-full items-center justify-between rounded-[var(--s-radius)] border border-black/10 px-3 py-2.5 text-left text-[13px] hover:border-black/30"><span className="font-semibold capitalize">{a.roleId}</span><span className="font-mono text-[12px] text-black/60">{a.loginId} · {a.password}</span></button></li>)}</ul><p className="mt-3 text-[12px] text-black/50">Click an account to fill the form. Demo credentials only.</p></Card>
    </div></Section></>);
}
