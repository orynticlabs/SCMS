"use client";

import * as React from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import { EmptyState, PageSkeleton, ErrorState } from "@/components/erp/primitives";
import type { ModuleImpl } from "./types";

export function AccessDenied({ role, home }: { role: string; home: string }) {
  return (
    <EmptyState
      icon={Lock}
      title="Not available for this role"
      hint={`The ${role} role does not include this module in the demo. Use the role switcher in the top bar to preview another role.`}
      action={<Link href={home} className="inline-flex h-9 items-center rounded-lg bg-foreground px-4 text-[12.5px] font-medium text-background hover:opacity-90">Go to my dashboard</Link>}
    />
  );
}

class Boundary extends React.Component<{ children: React.ReactNode; resetKey: string }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  componentDidUpdate(prev: { resetKey: string }) { if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null }); }
  render() {
    if (this.state.error) return <ErrorState message={this.state.error.message} onRetry={() => this.setState({ error: null })} />;
    return this.props.children;
  }
}

/** Lazily loads one section of a module implementation. */
export function SectionHost({ loader, moduleKey, section, rest }: { loader: () => Promise<{ default: ModuleImpl }>; moduleKey: string; section: string; rest: string[] }) {
  const Lazy = React.useMemo(
    () =>
      React.lazy(async () => {
        const m = await loader();
        const Cmp = m.default[section];
        if (!Cmp) throw new Error(`Section "${section}" is not implemented in module "${moduleKey}".`);
        return { default: Cmp };
      }),
    [loader, moduleKey, section],
  );
  return (
    <Boundary resetKey={`${moduleKey}/${section}/${rest.join("/")}`}>
      <React.Suspense fallback={<PageSkeleton />}>
        <Lazy rest={rest} />
      </React.Suspense>
    </Boundary>
  );
}
