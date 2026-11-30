"use client";

import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import Link from "@/components/locale-link";
import { Placeholder } from "@/components/placeholder";
import { gsap, isRtl } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Model = { code: string; name: string; nameAlt: string; nameAltLang: string; cut: string; body: string };

/** Four frames per design, each a different shape so the walk past them has rhythm. */
const FRAMES = [
  "h-[74%] aspect-[4/5] self-center",
  "h-[56%] aspect-[3/2] self-end mb-[6%]",
  "h-[82%] aspect-[3/4] self-center",
  "h-[50%] aspect-square self-start mt-[5%]",
];

/**
 * One design, shown like a runway: the page holds while the design's name and
 * four photographs travel past, the photos drifting slightly inside their
 * frames. Each design gets its own scene, alternating dark and ivory rooms.
 * Reduced motion: a plain sideways row she can swipe or scroll.
 *
 * The photos are placeholders until the shoot; each says which shot it wants.
 */
export function RidaShow({
  model,
  slug,
  index,
  total,
  shots,
  photos,
  view,
  dark,
}: {
  model: Model;
  slug: string;
  index: number;
  total: number;
  shots: string[];
  photos?: (string | undefined)[];
  view: string;
  dark: boolean;
}) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const sec = root.current;
    if (!sec) return;
    const track = sec.querySelector<HTMLElement>("[data-track]")!;
    const bar = sec.querySelector<HTMLElement>("[data-bar]")!;
    const mm = gsap.matchMedia();
    mm.add({ motion: "(prefers-reduced-motion: no-preference)" }, (ctx) => {
      const { motion } = ctx.conditions as { motion: boolean };
      if (!motion) return;
      const dir = isRtl() ? 1 : -1;
      const distance = () => Math.max(0, track.scrollWidth - sec.clientWidth);
      const slide = gsap.to(track, {
        x: () => dir * distance(),
        ease: "none",
        scrollTrigger: {
          trigger: sec,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onUpdate: (s) => (bar.style.transform = `scaleX(${s.progress})`),
        },
      });
      // Each photo drifts inside its frame as it crosses the screen.
      sec.querySelectorAll<HTMLElement>("[data-drift]").forEach((img) => {
        gsap.fromTo(
          img,
          { xPercent: 7 * -dir },
          { xPercent: -7 * -dir, ease: "none", scrollTrigger: { trigger: img.parentElement, containerAnimation: slide, start: "left right", end: "right left", scrub: true } },
        );
      });
      // The name rises in as the scene arrives.
      gsap.from(sec.querySelectorAll("[data-rise]"), {
        yPercent: 110,
        duration: 1.1,
        ease: "power3.out",
        stagger: 0.08,
        scrollTrigger: { trigger: sec, start: "top 55%", once: true },
      });
    });
    return () => mm.revert();
  }, []);

  const n = String(index + 1).padStart(2, "0");
  const of = String(total).padStart(2, "0");

  return (
    // GSAP pins the section and wraps it in a spacer React doesn't know about; this div is what
    // React removes on leaving the page, so the spacer goes with it.
    <div>
      <section
        ref={root}
      data-ground={dark ? "dark" : undefined}
      aria-labelledby={`show-${slug}`}
      className={cn("relative h-svh min-h-[560px] overflow-hidden", dark ? "bg-espresso text-ivory" : "bg-background text-foreground")}
    >
      <div
        data-track
        className="flex h-full w-max items-stretch gap-[6vw] ps-4 pe-[12vw] motion-reduce:w-full motion-reduce:snap-x motion-reduce:snap-mandatory motion-reduce:overflow-x-auto md:ps-10 xl:ps-18"
      >
        <div className="flex w-[min(34rem,84vw)] shrink-0 snap-start flex-col justify-center py-10">
          <p aria-hidden="true" className={cn("font-heading text-xl italic", dark ? "text-gold-soft" : "text-gold")}>
            <span dir="ltr">
              {n} / {of}
            </span>
          </p>
          <h2 id={`show-${slug}`} dir="ltr" className="mt-3 overflow-hidden pb-2 font-heading text-[clamp(4.5rem,11vw,10.5rem)] leading-[0.9] font-light whitespace-nowrap">
            <span data-rise className="inline-block">
              {model.code}
            </span>
          </h2>
          <p className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 overflow-hidden font-heading text-3xl">
            <span data-rise className="inline-block">
              {model.name}
            </span>
            <span data-rise lang={model.nameAltLang} className={cn("inline-block text-2xl", dark ? "text-ivory/60" : "text-foreground/60")}>
              {model.nameAlt}
            </span>
          </p>
          <p className={cn("mt-6 max-w-md leading-relaxed", dark ? "text-ivory/75" : "text-foreground/75")}>{model.body}</p>
          <p className={cn("mt-6 border-t pt-3 text-xs tracking-[0.18em] uppercase", dark ? "border-ivory/20 text-ivory/70" : "border-champagne text-foreground/70")}>
            {model.cut}
          </p>
          <Link
            href={`/collection/${slug}`}
            className={cn(
              "group mt-8 inline-flex min-h-12 items-center gap-3 self-start rounded-full px-7 text-sm font-medium tracking-[0.16em] uppercase transition-colors",
              dark ? "bg-ivory text-espresso hover:bg-gold-soft" : "bg-espresso text-ivory hover:bg-charcoal",
            )}
          >
            {view}
            <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1 rtl:-scale-x-100" />
          </Link>
        </div>

        {FRAMES.map((frame, i) => (
          <figure key={frame} className={cn("relative shrink-0 snap-center overflow-hidden", frame)}>
            <div data-drift className="absolute inset-y-0 -inset-x-[10%]">
              <Placeholder
                label={`${model.code} · ${shots[i] ?? ""}`}
                src={photos?.[i]}
                sizes="(min-width: 768px) 45vw, 90vw"
                tone={dark ? "dark" : "light"}
                className="size-full"
              />
            </div>
            <figcaption className="absolute start-3 top-3 bg-background/90 px-2.5 py-1 text-[0.65rem] tracking-[0.2em] text-foreground uppercase">
              {shots[i]}
            </figcaption>
          </figure>
        ))}
      </div>

      {/* How far along this design she is. */}
      <div aria-hidden="true" className={cn("absolute inset-x-4 bottom-6 h-px md:inset-x-10 xl:inset-x-18", dark ? "bg-ivory/15" : "bg-foreground/15")}>
        <div data-bar className={cn("h-full origin-left scale-x-0 rtl:origin-right", dark ? "bg-gold-soft" : "bg-gold")} />
      </div>
      </section>
    </div>
  );
}
