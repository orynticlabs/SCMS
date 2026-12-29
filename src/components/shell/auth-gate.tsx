"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { useHydrated } from "@/lib/store";
import { Skeleton } from "@/components/ui/skeleton";

/** Redirects to the OryCMS login until a (demo) session exists. */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const { session } = useAuth();
  const hydrated = useHydrated();
  const router = useRouter();
  const pathname = usePathname();
  React.useEffect(() => {
    if (hydrated && !session) router.replace(`/admin/login?from=${encodeURIComponent(pathname)}`);
  }, [hydrated, session, router, pathname]);
  if (!hydrated || !session) {
    return (
      <div className="flex h-screen w-full bg-background" aria-busy="true" aria-label="Loading workspace">
        <div className="hidden w-[248px] shrink-0 space-y-3 border-r border-border bg-sidebar p-4 lg:block">
          <Skeleton className="h-8 w-40 bg-foreground/10" />
          {Array.from({ length: 9 }).map((_, i) => <Skeleton key={i} className="h-8 bg-foreground/5" />)}
        </div>
        <div className="flex-1 space-y-4 p-8"><Skeleton className="h-14 bg-foreground/5" /><Skeleton className="h-10 w-72 bg-foreground/8" /><Skeleton className="h-40 bg-foreground/5" /></div>
      </div>
    );
  }
  return <>{children}</>;
}
