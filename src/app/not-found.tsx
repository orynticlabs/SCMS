import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center px-6">
      <div className="max-w-sm text-center">
        <div className="num text-[44px] font-semibold tracking-tight">404</div>
        <p className="mt-1 text-[14px] font-semibold">This page doesn&apos;t exist</p>
        <p className="mt-1 text-[13px] text-muted-foreground">The link may be outdated, or your current demo role may not include this module.</p>
        <Link href="/" className="mt-5 inline-flex h-9 items-center rounded-lg bg-foreground px-4 text-[12.5px] font-medium text-background hover:opacity-90">Back to product home</Link>
      </div>
    </div>
  );
}
