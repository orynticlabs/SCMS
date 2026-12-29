"use client";

import * as React from "react";
import { notFound, useParams } from "next/navigation";
import { PORTAL_NAV, type PortalRole } from "@/lib/portal-nav";
import { SectionHost } from "@/features/host";

const LOADERS: Record<PortalRole, () => Promise<{ default: import("@/features/types").ModuleImpl }>> = {
  student: () => import("@/features/portal/student"),
  parent: () => import("@/features/portal/parent"),
  teacher: () => import("@/features/portal/teacher"),
};

export default function PortalPage() {
  const params = useParams<{ role: string; section?: string[] }>();
  if (!(params.role in LOADERS)) notFound();
  const role = params.role as PortalRole;
  const section = params.section?.[0] ?? "";
  if (!PORTAL_NAV[role].some((i) => i.slug === section)) notFound();
  return <SectionHost loader={LOADERS[role]} moduleKey={`portal-${role}`} section={section || "index"} rest={params.section?.slice(1) ?? []} />;
}
