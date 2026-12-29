"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard } from "lucide-react";
import { AppFrame, type NavGroup } from "./frame";
import { useRole } from "@/lib/role-context";
import { canAccessModule, canAccessSection, type RoleDef } from "@/lib/roles";
import { GROUP_ORDER, NAV_MODULES, getModule, modulePath } from "@/lib/nav";

export function buildAdminGroups(role: RoleDef): NavGroup[] {
  const groups: NavGroup[] = [{ section: "Workspace", items: [{ label: "Dashboard", href: "/admin", icon: LayoutDashboard }] }];
  for (const g of GROUP_ORDER) {
    const items = NAV_MODULES.filter((m) => m.group === g && canAccessModule(role, m.slug))
      .map((m) => {
        const secs = m.sections.filter((s) => !s.hidden && canAccessSection(role, m.slug, s.slug));
        if (secs.length === 0) return null;
        if (secs.length === 1) return { label: m.title, href: modulePath(m.slug, secs[0].slug), icon: m.icon };
        return { label: m.title, icon: m.icon, children: secs.map((s) => ({ label: s.title, href: modulePath(m.slug, s.slug) })) };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
    if (items.length) groups.push({ section: g, items });
  }
  return groups;
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { role } = useRole();
  const pathname = usePathname();
  const router = useRouter();
  const groups = React.useMemo(() => buildAdminGroups(role), [role]);

  React.useEffect(() => {
    if (role.shell === "portal") router.replace(role.home);
  }, [role, router]);

  const parts = pathname.split("/").filter(Boolean);
  const mod = getModule(parts[1] ?? "");
  const sec = mod?.sections.find((s) => s.slug === parts[2]);
  const label = parts.length <= 1 ? "Dashboard" : mod ? `${mod.title}${sec ? ` · ${sec.title}` : ""}` : "Admin";

  return (
    <AppFrame groups={groups} section={label} workspace="Meridian Valley" brandSub="Powered by OryCMS · Catalog ERP" exactRoots={["/admin"]}>
      {role.shell === "portal" ? null : children}
    </AppFrame>
  );
}
