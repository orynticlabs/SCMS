"use client";

import * as React from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { AppFrame, type NavGroup } from "./frame";
import { PORTAL_NAV, type PortalRole } from "@/lib/portal-nav";
import { useRole } from "@/lib/role-context";
import type { RoleId } from "@/lib/roles";

const LABEL: Record<PortalRole, string> = { student: "Student Portal", parent: "Parent Portal", teacher: "Teacher Portal" };

export function PortalShell({ children }: { children: React.ReactNode }) {
  const params = useParams<{ role: string }>();
  const pathname = usePathname();
  const { role, roleId } = useRole();
  const router = useRouter();
  const portal = (["student", "parent", "teacher"].includes(params.role) ? params.role : "student") as PortalRole;
  // Each portal belongs to one role: send everyone else to their own workspace.
  React.useEffect(() => { if (roleId !== (portal as RoleId)) router.replace(role.home); }, [roleId, portal, role.home, router]);
  const items = PORTAL_NAV[portal];
  const groups: NavGroup[] = [{ section: LABEL[portal], items: items.map((i) => ({ label: i.title, href: `/portal/${portal}${i.slug ? `/${i.slug}` : ""}`, icon: i.icon })) }];
  const seg = pathname.split("/")[3] ?? "";
  const current = items.find((i) => i.slug === seg)?.title ?? "Dashboard";
  return <AppFrame groups={groups} section={current} workspace={LABEL[portal]} brandSub={`Catalog · ${LABEL[portal]}`} exactRoots={[`/portal/${portal}`]}>{children}</AppFrame>;
}
