"use client";

import { notFound, useParams } from "next/navigation";
import { useRole } from "@/lib/role-context";
import { canAccessModule, canAccessSection } from "@/lib/roles";
import { getModule } from "@/lib/nav";
import { MODULE_LOADERS } from "@/features/loaders";
import { AccessDenied, SectionHost } from "@/features/host";

export default function ModulePage() {
  const params = useParams<{ module: string; section?: string[] }>();
  const { role } = useRole();
  const mod = getModule(params.module);
  if (!mod || !MODULE_LOADERS[mod.slug]) notFound();
  const firstVisible = mod.sections.find((s) => !s.hidden && canAccessSection(role, mod.slug, s.slug)) ?? mod.sections[0];
  const section = params.section?.[0] ?? firstVisible.slug;
  if (!mod.sections.some((s) => s.slug === section)) notFound();
  if (!canAccessModule(role, mod.slug) || !canAccessSection(role, mod.slug, section)) return <AccessDenied role={role.label} home={role.shell === "portal" ? role.home : "/admin"} />;
  return <SectionHost loader={MODULE_LOADERS[mod.slug]} moduleKey={mod.slug} section={section} rest={params.section?.slice(1) ?? []} />;
}
