"use client";

import * as React from "react";
import { EyeOff, Globe, RotateCcw, Upload } from "lucide-react";
import { toast } from "sonner";
import { publishSite, revertDraft, unpublishSite, useSiteDirty, useSiteDraft, useSiteStatus } from "@/lib/site-store";
import { useRole } from "@/lib/role-context";
import { formatDateTime } from "@/lib/utils";
import { Pill, ToolButton } from "@/components/erp/primitives";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

export function SiteStateBadge() {
  const { status } = useSiteStatus();
  const dirty = useSiteDirty();
  if (status.state === "unpublished") return <Pill tone="neutral">Unpublished</Pill>;
  if (status.state === "published" && dirty) return <Pill tone="warning">Published · unpublished changes</Pill>;
  if (status.state === "published") return <Pill tone="success">Published</Pill>;
  return <Pill tone="neutral">Draft</Pill>;
}

export function usePublishChecks() {
  const { draft } = useSiteDraft();
  const errors: string[] = [], warnings: string[] = [];
  if (!draft.branding.siteName.trim()) errors.push("Add a website name in Branding.");
  if (!draft.hero.some((h) => h.active === "Yes")) errors.push("Activate at least one hero banner.");
  if (!draft.pages.some((p) => p.status === "Published" && p.slug === "/")) errors.push("The Home page must be published.");
  if (!draft.seo.title.trim()) warnings.push("SEO title is empty.");
  if (!draft.seo.description.trim()) warnings.push("SEO description is empty.");
  if (!draft.branding.logoUrl) warnings.push("No logo uploaded: initials are used instead.");
  if (!draft.contact.email) warnings.push("Contact email is missing.");
  const draftPages = draft.pages.filter((p) => p.status === "Draft").length;
  if (draftPages) warnings.push(`${draftPages} page${draftPages > 1 ? "s are" : " is"} still a draft and will stay hidden.`);
  return { errors, warnings };
}

export function PublishControls({ compact }: { compact?: boolean }) {
  const { status } = useSiteStatus();
  const dirty = useSiteDirty();
  const { role } = useRole();
  const { errors, warnings } = usePublishChecks();
  const [open, setOpen] = React.useState(false);
  const [confirm, setConfirm] = React.useState<null | "unpublish" | "revert">(null);
  const [note, setNote] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const by = role.persona.name;
  const live = status.state === "published";

  const doPublish = () => {
    if (errors.length) return;
    setBusy(true);
    setTimeout(() => { publishSite(by, note); setBusy(false); setOpen(false); setNote(""); toast.success("Website published", { description: "Visitors now see the latest version at /site." }); }, 700);
  };
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <ToolButton variant="primary" icon={Upload} onClick={() => setOpen(true)} disabled={live && !dirty}>{live ? (dirty ? "Publish changes" : "Up to date") : "Publish website"}</ToolButton>
        {live && <ToolButton icon={EyeOff} onClick={() => setConfirm("unpublish")}>{compact ? "Unpublish" : "Unpublish website"}</ToolButton>}
        {dirty && <ToolButton icon={RotateCcw} onClick={() => setConfirm("revert")}>Discard draft changes</ToolButton>}
      </div>
      <Dialog open={open} onOpenChange={(o) => !busy && setOpen(o)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Publish website</DialogTitle><DialogDescription>A snapshot of the current draft becomes the live site. Simulated: no servers are involved.</DialogDescription></DialogHeader>
          <div className="space-y-3 text-[13px]">
            {errors.map((e) => <div key={e} role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-destructive">✕ {e}</div>)}
            {warnings.map((w) => <div key={w} className="rounded-lg border border-warning/40 bg-warning/10 px-3 py-2">! {w}</div>)}
            {errors.length === 0 && warnings.length === 0 && <div className="rounded-lg border border-success/30 bg-success/10 px-3 py-2">✓ All pre-publish checks passed.</div>}
            <div><label htmlFor="pub-note" className="text-[12px] font-medium">Release note (optional)</label><Textarea id="pub-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What changed?" className="mt-1 text-[13px]" /></div>
          </div>
          <div className="flex justify-end gap-2"><ToolButton onClick={() => setOpen(false)} disabled={busy}>Cancel</ToolButton><ToolButton variant="primary" icon={Globe} onClick={doPublish} disabled={busy || errors.length > 0}>{busy ? "Publishing…" : "Publish now"}</ToolButton></div>
        </DialogContent>
      </Dialog>
      <AlertDialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>{confirm === "unpublish" ? "Unpublish the website?" : "Discard draft changes?"}</AlertDialogTitle><AlertDialogDescription>{confirm === "unpublish" ? "Visitors will see a “not published” page until you publish again. Your draft is kept." : `Your draft will be reset to the version published ${formatDateTime(status.publishedAt)}. This cannot be undone.`}</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => { if (confirm === "unpublish") { unpublishSite(by); toast.success("Website unpublished"); } else { revertDraft(by); toast.success("Draft reverted to the published version"); } setConfirm(null); }}>{confirm === "unpublish" ? "Unpublish" : "Discard changes"}</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
