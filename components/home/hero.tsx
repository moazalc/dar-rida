"use client";

import { useEffect, useRef } from "react";
import Link from "@/components/locale-link";
import { HeroVideo } from "@/components/home/hero-video";
import { gsap } from "@/lib/motion";

type Copy = { eyebrow: string; title: string; shopCollection: string; atelierEyebrow: string; atelierLine: string };

/**
 * The atelier film filling the screen under the see-through header, a quiet
 * headline set low and one way in.
 * Scrolling holds the hero under the header while the film closes into a
 * framed window with ivory around it and a line beneath, like the first page
 * of a book. Reduced motion: the hero stays as it is and scrolls away.
 */
export function Hero({ t }: { t: Copy }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add({ wide: "(min-width: 768px)", motion: "(prefers-reduced-motion: no-preference)" }, (ctx) => {
      const { wide, motion } = ctx.conditions as { wide: boolean; motion: boolean };
      if (!motion) return;
      const frame = el.querySelector("[data-frame]");
      gsap
        .timeline({ scrollTrigger: { trigger: el, start: "top top", end: "+=90%", pin: true, scrub: 0.8, invalidateOnRefresh: true } })
        .fromTo(
          frame,
          { clipPath: "inset(0% 0% 0% 0% round 0px)" },
          { clipPath: wide ? "inset(8% 16% 27% 16% round 10px)" : "inset(8% 5% 34% 5% round 10px)", ease: "power1.inOut", duration: 1 },
          0,
        )
        .to(el.querySelector("[data-copy]"), { autoAlpha: 0, y: -50, ease: "power1.in", duration: 0.35 }, 0)
        .fromTo(el.querySelector("[data-video]"), { scale: 1 }, { scale: 1.12, ease: "none", duration: 1 }, 0)
        .fromTo(el.querySelector("[data-caption]"), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, ease: "power2.out", duration: 0.3 }, 0.65);
    });
    return () => mm.revert();
  }, []);

  return (
    // GSAP pins the section and wraps it in a spacer React doesn't know about; this div is what
    // React removes on leaving the page, so the spacer goes with it.
    <div>
      <section ref={root} data-hero className="relative h-svh min-h-[560px] w-full overflow-hidden bg-background">
      <div data-frame className="absolute inset-0 overflow-hidden bg-espresso">
        <div data-video className="absolute inset-0">
          <HeroVideo className="absolute inset-0 opacity-80" />
        </div>
        {/* Darken the top for the header and the bottom for the copy. */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(20_17_15/0.55)_0%,transparent_28%,transparent_50%,rgb(20_17_15/0.8)_100%)]" />

        {/* Type scales with the screen: the title takes the smaller of 7% of the width and 12.5% of the height. */}
        <div data-copy className="pointer-events-none relative flex h-full items-end px-4 pb-[clamp(3rem,9svh,7rem)] text-primary-foreground md:px-10 xl:px-18 2xl:px-24">
          <div>
            <p className="text-[clamp(0.72rem,0.55rem+0.35vw,1.05rem)] tracking-[0.3em] text-primary-foreground/80 uppercase">{t.eyebrow}</p>
            <h1 className="mt-[clamp(0.9rem,2svh,1.75rem)] font-heading text-[clamp(2.6rem,min(7vw,12.5svh),11rem)] leading-[0.98] font-light whitespace-pre-line">{t.title}</h1>
            <Link
              href="/collection"
              className="pointer-events-auto mt-[clamp(1.75rem,4.5svh,3.5rem)] inline-block border-b border-primary-foreground pb-1.5 text-[clamp(0.85rem,0.7rem+0.3vw,1.2rem)] tracking-[0.14em] uppercase transition-opacity hover:opacity-70"
            >
              {t.shopCollection}
            </Link>
          </div>
        </div>
      </div>

      {/* Shown once the film has closed into its frame (hidden until then by the scene). */}
      <div data-caption className="invisible absolute inset-x-0 top-[calc(66%+1.25rem)] px-4 text-center opacity-0 md:top-[calc(73%+1.5rem)]">
        <p className="text-caption tracking-[0.28em] text-gold uppercase">{t.atelierEyebrow}</p>
        <p className="mx-auto mt-2 max-w-[34ch] font-heading text-[clamp(1.4rem,1rem+1vw,2.4rem)] leading-tight font-light text-balance">{t.atelierLine}</p>
      </div>
      </section>
    </div>
  );
}
