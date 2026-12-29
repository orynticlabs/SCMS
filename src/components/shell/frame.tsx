"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Check, ChevronDown, Command as CmdIcon, ExternalLink, Globe, Home, LogOut, Menu, PanelLeft, RotateCcw, Search, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { cn, initials, timeAgo } from "@/lib/utils";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut } from "@/components/ui/command";
import { C } from "@/data/collections";
import { useCollection, resetAllData, useStoredValue } from "@/lib/store";
import { INSTITUTION_SEED, type Institution } from "@/data/institution";
import { ROLES, canAccessSection } from "@/lib/roles";
import { useRole } from "@/lib/role-context";
import { useAuth } from "@/lib/auth";
import { NAV_MODULES, modulePath } from "@/lib/nav";
import { InitialAvatar } from "@/components/erp/primitives";

export interface NavLeaf { label: string; href: string }
export interface NavItem { label: string; href?: string; icon: React.ComponentType<{ className?: string }>; children?: NavLeaf[]; badge?: string }
export interface NavGroup { section: string; items: NavItem[] }

const ACTIVE = "bg-[#FBE4DF] text-foreground font-semibold hover:bg-[#FBE4DF]";

function isActive(pathname: string, href: string, exact?: boolean) {
  return exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");
}

function SidebarNav({ groups, collapsed, onNavigate, exactRoots }: { groups: NavGroup[]; collapsed: boolean; onNavigate?: () => void; exactRoots: string[] }) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState<string | null>(null);

  React.useEffect(() => {
    for (const g of groups) for (const it of g.items) if (it.children?.some((c) => isActive(pathname, c.href))) { setOpen(it.label); return; }
  }, [pathname, groups]);

  return (
    <nav className="flex-1 space-y-5 overflow-y-auto px-2.5 py-3" aria-label="Primary">
      {groups.map((g) => (
        <div key={g.section}>
          {!collapsed && <div className="px-2 pb-1.5 text-[10.5px] font-medium uppercase tracking-[0.08em] text-muted-foreground/80">{g.section}</div>}
          <ul className="space-y-0.5">
            {g.items.map((it) => {
              const Icon = it.icon;
              if (it.children) {
                const isOpen = open === it.label;
                const anyActive = it.children.some((c) => isActive(pathname, c.href));
                return (
                  <li key={it.label}>
                    <button
                      type="button"
                      onClick={() => setOpen((c) => (c === it.label ? null : it.label))}
                      aria-expanded={isOpen}
                      title={collapsed ? it.label : undefined}
                      className={cn("group flex h-8 w-full items-center gap-2.5 rounded-md px-2 text-[13px] text-sidebar-foreground transition-colors hover:bg-[#FBE4DF]", anyActive && !isOpen && "font-semibold text-foreground")}
                    >
                      <Icon className={cn("h-4 w-4 shrink-0", anyActive ? "text-foreground" : "text-muted-foreground group-hover:text-foreground")} />
                      {!collapsed && (
                        <>
                          <span className="truncate">{it.label}</span>
                          <ChevronDown className={cn("ml-auto h-3.5 w-3.5 text-muted-foreground transition-transform", isOpen && "rotate-180")} />
                        </>
                      )}
                    </button>
                    {!collapsed && isOpen && (
                      <ul className="ml-6 mt-0.5 space-y-0.5 border-l border-border/70 pl-3">
                        {it.children.map((c) => {
                          const a = isActive(pathname, c.href);
                          return (
                            <li key={c.href}>
                              <Link href={c.href} onClick={onNavigate} aria-current={a ? "page" : undefined} className={cn("relative flex h-7 items-center rounded-md px-2 text-[12.5px] text-muted-foreground transition-colors hover:bg-[#FBE4DF] hover:text-foreground", a && ACTIVE)}>
                                {a && <span className="absolute bottom-1 left-0 top-1 w-[2px] rounded-r bg-foreground" />}
                                <span className="truncate">{c.label}</span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </li>
                );
              }
              const active = it.href ? isActive(pathname, it.href, exactRoots.includes(it.href)) : false;
              return (
                <li key={it.label}>
                  <Link href={it.href!} onClick={onNavigate} title={collapsed ? it.label : undefined} aria-current={active ? "page" : undefined} className={cn("group relative flex h-8 items-center gap-2.5 rounded-md px-2 text-[13px] text-sidebar-foreground transition-colors hover:bg-[#FBE4DF]", active && ACTIVE)}>
                    {active && <span className="absolute bottom-1.5 left-0 top-1.5 w-[2px] rounded-r bg-foreground" />}
                    <Icon className={cn("h-4 w-4 shrink-0", active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground")} />
                    {!collapsed && <span className="truncate">{it.label}</span>}
                    {!collapsed && it.badge && <span className="num ml-auto grid h-[18px] place-items-center rounded-full bg-foreground px-1.5 text-[10.5px] font-medium text-background">{it.badge}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function useInstitutionBrand() {
  const [p] = useStoredValue<Institution>("institution:profile", INSTITUTION_SEED);
  return p;
}

function Brand({ collapsed, sub }: { collapsed: boolean; sub: string }) {
  const inst = useInstitutionBrand();
  const logo = inst.logoUrl || "/brand/mvu-logo.svg";
  return (
    <div className="flex h-14 shrink-0 items-center border-b border-border/70 px-4">
      <Link href="/admin" className="flex min-w-0 items-center gap-2.5" aria-label={`${inst.name} home`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} alt="" className="h-8 w-8 shrink-0 rounded-lg object-cover" />
        {!collapsed && (
          <span className="min-w-0">
            <span className="block truncate text-[13.5px] font-semibold leading-tight tracking-tight">{inst.name}</span>
            <span className="block truncate text-[10.5px] text-muted-foreground">{sub}</span>
          </span>
        )}
      </Link>
    </div>
  );
}

function RoleSwitcher() {
  const { role, switchRole } = useRole();
  const Icon = role.icon;
  const groups = ["Administration", "Staff", "Portals"] as const;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" aria-label="Switch role (demo)" className="inline-flex h-8 max-w-[210px] items-center gap-2 rounded-md border border-border bg-surface pl-2 pr-2.5 text-[12.5px] font-medium transition-colors hover:border-border-strong">
          <span className="grid h-5 w-5 shrink-0 place-items-center rounded bg-[#ff5500]/12 text-[#d94600]"><Icon className="h-3 w-3" /></span>
          <span className="hidden truncate sm:inline">{role.label}</span>
          <ChevronDown className="h-3 w-3 shrink-0 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="max-h-[75vh] w-80 overflow-y-auto">
        <DropdownMenuLabel className="pb-1">
          <div className="text-[12.5px] font-semibold">Preview as role</div>
          <div className="text-[11px] font-normal text-muted-foreground">Signs in as that role's demo account.</div>
        </DropdownMenuLabel>
        {groups.map((g) => (
          <div key={g}>
            <DropdownMenuSeparator />
            <div className="px-2 pb-1 pt-1.5 text-[10.5px] font-medium uppercase tracking-[0.08em] text-muted-foreground">{g}</div>
            {ROLES.filter((r) => r.group === g).map((r) => {
              const RI = r.icon;
              return (
                <DropdownMenuItem key={r.id} onClick={() => { switchRole(r.id); toast.success(`Viewing as ${r.label}`, { description: r.persona.name }); }} className="gap-2.5 py-1.5">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-muted"><RI className="h-3.5 w-3.5" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium">{r.label}</span>
                    <span className="block truncate text-[11px] text-muted-foreground">{r.persona.name}</span>
                  </span>
                  {r.id === role.id && <Check className="h-3.5 w-3.5" />}
                </DropdownMenuItem>
              );
            })}
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function NotificationBell() {
  const { rows, update } = useCollection(C.notifications);
  const router = useRouter();
  const unread = rows.filter((n) => !n.read).length;
  const dot = { info: "bg-info", success: "bg-success", warning: "bg-warning", danger: "bg-destructive" } as const;
  const [open, setOpen] = React.useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`} className="relative grid h-8 w-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
          <Bell className="h-4 w-4" />
          {unread > 0 && <span className="num absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-destructive px-1 text-[9.5px] font-semibold text-white">{unread}</span>}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[360px] max-w-[92vw] p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="text-[13.5px] font-semibold">Notifications</div>
          <button type="button" disabled={!unread} onClick={() => rows.forEach((n) => !n.read && update(n.id, { read: true }))} className="text-[12px] text-muted-foreground hover:text-foreground disabled:opacity-40">Mark all read</button>
        </div>
        <div className="max-h-[380px] divide-y divide-border overflow-y-auto">
          {rows.length === 0 && <div className="px-4 py-10 text-center text-[12.5px] text-muted-foreground">You&apos;re all caught up.</div>}
          {rows.map((n) => (
            <button key={n.id} type="button" onClick={() => { update(n.id, { read: true }); setOpen(false); router.push(n.href); }} className={cn("flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-muted", !n.read && "bg-accent/40")}>
              <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", dot[n.type])} />
              <span className="min-w-0 flex-1">
                <span className="block text-[12.5px] font-medium leading-snug">{n.title}</span>
                <span className="mt-0.5 block text-[11.5px] leading-snug text-muted-foreground">{n.body}</span>
                <span className="mt-1 block text-[10.5px] text-muted-foreground/80">{n.module} · {timeAgo(n.time)}</span>
              </span>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function CommandPalette({ open, setOpen }: { open: boolean; setOpen: (o: boolean) => void }) {
  const router = useRouter();
  const { role } = useRole();
  const { rows: students } = useCollection(C.students);
  const { rows: employees } = useCollection(C.employees);
  const go = (href: string) => { setOpen(false); router.push(href); };
  const adminRole = role.shell === "admin";
  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Search pages, students, staff…" />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Go to">
          
          <CommandItem value="Public website school frontstore" onSelect={() => go("/site")}><Globe className="h-4 w-4" /> Public school website</CommandItem>
          {adminRole && NAV_MODULES.flatMap((m) => m.sections.filter((s) => !s.hidden && canAccessSection(role, m.slug, s.slug)).map((s) => (
            <CommandItem key={`${m.slug}/${s.slug}`} value={`${m.title} ${s.title}`} onSelect={() => go(modulePath(m.slug, s.slug))}>
              <m.icon className="h-4 w-4" /> {m.title} <span className="text-muted-foreground">›</span> {s.title}
            </CommandItem>
          )))}
        </CommandGroup>
        {adminRole && canAccessSection(role, "students", "directory") && (
          <CommandGroup heading="Students">
            {students.slice(0, 400).map((s) => (
              <CommandItem key={s.id} value={`student ${s.name} ${s.admissionNo} ${s.classKey}`} onSelect={() => go(`/admin/students/profile/${s.id}`)}>
                <InitialAvatar name={s.name} size={20} /> {s.name} <CommandShortcut>{s.classKey}</CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {adminRole && canAccessSection(role, "staff", "directory") && (
          <CommandGroup heading="Teachers & staff">
            {employees.map((e) => (
              <CommandItem key={e.id} value={`staff ${e.name} ${e.designation} ${e.empCode}`} onSelect={() => go(`/admin/staff/profile/${e.id}`)}>
                <InitialAvatar name={e.name} size={20} /> {e.name} <CommandShortcut>{e.designation}</CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  );
}

function Topbar({ onToggle, onMobile, section, workspace }: { onToggle: () => void; onMobile: () => void; section: string; workspace: string }) {
  const { role } = useRole();
  const { logout } = useAuth();
  const router = useRouter();
  const [search, setSearch] = React.useState(false);
  React.useEffect(() => {
    const h = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearch((o) => !o); } };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);
  return (
    <>
      <CommandPalette open={search} setOpen={setSearch} />
      <header className="sticky top-0 z-30 h-14 shrink-0 border-b border-border bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-full items-center gap-3 px-3 sm:px-4">
          <button type="button" onClick={onMobile} aria-label="Open menu" className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground lg:hidden"><Menu className="h-4 w-4" /></button>
          <button type="button" onClick={onToggle} aria-label="Toggle sidebar" className="hidden h-8 w-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground lg:grid"><PanelLeft className="h-4 w-4" /></button>
          <div className="hidden items-center gap-1.5 text-[13px] md:flex">
            <span className="text-muted-foreground">{workspace}</span>
            <span className="text-muted-foreground/50">/</span>
            <span className="max-w-[200px] truncate font-medium">{section}</span>
          </div>
          <div className="flex flex-1 justify-center">
            <button type="button" onClick={() => setSearch(true)} className="flex h-9 w-full max-w-[480px] items-center gap-2 rounded-lg border border-border bg-surface px-3 text-[13px] text-muted-foreground transition-colors hover:border-border-strong">
              <Search className="h-3.5 w-3.5" />
              <span className="truncate">Search students, staff, pages…</span>
              <kbd className="ml-auto hidden h-5 items-center gap-0.5 rounded border border-border bg-background px-1.5 font-mono text-[10.5px] text-muted-foreground/80 sm:inline-flex"><CmdIcon className="h-2.5 w-2.5" />K</kbd>
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            <Link href="/site" target="_blank" aria-label="Open public website" title="Open public website" className="hidden h-8 w-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground sm:grid"><ExternalLink className="h-4 w-4" /></Link>
            <NotificationBell />
            <RoleSwitcher />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button type="button" aria-label="Account menu" className="ml-0.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><InitialAvatar name={role.persona.name} size={32} /></button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel className="pb-2">
                  <div className="text-[12.5px] font-semibold">{role.persona.name}</div>
                  <div className="mt-0.5 truncate text-[11px] font-normal text-muted-foreground">{role.persona.title}</div>
                  <div className="truncate text-[11px] font-normal text-muted-foreground">{role.persona.email}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push("/site")}><Globe className="h-4 w-4" /> Public website</DropdownMenuItem>
                <DropdownMenuItem onClick={() => { resetAllData(); toast.success("Demo data reset", { description: "All records restored to the original sample data." }); }}><RotateCcw className="h-4 w-4" /> Reset demo data</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => { logout(); router.replace("/admin/login"); }} className="text-destructive focus:text-destructive"><LogOut className="h-4 w-4" /> Sign out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
    </>
  );
}

export function AppFrame({ groups, section, workspace, brandSub, exactRoots, children }: { groups: NavGroup[]; section: string; workspace: string; brandSub: string; exactRoots: string[]; children: React.ReactNode }) {
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobile, setMobile] = React.useState(false);
  const pathname = usePathname();
  React.useEffect(() => setMobile(false), [pathname]);
  const { role } = useRole();
  return (
    <div className="flex h-screen w-full overflow-hidden bg-background text-foreground">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-foreground focus:px-3 focus:py-2 focus:text-background">Skip to content</a>
      <aside className={cn("hidden shrink-0 flex-col border-r border-border bg-sidebar transition-[width] duration-300 ease-out lg:flex", collapsed ? "w-[68px]" : "w-[248px]")}>
        <Brand collapsed={collapsed} sub={brandSub} />
        <SidebarNav groups={groups} collapsed={collapsed} exactRoots={exactRoots} />
        {!collapsed && (
          <div className="m-2.5 rounded-lg border border-border bg-surface p-3">
            <div className="flex items-center gap-1.5 text-[11.5px] font-medium"><Sparkles className="h-3.5 w-3.5 text-[#ff5500]" /> Demo workspace</div>
            <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">Viewing as <span className="font-medium text-foreground">{role.label}</span>. Changes are saved only in this browser.</p>
          </div>
        )}
      </aside>
      <Sheet open={mobile} onOpenChange={setMobile}>
        <SheetContent side="left" className="flex w-[280px] flex-col gap-0 bg-sidebar p-0 sm:max-w-[280px]">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">Main navigation menu</SheetDescription>
          <Brand collapsed={false} sub={brandSub} />
          <SidebarNav groups={groups} collapsed={false} exactRoots={exactRoots} onNavigate={() => setMobile(false)} />
        </SheetContent>
      </Sheet>
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onToggle={() => setCollapsed((c) => !c)} onMobile={() => setMobile(true)} section={section} workspace={workspace} />
        <main id="main" className="flex flex-1 flex-col overflow-y-auto">
          <div className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</div>
          <footer className="border-t border-border bg-surface/65">
            <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-2 px-4 py-3 text-[11.5px] text-muted-foreground sm:px-6 lg:px-8">
              <span>© 2026 Oryntic Labs Private Limited · OrynticLabs Catalog</span>
              <span>School &amp; College Management ERP OS · POC v0.1 · {initials(role.persona.name)} · {role.label}</span>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
