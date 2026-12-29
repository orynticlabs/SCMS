"use client";

import { useCallback } from "react";
import { useStoredValue } from "@/lib/store";
import { ACCOUNTS, findAccount } from "@/data/accounts";
import type { RoleId } from "@/lib/roles";

export interface Session { roleId: RoleId; loginId: string; at: string }
const NONE = null as Session | null;

/** Frontend-only session persisted in localStorage. */
export function useAuth() {
  const [session, setSession] = useStoredValue<Session | null>("auth:session", NONE);
  const login = useCallback((loginId: string, password: string): { ok: true; roleId: RoleId } | { ok: false; error: string } => {
    const a = findAccount(loginId, password);
    if (!a) return { ok: false, error: "Invalid login ID or password." };
    setSession({ roleId: a.roleId, loginId: a.loginId, at: "2026-12-30T09:00:00" });
    return { ok: true, roleId: a.roleId };
  }, [setSession]);
  const loginAs = useCallback((roleId: RoleId) => {
    const a = ACCOUNTS.find((x) => x.roleId === roleId);
    if (a) setSession({ roleId, loginId: a.loginId, at: "2026-12-30T09:00:00" });
  }, [setSession]);
  const logout = useCallback(() => setSession(null), [setSession]);
  return { session, login, loginAs, logout };
}
