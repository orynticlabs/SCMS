"use client";

import { useMemo } from "react";
import { getStoredValue, setStoredValue, useStoredValue, type DataSource } from "@/lib/store";
import { SITE_SEED, SITE_STATUS_SEED, SITE_THEMES, paletteOf, type PublishEntry, type SiteConfig, type SiteStatus, type ThemeId } from "@/data/site";
import { uid } from "@/lib/utils";

const DRAFT = "site:v2:draft";
const PUBLISHED = "site:v2:published";
const STATUS = "site:v2:status";

export function useSiteDraft() {
  const [draft, setDraft, resetDraft] = useStoredValue<SiteConfig>(DRAFT, SITE_SEED);
  return { draft, setDraft, resetDraft };
}
export function useSitePublished() {
  const [published] = useStoredValue<SiteConfig>(PUBLISHED, SITE_SEED);
  return published;
}
export function useSiteStatus() {
  const [status, setStatus] = useStoredValue<SiteStatus>(STATUS, SITE_STATUS_SEED);
  return { status, setStatus };
}

export function useSiteDirty() {
  const { draft } = useSiteDraft();
  const published = useSitePublished();
  return useMemo(() => JSON.stringify(draft) !== JSON.stringify(published), [draft, published]);
}

/** What visitors see: the published snapshot, or the draft when previewing. */
export function useSiteView(mode: "live" | "draft") {
  const { draft } = useSiteDraft();
  const published = useSitePublished();
  const { status } = useSiteStatus();
  if (mode === "draft") return { config: draft, available: true, status };
  return { config: published, available: status.state === "published", status };
}

type ArrayKeys = { [K in keyof SiteConfig]: SiteConfig[K] extends { id: string }[] ? K : never }[keyof SiteConfig];

/** A DataSource over one array of the draft site config so generic resource views can edit it. */
export function siteSource<K extends ArrayKeys>(key: K): DataSource<SiteConfig[K] extends (infer T)[] ? T & { id: string } : never> {
  type Row = SiteConfig[K] extends (infer T)[] ? T & { id: string } : never;
  const get = () => (getStoredValue(DRAFT, SITE_SEED)[key] as unknown as Row[]);
  const set = (rows: Row[]) => setStoredValue(DRAFT, { ...getStoredValue(DRAFT, SITE_SEED), [key]: rows });
  return {
    key: `site:${String(key)}`,
    useRows() {
      const { draft } = useSiteDraft();
      return { rows: draft[key] as unknown as Row[], hydrated: true };
    },
    create(row) { const full = { ...row, id: (row.id as string) || uid(String(key).slice(0, 3)) } as Row; set([full, ...get()]); return full; },
    update(id, patch) { set(get().map((r) => (r.id === id ? { ...r, ...patch } : r))); },
    remove(id) { set(get().filter((r) => r.id !== id)); },
    removeMany(ids) { const s = new Set(ids); set(get().filter((r) => !s.has(r.id))); },
    getAll: get,
  };
}

function pushHistory(entry: Omit<PublishEntry, "id">) {
  const st = getStoredValue<SiteStatus>(STATUS, SITE_STATUS_SEED);
  return [{ ...entry, id: uid("ph") }, ...st.history].slice(0, 20);
}

export function publishSite(by: string, note: string) {
  const draft = getStoredValue(DRAFT, SITE_SEED);
  const at = "2026-12-29T12:00:00";
  setStoredValue(PUBLISHED, JSON.parse(JSON.stringify(draft)) as SiteConfig);
  const st = getStoredValue<SiteStatus>(STATUS, SITE_STATUS_SEED);
  setStoredValue<SiteStatus>(STATUS, { ...st, state: "published", publishedAt: at, history: pushHistory({ action: "Published", by, at, note: note || "Published from Frontstore" }) });
}
export function unpublishSite(by: string) {
  const st = getStoredValue<SiteStatus>(STATUS, SITE_STATUS_SEED);
  const at = "2026-12-29T12:00:00";
  setStoredValue<SiteStatus>(STATUS, { ...st, state: "unpublished", history: pushHistory({ action: "Unpublished", by, at, note: "Website taken offline" }) });
}
export function revertDraft(by: string) {
  const pub = getStoredValue(PUBLISHED, SITE_SEED);
  setStoredValue(DRAFT, JSON.parse(JSON.stringify(pub)) as SiteConfig);
  const st = getStoredValue<SiteStatus>(STATUS, SITE_STATUS_SEED);
  const at = "2026-12-29T12:00:00";
  setStoredValue<SiteStatus>(STATUS, { ...st, history: pushHistory({ action: "Reverted", by, at, note: "Draft reverted to the published version" }) });
}

/** A config as it would look with a given theme + palette (+ optional branding overrides). Pure, used for previews. */
export function themedConfig(base: SiteConfig, themeId: ThemeId, paletteId?: string, overrides: Partial<SiteConfig["branding"]> = {}): SiteConfig {
  const theme = SITE_THEMES.find((t) => t.id === themeId)!;
  const pal = paletteOf(themeId, paletteId ?? theme.palettes[0].id);
  return { ...base, themeId, paletteId: pal.id, branding: { ...base.branding, primary: pal.primary, accent: pal.accent, headingFont: theme.headingFont, bodyFont: theme.bodyFont, radius: theme.radius, ...overrides } };
}

export function applyThemeConfig(cfg: SiteConfig) {
  const d = getStoredValue(DRAFT, SITE_SEED);
  setStoredValue(DRAFT, { ...d, themeId: cfg.themeId, paletteId: cfg.paletteId, branding: cfg.branding });
}

export function activateTheme(themeId: ThemeId, paletteId?: string) {
  applyThemeConfig(themedConfig(getStoredValue(DRAFT, SITE_SEED), themeId, paletteId));
}
