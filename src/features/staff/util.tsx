export function SubjectsNone({ v }: { v: string }) {
  return v ? <span className="line-clamp-1 max-w-[180px]">{v}</span> : <span className="text-muted-foreground">—</span>;
}
