import { AdminShell } from "@/components/shell/admin-shell";
import { AuthGate } from "@/components/shell/auth-gate";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGate>
      <AdminShell>{children}</AdminShell>
    </AuthGate>
  );
}
