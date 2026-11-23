import type { Measurements } from "@/lib/measurements";
import { abayaShape } from "@/lib/signature";
import { cn } from "@/lib/utils";

/**
 * Her abaya, drawn to her numbers: the outline follows her shoulder, bust,
 * waist, hips, length and sleeve, with a gold measuring line at each. Used on
 * the product page, the bag, the order page and (as a still) the email.
 */
export function SignatureDrawing({ measurements, label, className }: { measurements: Measurements; label: string; className?: string }) {
  const s = abayaShape(measurements);
  const d = `M${s.outline.map(([x, y]) => `${x} ${y}`).join(" L")} Z`;
  return (
    <svg role="img" aria-label={label} viewBox="0 0 250 400" className={cn("h-auto w-full", className)}>
      <path d={d} fill="var(--muted)" stroke="var(--charcoal)" strokeWidth="1.6" strokeLinejoin="round" className="signature-outline" />
      <path d={`M125 34 V${s.hem.y}`} stroke="var(--charcoal)" strokeWidth="1" strokeOpacity="0.3" />
      <g stroke="var(--gold)" strokeWidth="1.4" strokeLinecap="round">
        {s.guides.map((g) => (
          <path key={g.key} d={`M${g.from[0]} ${g.from[1]} L${g.to[0]} ${g.to[1]}`} />
        ))}
      </g>
    </svg>
  );
}
