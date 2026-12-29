"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, ExternalLink, Monitor, RefreshCw, RotateCcw, Smartphone, Tablet } from "lucide-react";
import { toast } from "sonner";
import { SITE_THEMES, paletteOf, type SiteConfig, type ThemeId } from "@/data/site";
import { applyThemeConfig, themedConfig, useSiteDraft } from "@/lib/site-store";
import { cn } from "@/lib/utils";
import { EmptyState, PageHeader, Panel, PanelHeader, Pill, Segmented, ToolButton } from "@/components/erp/primitives";
import { SelectField } from "@/components/erp/fields";
import { Input } from "@/components/ui/input";
import { SiteStateBadge } from "./publish";

export interface ThemeOverrides { palette?: string; primary?: string; accent?: string; hf?: string; bf?: string; radius?: string; name?: string }

export function previewQuery(themeId: ThemeId, o: ThemeOverrides, extra: Record<string, string> = {}) {
  const q = new URLSearchParams({ preview: "draft", theme: themeId, ...extra });
  if (o.palette) q.set("palette", o.palette);
  if (o.primary) q.set("primary", o.primary);
  if (o.accent) q.set("accent", o.accent);
  if (o.hf) q.set("hf", o.hf);
  if (o.bf) q.set("bf", o.bf);
  if (o.radius) q.set("radius", o.radius);
  if (o.name) q.set("name", o.name);
  return q.toString();
}

/** The real website rendered in an iframe and scaled down: a live thumbnail. */
function LiveThumb({ themeId, palette, height = 210 }: { themeId: ThemeId; palette?: string; height?: number }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [scale, setScale] = React.useState(0.3);
  React.useEffect(() => {
    const el = ref.current; if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / 1280));
    ro.observe(el); setScale(el.clientWidth / 1280);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="relative overflow-hidden bg-surface-muted" style={{ height }} aria-hidden>
      <iframe title={`${themeId} preview`} tabIndex={-1} loading="lazy" src={`/site?${previewQuery(themeId, { palette }, { frozen: "1" })}`} style={{ width: 1280, height: height / Math.max(scale, 0.05), transform: `scale(${scale})`, transformOrigin: "top left" }} className="pointer-events-none absolute left-0 top-0 border-0 bg-white" />
    </div>
  );
}

function Library() {
  const { draft } = useSiteDraft();
  const current = SITE_THEMES.find((t) => t.id === draft.themeId);
  const list = [...SITE_THEMES].sort((a, b) => Number(b.id === draft.themeId) - Number(a.id === draft.themeId));
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Online Presence" title="Website Themes" description={current ? `Your website currently uses ${current.name}. Open a theme to customise and apply it.` : "Pick a theme for your website."} extra={<SiteStateBadge />} actions={[{ label: "Preview draft", href: "/admin/frontstore/preview", icon: ExternalLink }]} />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((t) => {
          const isCur = t.id === draft.themeId;
          return (
            <div key={t.id} className={cn("group relative overflow-hidden rounded-xl border bg-surface transition-colors hover:border-border-strong", isCur ? "border-success/50" : "border-border")}>
              <Link href={`/admin/frontstore/themes/${t.id}`} className="absolute inset-0 z-10" aria-label={`Open ${t.name}`} />
              <div className="relative overflow-hidden border-b border-border"><LiveThumb themeId={t.id} palette={isCur ? draft.paletteId : undefined} /></div>
              <div className="space-y-2.5 p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0"><div className="truncate text-[13.5px] font-semibold">{t.name}</div><p className="mt-0.5 line-clamp-2 text-[12px] leading-relaxed text-muted-foreground">{t.description}</p></div>
                  {isCur && <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success/15 px-2 py-0.5 text-[10.5px] font-semibold text-success"><Check className="h-3 w-3" /> Your theme</span>}
                </div>
                <div className="flex items-center justify-between text-[11.5px] text-muted-foreground"><span>{t.category} · {t.headingFont}</span><span className="flex">{t.palettes.map((p) => <span key={p.id} className="-ml-1 h-4 w-4 rounded-full border-2 border-surface first:ml-0" style={{ background: p.primary }} />)}</span></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const DEVICES = { desktop: { w: 1280, icon: Monitor, label: "Desktop" }, tablet: { w: 820, icon: Tablet, label: "Tablet" }, mobile: { w: 390, icon: Smartphone, label: "Mobile" } } as const;
const FONTS = ["Plus Jakarta Sans", "Inter", "Fraunces", "Source Sans 3", "Playfair Display", "Lora", "Nunito"];

function Studio({ id }: { id: string }) {
  const theme = SITE_THEMES.find((t) => t.id === id);
  const { draft } = useSiteDraft();
  const router = useRouter();
  const isCur = draft.themeId === id;
  const start = React.useCallback((): ThemeOverrides & { palette: string } => (isCur
    ? { palette: draft.paletteId, primary: draft.branding.primary, accent: draft.branding.accent, hf: draft.branding.headingFont, bf: draft.branding.bodyFont, radius: draft.branding.radius, name: draft.branding.siteName }
    : { palette: theme!.palettes[0].id, primary: theme!.palettes[0].primary, accent: theme!.palettes[0].accent, hf: theme!.headingFont, bf: theme!.bodyFont, radius: theme!.radius, name: draft.branding.siteName }), [isCur, draft, theme]);
  const [o, setO] = React.useState(start);
  const [device, setDevice] = React.useState<keyof typeof DEVICES>("desktop");
  const [src, setSrc] = React.useState("");
  const wrap = React.useRef<HTMLDivElement>(null);
  const [avail, setAvail] = React.useState(900);
  React.useEffect(() => { setO(start()); /* reset when switching theme */ }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => { const t = setTimeout(() => setSrc(`/site?${previewQuery(id as ThemeId, o)}`), 350); return () => clearTimeout(t); }, [id, o]);
  React.useEffect(() => { const el = wrap.current; if (!el) return; const ro = new ResizeObserver(() => setAvail(el.clientWidth)); ro.observe(el); setAvail(el.clientWidth); return () => ro.disconnect(); }, []);
  if (!theme) return <EmptyState title="Theme not found" action={<ToolButton icon={ArrowLeft} onClick={() => router.push("/admin/frontstore/themes")}>All themes</ToolButton>} />;

  const set = (patch: Partial<ThemeOverrides>) => setO((p) => ({ ...p, ...patch }));
  const pickPalette = (pid: string) => { const p = paletteOf(theme.id, pid); set({ palette: p.id, primary: p.primary, accent: p.accent }); };
  const dirty = JSON.stringify(o) !== JSON.stringify(start());
  const hex = (v?: string) => /^#[0-9a-f]{6}$/i.test(v ?? "");
  const invalid = !hex(o.primary) || !hex(o.accent) || !(o.name ?? "").trim();
  const apply = () => {
    if (invalid) return toast.error("Fix the highlighted fields before applying");
    const cfg: SiteConfig = themedConfig(draft, theme.id, o.palette, { primary: o.primary!, accent: o.accent!, headingFont: o.hf!, bodyFont: o.bf!, radius: o.radius as SiteConfig["branding"]["radius"], siteName: o.name!.trim() });
    applyThemeConfig(cfg);
    toast.success(`${theme.name} applied to your draft`, { description: "Publish from Preview & Publish to make it live.", action: { label: "Publish…", onClick: () => router.push("/admin/frontstore/preview") } });
  };
  const w = DEVICES[device].w;
  const scale = Math.min(1, (avail - 2) / w);

  return (
    <div className="space-y-5">
      <Link href="/admin/frontstore/themes" className="inline-flex items-center gap-1 text-[12.5px] text-muted-foreground hover:text-foreground"><ArrowLeft className="h-3.5 w-3.5" /> All themes</Link>
      <PageHeader eyebrow="Online Presence" title={theme.name} description={theme.description} extra={<>{isCur ? <Pill tone="success">Your theme</Pill> : <Pill tone="neutral">Not applied</Pill>}<SiteStateBadge /></>} actions={[{ label: "Apply to website", variant: "primary", icon: Check, onClick: apply }]} />
      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <Panel className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-3">
            <Segmented value={device} onChange={setDevice} options={(Object.keys(DEVICES) as (keyof typeof DEVICES)[]).map((k) => ({ value: k, label: <span className="inline-flex items-center gap-1.5">{React.createElement(DEVICES[k].icon, { className: "h-3.5 w-3.5" })}{DEVICES[k].label}</span> }))} />
            <div className="flex items-center gap-2 text-[12px] text-muted-foreground">{dirty && <Pill tone="warning">Unsaved customisation</Pill>}<button type="button" onClick={() => setSrc((s) => s + " ")} className="inline-flex items-center gap-1 hover:text-foreground"><RefreshCw className="h-3.5 w-3.5" />Refresh</button><a href={src.trim()} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-foreground"><ExternalLink className="h-3.5 w-3.5" />Open</a></div>
          </div>
          <div ref={wrap} className="flex justify-center bg-[#e9e9ec] p-3">
            <div style={{ width: w * scale, height: 720 }} className="overflow-hidden rounded-md border border-border-strong bg-white shadow-pop">
              {src && <iframe key={device} title={`${theme.name} live preview`} src={src.trim()} style={{ width: w, height: 720 / scale, transform: `scale(${scale})`, transformOrigin: "top left" }} className="block border-0" />}
            </div>
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel>
            <PanelHeader title="Colour palette" description="Preset combinations for this theme" />
            <div className="space-y-2 p-4">
              {theme.palettes.map((p) => (
                <button key={p.id} type="button" aria-pressed={o.palette === p.id && o.primary === p.primary} onClick={() => pickPalette(p.id)} className={cn("flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left text-[13px]", o.palette === p.id && o.primary === p.primary ? "border-[#ff5500] bg-accent/60" : "border-border hover:border-border-strong")}>
                  <span className="flex overflow-hidden rounded-full border border-border"><span style={{ background: p.primary }} className="h-6 w-6" /><span style={{ background: p.accent }} className="h-6 w-6" /><span style={{ background: p.tint }} className="h-6 w-6" /></span>{p.name}
                </button>
              ))}
            </div>
          </Panel>
          <Panel>
            <PanelHeader title="Brand & colours" />
            <div className="space-y-3.5 p-4">
              <div className="space-y-1.5"><label htmlFor="ts-name" className="text-[12px] font-medium">Website name *</label><Input id="ts-name" value={o.name ?? ""} onChange={(e) => set({ name: e.target.value })} aria-invalid={!(o.name ?? "").trim()} className="h-9 text-[13px]" /></div>
              {([["primary", "Primary colour"], ["accent", "Accent colour"]] as const).map(([k, l]) => (
                <div key={k} className="space-y-1.5"><label htmlFor={`ts-${k}`} className="text-[12px] font-medium">{l}</label>
                  <div className="flex items-center gap-2"><input type="color" aria-label={`${l} picker`} value={hex(o[k]) ? o[k] : "#000000"} onChange={(e) => set({ [k]: e.target.value, palette: "custom" })} className="h-9 w-11 cursor-pointer rounded-md border border-input bg-transparent p-1" /><Input id={`ts-${k}`} value={o[k] ?? ""} onChange={(e) => set({ [k]: e.target.value, palette: "custom" })} aria-invalid={!hex(o[k])} className="h-9 font-mono text-[13px]" /></div>{!hex(o[k]) && <p role="alert" className="text-[11.5px] text-destructive">Use a hex colour like #1b2a6b</p>}</div>
              ))}
            </div>
          </Panel>
          <Panel>
            <PanelHeader title="Typography & style" />
            <div className="space-y-3.5 p-4">
              <div className="space-y-1.5"><label htmlFor="ts-hf" className="text-[12px] font-medium">Heading font</label><SelectField id="ts-hf" value={o.hf ?? ""} onChange={(v) => set({ hf: v })} options={FONTS.map((f) => ({ value: f, label: f }))} /></div>
              <div className="space-y-1.5"><label htmlFor="ts-bf" className="text-[12px] font-medium">Body font</label><SelectField id="ts-bf" value={o.bf ?? ""} onChange={(v) => set({ bf: v })} options={FONTS.map((f) => ({ value: f, label: f }))} /></div>
              <div className="space-y-1.5"><div className="text-[12px] font-medium">Corner style</div><Segmented value={o.radius ?? "soft"} onChange={(v) => set({ radius: v })} options={[{ value: "sharp", label: "Sharp" }, { value: "soft", label: "Soft" }, { value: "round", label: "Round" }]} /></div>
            </div>
          </Panel>
          <Panel>
            <PanelHeader title="Theme features" />
            <ul className="space-y-1.5 p-4 text-[12.5px] text-muted-foreground">{theme.features.map((f) => <li key={f} className="flex gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />{f}</li>)}</ul>
            <div className="border-t border-border p-3 text-[12px] text-muted-foreground">Sections and content are shared by every theme: edit them under <Link href="/admin/frontstore/homepage" className="font-medium text-[#d94600] hover:underline">Homepage Sections</Link>.</div>
          </Panel>
          <div className="flex gap-2"><ToolButton variant="primary" icon={Check} className="flex-1" onClick={apply}>Apply to website</ToolButton><ToolButton icon={RotateCcw} onClick={() => setO(start())} disabled={!dirty}>Reset</ToolButton></div>
        </div>
      </div>
    </div>
  );
}

export function ThemeHubPage({ rest }: { rest: string[] }) {
  return rest[0] ? <Studio id={rest[0]} /> : <Library />;
}
