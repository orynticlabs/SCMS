"use client";

import { ErrorState } from "@/components/erp/primitives";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="grid min-h-screen place-items-center">
      <ErrorState message={error.message || undefined} onRetry={reset} />
    </div>
  );
}
