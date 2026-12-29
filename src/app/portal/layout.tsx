import { AuthGate } from "@/components/shell/auth-gate";
import { PortalShell } from "@/components/shell/portal-shell";

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGate>
      <PortalShell>{children}</PortalShell>
    </AuthGate>
  );
}
