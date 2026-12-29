"use client";

import { InitialAvatar } from "@/components/erp/primitives";
import { hash01 } from "@/data/seed-utils";
import type { Student } from "@/data/people";

function PseudoQr({ seed, size = 56 }: { seed: string; size?: number }) {
  const n = 11;
  const cells: boolean[] = [];
  for (let i = 0; i < n * n; i++) cells.push(hash01(seed + i) > 0.5);
  const finder = (x: number, y: number) => (x < 3 && y < 3) || (x > n - 4 && y < 3) || (x < 3 && y > n - 4);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${n} ${n}`} aria-label="QR code" shapeRendering="crispEdges">
      <rect width={n} height={n} fill="#fff" />
      {cells.map((c, i) => { const x = i % n, y = Math.floor(i / n); return (c || finder(x, y)) ? <rect key={i} x={x} y={y} width={1} height={1} fill="#111" /> : null; })}
    </svg>
  );
}

export function StudentIdCard({ s, institution = "Meridian Valley International School" }: { s: Student; institution?: string }) {
  return (
    <div className="print-area w-[300px] overflow-hidden rounded-2xl border border-border bg-white text-[#111] shadow-card">
      <div className="flex items-center gap-2 bg-[#1b2a6b] px-4 py-2.5 text-white">
        <div className="grid h-7 w-7 place-items-center rounded-md bg-white/15 text-[11px] font-bold">MV</div>
        <div className="min-w-0"><div className="truncate text-[11.5px] font-semibold leading-tight">{institution}</div><div className="text-[9px] opacity-80">CBSE Affiliation 2730412 · Dwarka, New Delhi</div></div>
      </div>
      <div className="flex gap-3 p-4">
        <InitialAvatar name={s.name} size={72} className="rounded-xl" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[15px] font-bold leading-tight">{s.name}</div>
          <div className="mt-0.5 text-[11.5px] font-medium text-[#1b2a6b]">Class {s.classKey.replace("Class ", "")}{s.stream ? ` · ${s.stream}` : ""}</div>
          <dl className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 text-[10px]">
            <div><dt className="text-[#777]">Adm. No</dt><dd className="font-semibold">{s.admissionNo}</dd></div>
            <div><dt className="text-[#777]">Roll</dt><dd className="font-semibold">{s.rollNo}</dd></div>
            <div><dt className="text-[#777]">DOB</dt><dd className="font-semibold">{s.dob.split("-").reverse().join("/")}</dd></div>
            <div><dt className="text-[#777]">Blood</dt><dd className="font-semibold">{s.bloodGroup}</dd></div>
          </dl>
        </div>
      </div>
      <div className="flex items-end justify-between border-t border-dashed border-[#ddd] px-4 py-2.5">
        <div className="text-[9.5px] leading-snug text-[#555]"><div>Guardian: {s.phone}</div><div>Valid: 2026-27 · {s.house} House</div></div>
        <PseudoQr seed={s.id} />
      </div>
    </div>
  );
}
