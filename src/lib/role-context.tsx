"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { useAuth } from "@/lib/auth";
import { DEFAULT_ROLE, roleById, type RoleDef, type RoleId } from "@/lib/roles";

/** The signed-in role. Switching roles signs in as that role's demo account. */
export function useRole() {
  const { session, loginAs } = useAuth();
  const router = useRouter();
  const roleId: RoleId = session?.roleId ?? DEFAULT_ROLE;
  const role: RoleDef = roleById(roleId);
  const setRoleId = useCallback((id: RoleId) => loginAs(id), [loginAs]);
  const switchRole = useCallback((id: RoleId) => { loginAs(id); router.push(roleById(id).home); }, [loginAs, router]);
  return { role, roleId, setRoleId, switchRole, signedIn: !!session };
}
