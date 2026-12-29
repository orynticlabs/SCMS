"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, KeyRound, Lock, ShieldCheck, UserRound, Users, Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { Separator } from "@/components/ui/separator";
import { roleById } from "@/lib/roles";
import { useAuth } from "@/lib/auth";
import { useHydrated } from "@/lib/store";

const trustSignals = [
  { icon: Users, title: "Role-based workspaces", body: "14 roles, from Super Admin to Student, each sees only the modules that role needs." },
  { icon: Layers, title: "One platform, three experiences", body: "Admin panel, public university website and student / parent / teacher portals." },
  { icon: ShieldCheck, title: "Demo environment", body: "Credentials are validated in your browser. No server, database or real authentication is involved." },
];

type Step = "login" | "forgot";

function LoginForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const { session, login } = useAuth();
  const hydrated = useHydrated();
  const [step, setStep] = React.useState<Step>("login");
  const [loginId, setLoginId] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const idRef = React.useRef<HTMLInputElement>(null);

  const dest = (roleId: string) => {
    const role = roleById(roleId);
    const from = sp.get("from") ?? "";
    const ok = from.startsWith("/") && !from.startsWith("//") && !from.startsWith("/admin/login") && (role.shell === "portal" ? from.startsWith(`/portal/${roleId}`) : from.startsWith("/admin"));
    return ok ? from : role.home;
  };

  React.useEffect(() => { if (hydrated && session && !busy) router.replace(dest(session.roleId)); }, [hydrated, session]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = () => {
    if (busy) return;
    const id = idRef.current?.value.trim() || loginId.trim();
    if (!id || !password) { setError("Login ID and password are required."); return; }
    setError(null); setBusy(true);
    setTimeout(() => {
      const r = login(id, password);
      if (!r.ok) { setError(r.error); setBusy(false); return; }
      router.replace(dest(r.roleId));
    }, 450);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <aside className="relative hidden overflow-hidden border-r border-border lg:flex lg:w-[52%] lg:flex-col lg:justify-between xl:w-[55%]">
        <div className="absolute inset-0 bg-surface-muted/60" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] bg-[size:32px_32px] opacity-30" />
        <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-accent/60 to-transparent" />
        <div className="relative flex flex-1 flex-col justify-between px-10 py-8">
          <div className="flex items-center justify-between gap-4">
            <Image src="/brand/catalog-logo.png" alt="Catalog by OrynticLabs" width={1000} height={252} priority className="h-9 w-auto" />
            <Badge variant="outline" className="border-border bg-surface/80 px-3 py-1 text-[11px]">Institution ERP · Secure access</Badge>
          </div>
          <div className="max-w-[500px]">
            <h1 className="text-[36px] font-semibold leading-tight tracking-tight xl:text-[42px]">Sign in to manage admissions, academics and campus operations.</h1>
            <p className="mt-4 text-[14px] leading-relaxed text-muted-foreground">The School &amp; College Management ERP OS on OrynticLabs Catalog. Use your institution login ID to open the workspace assigned to your role.</p>
            <div className="mt-8 hidden gap-3 [@media(min-height:740px)]:grid">
              {trustSignals.map((s) => { const Icon = s.icon; return (
                <div key={s.title} className="flex gap-3 rounded-xl border border-border bg-surface/80 p-4 shadow-xs backdrop-blur-sm">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-accent text-foreground"><Icon className="h-4 w-4" /></div>
                  <div><div className="text-[13px] font-medium">{s.title}</div><div className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">{s.body}</div></div>
                </div>
              ); })}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-muted-foreground">
            <span>Admin panel</span><span className="h-1 w-1 rounded-full bg-border-strong" /><span>University website</span><span className="h-1 w-1 rounded-full bg-border-strong" /><span>Student, parent &amp; teacher portals</span>
          </div>
        </div>
      </aside>

      <main className="flex flex-1 flex-col items-center justify-center overflow-hidden px-6 py-6 lg:px-12">
        <div className="mb-6 flex justify-center lg:hidden">
          <Image src="/brand/catalog-logo.png" alt="Catalog by OrynticLabs" width={1000} height={252} priority className="h-8 w-auto" />
        </div>

        <div className="w-full max-w-[420px] rounded-2xl border border-border bg-surface p-6 shadow-[0_20px_60px_-20px_rgba(20,24,31,0.18)] lg:p-8">
          {step === "login" ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <div><h2 className="text-[22px] font-semibold tracking-tight">Welcome back</h2><p className="mt-1 text-[13px] text-muted-foreground">Sign in with your institution login ID.</p></div>
                <div className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-foreground text-background"><Lock className="h-4 w-4" /></div>
              </div>
              <form className="mt-6 space-y-4" onSubmit={(e) => { e.preventDefault(); submit(); }} noValidate>
                <div className="space-y-1.5">
                  <Label htmlFor="loginId">Login ID</Label>
                  <div className="relative">
                    <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input id="loginId" ref={idRef} value={loginId} onChange={(e) => setLoginId(e.target.value)} className="h-10 pl-10" placeholder="e.g. MVU-SA-001" autoComplete="username" autoFocus suppressHydrationWarning aria-invalid={!!error} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="password">Password</Label>
                    <button type="button" onClick={() => { setError(null); setStep("forgot"); }} className="text-[11.5px] text-muted-foreground hover:text-foreground">Forgot password?</button>
                  </div>
                  <PasswordInput id="password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-10" placeholder="Enter your password" autoComplete="current-password" suppressHydrationWarning aria-invalid={!!error} />
                </div>
                {error && <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-[12.5px] text-destructive">{error}</div>}
                <Button type="submit" className="mt-1 h-10 w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button>
              </form>
              <div className="mt-5"><Separator className="mb-5" /><p className="text-center text-[12px] text-muted-foreground">No account? <span className="font-medium text-foreground/70">Contact your institution administrator for a login ID.</span></p></div>
            </>
          ) : (
            <>
              <div className="flex items-start justify-between gap-3">
                <div><h2 className="text-[22px] font-semibold tracking-tight">Forgot password?</h2><p className="mt-1 text-[13px] text-muted-foreground">Ask your administrator to reset your account.</p></div>
                <div className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-foreground text-background"><KeyRound className="h-4 w-4" /></div>
              </div>
              <div className="mt-6 space-y-4">
                <div className="rounded-xl border border-border bg-surface-muted/60 p-4 text-[13px] leading-relaxed text-muted-foreground">Self-service password reset is not available. Ask the institution administrator to reset your login from <span className="font-medium text-foreground/80">Settings → Users</span>.</div>
                <Button variant="outline" className="h-10 w-full" onClick={() => setStep("login")}><ArrowLeft className="mr-2 h-4 w-4" />Back to sign in</Button>
              </div>
            </>
          )}
        </div>

        <p className="mt-5 text-center text-[11.5px] text-muted-foreground">© 2026 Oryntic Labs Private Limited · OrynticLabs Catalog</p>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return <React.Suspense><LoginForm /></React.Suspense>;
}
