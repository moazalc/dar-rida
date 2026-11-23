import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { TimelineStep } from "@/lib/orders/timeline";
import { cn } from "@/lib/utils";

/**
 * The order's steps as connected dots: filled when done, ringed when current.
 * Real dates show as they are; estimates read "about …".
 */
export function OrderTimeline({ steps, dict, locale, className }: { steps: TimelineStep[]; dict: Dictionary; locale: string; className?: string }) {
  const t = dict.checkout.timeline;
  const format = new Intl.DateTimeFormat(locale === "ar" ? "ar-AE" : locale, { day: "numeric", month: "long" });

  return (
    <ol className={cn("flex flex-col", className)}>
      {steps.map((s, i) => {
        const last = i === steps.length - 1;
        const when = s.date ? (s.estimate ? t.about.replace("{date}", format.format(new Date(s.date))) : format.format(new Date(s.date))) : null;
        return (
          <li key={s.key} aria-current={s.state === "current" ? "step" : undefined} className="grid grid-cols-[1.25rem_minmax(0,1fr)_auto] gap-x-4">
            <span aria-hidden="true" className="relative flex justify-center">
              <span
                className={cn(
                  "relative z-10 mt-1.5 size-3 rounded-full border",
                  s.state === "done" && "border-charcoal bg-charcoal",
                  s.state === "current" && "border-charcoal bg-background ring-4 ring-gold/25",
                  s.state === "upcoming" && "border-line-strong bg-background",
                )}
              />
              {!last && <span className={cn("absolute top-4.5 bottom-0 w-px", s.state === "done" ? "bg-charcoal" : "bg-champagne")} />}
            </span>
            <span className={cn("flex flex-col pb-7", s.state === "upcoming" && "text-muted-foreground")}>
              <strong className="font-heading text-h3 font-normal">{t[s.key].title}</strong>
              <span className="text-small text-muted-foreground">{t[s.key].body}</span>
            </span>
            <span className="pt-1 text-small whitespace-nowrap text-muted-foreground">{when}</span>
          </li>
        );
      })}
    </ol>
  );
}
