"use client";

import { useEffect, useRef } from "react";
import { gsap, isRtl } from "@/lib/motion";

type Copy = { wordStart: string; wordEnd: string; eyebrow: string; title: string };

/** The window's shape (public/media/arch-mask.svg, viewBox 100 × 150). Swap for the logo once its vector arrives. */
const MASK = "/media/arch-mask.svg";
const RATIO = 1.5;
/** Where the zoom aims inside the shape, so the solid body (not the curve) ends up filling the screen. */
const FOCUS = { x: 0.5, y: 0.62 };

/**
 * "The Rida [arch] collection" on ivory. The arch is a window onto crystals
 * being set by hand; scrolling pushes the two words out and flies through the
 * window until the film fills the screen and the collection's title arrives.
 * Reduced motion: the film and title are shown open, without the flight.
 */
export function CollectionReveal({ t }: { t: Copy }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const sec = root.current;
    if (!sec) return;
    const win = sec.querySelector<HTMLElement>("[data-win]")!;
    const gap = sec.querySelector<HTMLElement>("[data-gap]")!;
    const video = win.querySelector("video");
    const st = { t: 0 };

    const startSize = () => (innerWidth < 768 ? innerWidth * 0.42 : Math.min(innerWidth * 0.17, 280));
    // Large enough that the arch's straight body (below its curve, which ends a third of
    // the way down) covers the whole section around the focus point.
    const endSize = () => Math.max(sec.clientWidth, sec.clientHeight / (2 * (FOCUS.y - 1 / 3) * RATIO)) * 1.15;

    const apply = () => {
      const s0 = startSize();
      const S = s0 * Math.pow(endSize() / s0, st.t);
      const H = S * RATIO;
      const g = gap.getBoundingClientRect();
      const r = sec.getBoundingClientRect();
      // From the centre of the gap between the words to the centre of the section.
      const cx = g.left + g.width / 2 - r.left + (r.width / 2 - (g.left + g.width / 2 - r.left)) * st.t;
      const cy = g.top + g.height / 2 - r.top + (r.height / 2 - (g.top + g.height / 2 - r.top)) * st.t;
      const fy = 0.5 + (FOCUS.y - 0.5) * Math.min(1, st.t * 1.6);
      const x = cx - FOCUS.x * S;
      const y = cy - fy * H;
      win.style.setProperty("-webkit-mask-size", `${S}px ${H}px`);
      win.style.maskSize = `${S}px ${H}px`;
      win.style.setProperty("-webkit-mask-position", `${x}px ${y}px`);
      win.style.maskPosition = `${x}px ${y}px`;
    };
    const size = () => {
      sec.style.setProperty("--arch-w", `${startSize()}px`);
      apply();
    };

    // The loop only plays while the section is near the screen.
    const io = new IntersectionObserver(([e]) => {
      if (!video) return;
      if (e?.isIntersecting) void video.play().catch(() => {});
      else video.pause();
    });
    io.observe(sec);

    const mm = gsap.matchMedia();
    mm.add({ motion: "(prefers-reduced-motion: no-preference)" }, (ctx) => {
      size();
      const { motion } = ctx.conditions as { motion: boolean };
      if (!motion) {
        st.t = 1;
        apply();
        gsap.set(sec.querySelector("[data-words]"), { autoAlpha: 0 });
        gsap.set(sec.querySelectorAll("[data-shade], [data-copy]"), { autoAlpha: 1 });
        video?.pause();
        return;
      }
      const side = isRtl() ? -1 : 1;
      const exit = (el: HTMLElement | null, dir: number) => () => {
        if (!el) return 0;
        const b = el.getBoundingClientRect();
        const x0 = Number(gsap.getProperty(el, "x")) || 0;
        return dir < 0 ? -(b.right - x0 + 40) : innerWidth - (b.left - x0) + 40;
      };
      const first = sec.querySelector<HTMLElement>("[data-word='start']");
      const last = sec.querySelector<HTMLElement>("[data-word='end']");
      gsap
        .timeline({
          scrollTrigger: {
            trigger: sec,
            start: "top top",
            end: () => `+=${innerHeight * 2.2}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            onRefresh: size,
          },
        })
        .to(st, { t: 1, duration: 0.7, ease: "power1.inOut", onUpdate: apply }, 0)
        .to(first, { x: exit(first, -side), duration: 0.4, ease: "power2.in" }, 0)
        .to(last, { x: exit(last, side), duration: 0.4, ease: "power2.in" }, 0)
        .fromTo(win.firstElementChild, { scale: 1.3 }, { scale: 1, duration: 0.8, ease: "none" }, 0)
        .to(sec.querySelector("[data-shade]"), { autoAlpha: 1, duration: 0.14 }, 0.66)
        .fromTo(sec.querySelector("[data-copy]"), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.16 }, 0.74)
        .to({}, { duration: 0.12 });
    });

    window.addEventListener("resize", size);
    if (document.fonts) void document.fonts.ready.then(size);
    return () => {
      window.removeEventListener("resize", size);
      io.disconnect();
      mm.revert();
    };
  }, []);

  return (
    // GSAP pins the section and wraps it in a spacer React doesn't know about; this div is what
    // React removes on leaving the page, so the spacer goes with it.
    <div>
      <section ref={root} aria-labelledby="collection-reveal-title" className="relative h-svh min-h-[520px] overflow-hidden bg-background">
      <div
        data-win
        aria-hidden="true"
        className="absolute inset-0 z-[1] overflow-hidden bg-espresso [mask-repeat:no-repeat] [-webkit-mask-repeat:no-repeat]"
        style={{ maskImage: `url(${MASK})`, WebkitMaskImage: `url(${MASK})`, maskSize: "0 0", WebkitMaskSize: "0 0" }}
        onContextMenu={(e) => e.preventDefault()}
      >
        <div className="absolute inset-0">
          {/* Crystals set one by one: a loop from the atelier film. */}
          <video
            className="pointer-events-none size-full object-cover"
            src="/film/crystals.mp4"
            poster="/media/crystals.jpg"
            muted
            loop
            playsInline
            preload="metadata"
            controlsList="nodownload noremoteplayback noplaybackrate"
            disablePictureInPicture
            disableRemotePlayback
            tabIndex={-1}
          />
        </div>
      </div>

      <div
        data-words
        aria-hidden="true"
        className="relative z-[2] flex h-full flex-col items-center justify-center gap-4 font-heading text-[clamp(2.6rem,7.4vw,7.5rem)] leading-none font-light whitespace-nowrap md:flex-row md:gap-[clamp(14px,2vw,30px)]"
      >
        <span data-word="start" className="inline-block">
          {t.wordStart}
        </span>
        <span data-gap className="block h-[calc(var(--arch-w,42vw)*1.5+1.5rem)] w-px flex-none md:h-px md:w-[calc(var(--arch-w,17vw)+clamp(40px,5vw,96px))]" />
        <span data-word="end" className="inline-block italic">
          {t.wordEnd}
        </span>
      </div>

      <div data-shade aria-hidden="true" className="invisible absolute inset-0 z-[3] bg-[linear-gradient(180deg,rgb(20_17_15/0.1)_30%,rgb(20_17_15/0.85))] opacity-0" />
      <div data-copy className="invisible absolute inset-x-0 bottom-0 z-[4] px-4 pb-12 text-ivory opacity-0 md:px-10 md:pb-16 xl:px-18">
        <p className="text-caption tracking-[0.28em] text-gold-soft uppercase">{t.eyebrow}</p>
        <h2 id="collection-reveal-title" className="mt-4 max-w-4xl font-heading text-5xl leading-[1.02] font-light whitespace-pre-line md:text-7xl xl:text-8xl">
          {t.title}
        </h2>
      </div>
      </section>
    </div>
  );
}
