"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "@/components/locale-link";
import { RidaDrawing, ridaModels, type RidaModel } from "@/components/drawings/rida-drawings";
import { gsap } from "@/lib/motion";

export type HomeReview = {
  id: number;
  body: string;
  name: string;
  rating: number;
  /** "Verified buyer · November 2026", formatted on the server. */
  meta: string;
  design: { name: string; slug: string; code: string | null } | null;
  photo: { url: string } | null;
};

type Copy = {
  eyebrow: string;
  title: string;
  stars: string;
  choose: string;
  item: string;
  prev: string;
  next: string;
  pause: string;
  play: string;
};

const DWELL = 8;

const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeReduce = (cb: () => void) => {
  const mq = window.matchMedia(REDUCE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/** A slender five-point star: long points, small heart, so it reads as a mark, not an icon. */
function Star({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[0.7rem]">
      <path
        d="M12 1.5l2.45 7.6h7.95l-6.43 4.68 2.45 7.62L12 16.7l-6.42 4.7 2.45-7.62L1.6 9.1h7.95z"
        className={filled ? "fill-current" : "fill-none stroke-current"}
        strokeWidth={1}
      />
    </svg>
  );
}

/**
 * Approved reviews on Home, one large quote at a time on the ivory ground. The
 * words drift in, then a line fills while it waits before moving on; hovering
 * or focusing holds it, and there is a pause button. Under the quote: her
 * first name, the stars, the month, and the design she ordered.
 * Reduced motion: no drifting and no moving on by itself.
 */
export function HomeReviews({ reviews, t }: { reviews: HomeReview[]; t: Copy }) {
  const root = useRef<HTMLElement>(null);
  const quote = useRef<HTMLDivElement>(null);
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
  const timer = useRef<gsap.core.Tween | null>(null);
  const [index, setIndex] = useState(0);
  const reduce = useSyncExternalStore(subscribeReduce, () => window.matchMedia(REDUCE).matches, () => true);
  const motion = !reduce;
  const [pausedByHand, setPaused] = useState(false);
  const paused = pausedByHand || reduce;
  const [inView, setInView] = useState(false);
  const held = useRef(false);
  const many = reviews.length > 1;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(!!e?.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = useCallback((n: number) => setIndex((n + reviews.length) % reviews.length), [reviews.length]);

  // The words of the new quote drift in.
  useEffect(() => {
    if (!motion || !quote.current) return;
    const words = quote.current.querySelectorAll("[data-w]");
    const tween = gsap.from(words, { autoAlpha: 0, y: "0.45em", filter: "blur(6px)", duration: 0.8, stagger: 0.022, ease: "power3.out" });
    const rest = gsap.from(quote.current.querySelectorAll("[data-after]"), { autoAlpha: 0, y: 10, duration: 0.6, stagger: 0.06, delay: 0.25, ease: "power2.out" });
    return () => {
      tween.revert();
      rest.revert();
    };
  }, [index, motion]);

  // The waiting line under the current review; moves on when it fills.
  useEffect(() => {
    fills.current.forEach((f, j) => f && gsap.set(f, { scaleX: j < index ? 1 : 0 }));
    timer.current?.kill();
    timer.current = null;
    const f = fills.current[index];
    if (!many || !f || paused || !inView) return;
    timer.current = gsap.fromTo(f, { scaleX: 0 }, { scaleX: 1, duration: DWELL, ease: "none", onComplete: () => go(index + 1) });
    if (held.current) timer.current.pause();
    return () => {
      timer.current?.kill();
    };
  }, [index, paused, inView, many, go]);

  const hold = (on: boolean) => {
    held.current = on;
    if (on) timer.current?.pause();
    else timer.current?.resume();
  };

  const r = reviews[index]!;
  const model = r.design && (ridaModels as readonly string[]).includes(r.design.slug) ? (r.design.slug as RidaModel) : null;
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <section
      ref={root}
      aria-labelledby="home-reviews-title"
      aria-roledescription="carousel"
      className="overflow-hidden bg-background"
      onPointerEnter={() => hold(true)}
      onPointerLeave={() => hold(false)}
      onFocus={() => hold(true)}
      onBlur={() => hold(false)}
    >
      <div className="mx-auto grid max-w-[90rem] gap-x-[clamp(2rem,6vw,7.5rem)] gap-y-10 px-4 py-[clamp(5.5rem,14vh,9.5rem)] md:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.6fr)] xl:px-18">
        <div className="contents lg:flex lg:flex-col lg:justify-between lg:gap-10">
          <div>
            <p className="text-caption tracking-[0.28em] text-gold uppercase">{t.eyebrow}</p>
            <h2 id="home-reviews-title" className="mt-4 font-heading text-[clamp(2.1rem,3.4vw,3.25rem)] leading-[1.05] font-light text-balance">
              {t.title}
            </h2>
          </div>

          {many && (
            <div className="order-3 grid gap-4 lg:order-none">
              <div role="group" aria-label={t.choose} className="grid grid-cols-[repeat(var(--n),minmax(0,1fr))] gap-1.5" style={{ "--n": reviews.length } as React.CSSProperties}>
                {reviews.map((rv, j) => (
                  <button
                    key={rv.id}
                    type="button"
                    aria-label={t.item.replace("{n}", String(j + 1)).replace("{total}", String(reviews.length))}
                    aria-current={j === index}
                    onClick={() => j !== index && go(j)}
                    className="relative h-5"
                  >
                    <span className="absolute inset-x-0 top-2 h-px bg-foreground/15" />
                    <span
                      ref={(el) => {
                        fills.current[j] = el;
                      }}
                      className="absolute inset-x-0 top-2 h-px scale-x-0 bg-foreground ltr:origin-left rtl:origin-right"
                    />
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => go(index - 1)} aria-label={t.prev} className="grid size-11 place-items-center rounded-full hover:bg-foreground/5">
                  <svg viewBox="0 0 20 20" aria-hidden="true" className="size-[18px] fill-none stroke-current stroke-[1.2] rtl:-scale-x-100">
                    <path d="M12.5 4.5 7 10l5.5 5.5" />
                  </svg>
                </button>
                <button type="button" onClick={() => go(index + 1)} aria-label={t.next} className="grid size-11 place-items-center rounded-full hover:bg-foreground/5">
                  <svg viewBox="0 0 20 20" aria-hidden="true" className="size-[18px] fill-none stroke-current stroke-[1.2] rtl:-scale-x-100">
                    <path d="M7.5 4.5 13 10l-5.5 5.5" />
                  </svg>
                </button>
                {motion && (
                <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? t.play : t.pause} className="grid size-11 place-items-center rounded-full hover:bg-foreground/5">
                  <svg viewBox="0 0 20 20" aria-hidden="true" className="size-[18px] fill-none stroke-current stroke-[1.2]">
                    {paused ? <path d="M7 5l8 5-8 5z" /> : <path d="M7.5 5v10M12.5 5v10" />}
                  </svg>
                </button>
                )}
                <span aria-hidden="true" className="ms-2 font-heading text-xl tabular-nums">
                  {pad(index + 1)} <span className="text-sm text-foreground/45">/ {pad(reviews.length)}</span>
                </span>
              </div>
            </div>
          )}
        </div>

        <div ref={quote} key={r.id} className="relative order-2 grid min-w-0 content-start gap-11 lg:order-none" aria-live={paused ? "polite" : "off"}>
          <span aria-hidden="true" className="pointer-events-none absolute -start-[0.08em] -top-[0.42em] font-heading text-[clamp(8.75rem,16vw,16rem)] leading-none text-gold opacity-[0.18] select-none">
            “
          </span>
          <blockquote className="relative">
            <p dir="auto" className="min-h-[3.4em] font-heading text-[clamp(1.9rem,3.7vw,3.75rem)] leading-[1.14] font-light text-pretty italic">
              {r.body.split(/\s+/).map((w, j) => (
                <span key={j}>
                  <span data-w className="inline-block">
                    {w}
                  </span>{" "}
                </span>
              ))}
            </p>
          </blockquote>

          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5 border-t border-foreground/15 pt-6">
            <div data-after className="grid gap-1.5">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="text-[1.05rem]">{r.name}</span>
                <span role="img" aria-label={t.stars.replace("{rating}", String(r.rating))} className="inline-flex gap-[3px] text-gold">
                  {[0, 1, 2, 3, 4].map((s) => (
                    <Star key={s} filled={s < Math.round(r.rating)} />
                  ))}
                </span>
              </p>
              <p className="text-small text-foreground/55">{r.meta}</p>
            </div>

            {r.design && (
              <Link data-after href={`/collection/${r.design.slug}`} className="group flex items-center gap-3.5">
                {(model || r.photo) && (
                  <span aria-hidden="true" className="relative grid h-20 w-[3.25rem] place-items-center overflow-hidden bg-[radial-gradient(90%_70%_at_50%_35%,#f6efe2,var(--color-linen))]">
                    {model ? (
                      <RidaDrawing model={model} label="" className="size-full" />
                    ) : (
                      <Image src={r.photo!.url} alt="" fill sizes="52px" className="object-cover" />
                    )}
                  </span>
                )}
                <span className="grid gap-px">
                  {r.design.code && <span className="text-caption tracking-[0.2em] text-foreground/50 uppercase">{r.design.code}</span>}
                  <span className="border-b border-foreground/35 pb-px font-heading text-[1.3rem] transition-colors group-hover:border-foreground">{r.design.name}</span>
                </span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
