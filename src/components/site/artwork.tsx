"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Flat, geometric campus illustrations used in place of photographs so the demo
 * works offline. Colours come from the active site theme via CSS variables.
 */
export type ArtKind = "campus" | "lab" | "library" | "stage" | "sports" | "garden" | "classroom" | "doc" | string;

const P = "var(--s-primary)";
const A = "var(--s-accent)";

export function Artwork({ kind = "campus", className, rounded = "rounded-[var(--s-radius)]" }: { kind?: ArtKind; className?: string; rounded?: string }) {
  return (
    <svg viewBox="0 0 400 260" role="img" aria-label={`${kind} illustration`} preserveAspectRatio="xMidYMid slice" className={cn("h-full w-full", rounded, className)}>
      <rect width="400" height="260" fill="color-mix(in srgb, var(--s-primary) 9%, var(--s-tint))" />
      {kind === "campus" && (
        <g>
          <circle cx="318" cy="62" r="30" fill={A} opacity="0.9" />
          <path d="M0 200 Q100 170 200 195 T400 185 V260 H0Z" fill={P} opacity="0.12" />
          <rect x="60" y="110" width="280" height="110" fill={P} />
          <polygon points="200,60 130,110 270,110" fill={P} />
          <rect x="170" y="150" width="60" height="70" rx="30" fill="var(--s-tint)" />
          {[80, 110, 260, 290].map((x) => <rect key={x} x={x} y="130" width="18" height="26" rx="2" fill="var(--s-tint)" opacity="0.9" />)}
          {[80, 110, 260, 290].map((x) => <rect key={x + 1} x={x} y="170" width="18" height="26" rx="2" fill="var(--s-tint)" opacity="0.9" />)}
          <rect x="196" y="40" width="2" height="26" fill={P} /><polygon points="198,40 218,46 198,52" fill={A} />
          <rect x="0" y="220" width="400" height="40" fill={P} opacity="0.2" />
          {[30, 360].map((x) => <g key={x}><rect x={x - 3} y="190" width="6" height="34" fill={P} opacity="0.6" /><circle cx={x} cy="182" r="20" fill={P} opacity="0.5" /></g>)}
        </g>
      )}
      {kind === "lab" && (
        <g>
          <rect x="0" y="190" width="400" height="70" fill={P} opacity="0.2" />
          <rect x="40" y="170" width="320" height="16" rx="4" fill={P} />
          <path d="M110 170 V120 L90 90 H150 L130 120 V170Z" fill={A} opacity="0.85" />
          <rect x="95" y="84" width="50" height="8" rx="3" fill={P} />
          <circle cx="220" cy="140" r="26" fill="none" stroke={P} strokeWidth="6" /><rect x="212" y="100" width="16" height="16" fill={P} />
          <path d="M280 170 V110 H310 V170Z" fill={P} opacity="0.7" /><rect x="278" y="104" width="34" height="8" rx="2" fill={P} />
          <circle cx="330" cy="60" r="8" fill={A} /><circle cx="70" cy="50" r="5" fill={A} opacity="0.7" /><circle cx="180" cy="40" r="3" fill={P} />
        </g>
      )}
      {kind === "library" && (
        <g>
          {[0, 1, 2].map((r) => <g key={r}><rect x="30" y={40 + r * 62} width="340" height="8" fill={P} />{Array.from({ length: 16 }).map((_, i) => <rect key={i} x={36 + i * 21} y={8 + r * 62 + (i % 3) * 3} width="14" height={32 - (i % 3) * 3} fill={i % 4 === 0 ? A : P} opacity={0.5 + (i % 5) * 0.1} />)}</g>)}
          <rect x="150" y="212" width="100" height="10" rx="3" fill={P} /><rect x="160" y="222" width="8" height="26" fill={P} /><rect x="232" y="222" width="8" height="26" fill={P} />
        </g>
      )}
      {kind === "stage" && (
        <g>
          <rect x="0" y="0" width="60" height="200" fill={P} /><rect x="340" y="0" width="60" height="200" fill={P} />
          <path d="M60 0 Q200 60 340 0 V20 Q200 80 60 20Z" fill={A} /><rect x="0" y="200" width="400" height="60" fill={P} opacity="0.35" />
          <polygon points="200,30 150,200 250,200" fill={A} opacity="0.18" />
          {[170, 200, 230].map((x, i) => <g key={x}><circle cx={x} cy="150" r="9" fill={P} /><rect x={x - 8} y="160" width="16" height="34" rx="6" fill={i === 1 ? A : P} /></g>)}
        </g>
      )}
      {kind === "sports" && (
        <g>
          <rect x="0" y="150" width="400" height="110" fill={P} opacity="0.3" />
          <ellipse cx="200" cy="205" rx="170" ry="40" fill="none" stroke="var(--s-tint)" strokeWidth="4" /><line x1="200" y1="165" x2="200" y2="245" stroke="var(--s-tint)" strokeWidth="4" />
          <circle cx="200" cy="205" r="14" fill="none" stroke="var(--s-tint)" strokeWidth="4" />
          <circle cx="90" cy="70" r="26" fill={A} /><path d="M64 70 H116 M90 44 V96" stroke="var(--s-tint)" strokeWidth="3" /><circle cx="320" cy="90" r="16" fill={P} />
          <rect x="30" y="110" width="6" height="60" fill={P} /><rect x="30" y="110" width="60" height="6" fill={P} /><rect x="364" y="110" width="6" height="60" fill={P} />
        </g>
      )}
      {kind === "garden" && (
        <g>
          <circle cx="70" cy="60" r="28" fill={A} /><rect x="0" y="190" width="400" height="70" fill={P} opacity="0.3" />
          {[80, 170, 260, 340].map((x, i) => <g key={x}><rect x={x - 4} y="140" width="8" height="70" fill={P} opacity="0.7" /><circle cx={x} cy={125 - i * 4} r={30 + (i % 2) * 8} fill={P} opacity={0.55 + i * 0.08} /></g>)}
          {[40, 120, 210, 300, 370].map((x, i) => <circle key={x} cx={x} cy={228 + (i % 2) * 6} r="6" fill={i % 2 ? A : "var(--s-tint)"} />)}
        </g>
      )}
      {kind === "classroom" && (
        <g>
          <rect x="60" y="30" width="280" height="110" rx="6" fill={P} /><rect x="72" y="42" width="256" height="86" rx="3" fill="var(--s-tint)" opacity="0.92" />
          <path d="M90 100 L130 70 L170 95 L210 60 L250 90" fill="none" stroke={A} strokeWidth="5" strokeLinecap="round" /><rect x="190" y="148" width="20" height="6" fill={P} />
          {[60, 150, 240].map((x) => <g key={x}><rect x={x} y="185" width="70" height="8" rx="2" fill={P} /><rect x={x + 8} y="193" width="6" height="40" fill={P} /><rect x={x + 56} y="193" width="6" height="40" fill={P} /></g>)}
          <circle cx="350" cy="190" r="12" fill={A} />
        </g>
      )}
      {kind === "doc" && (
        <g><rect x="130" y="40" width="140" height="180" rx="8" fill="var(--s-tint)" stroke={P} strokeWidth="5" /><rect x="152" y="70" width="96" height="8" rx="3" fill={P} /><rect x="152" y="96" width="96" height="6" rx="3" fill={P} opacity="0.5" /><rect x="152" y="114" width="70" height="6" rx="3" fill={P} opacity="0.5" /><rect x="152" y="150" width="96" height="40" rx="4" fill={A} opacity="0.8" /></g>
      )}
    </svg>
  );
}

/** An image with an artwork fallback. Accepts data/http(s) URLs and site-relative paths such as /site/library.jpg. */
export function SiteImage({ src, art, className, alt, eager = false, pos }: { src?: string; art: ArtKind; className?: string; alt: string; eager?: boolean; pos?: string }) {
  const [failed, setFailed] = React.useState(false);
  if (src && !failed && /^(data:image|https?:|\/)/.test(src)) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" onError={() => setFailed(true)} style={pos ? { objectPosition: pos } : undefined} className={cn("h-full w-full rounded-[var(--s-radius)] object-cover", className)} />;
  }
  return <Artwork kind={art} className={className} />;
}
