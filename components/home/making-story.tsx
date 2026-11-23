"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "@/components/locale-link";

type Chapter = { numeral: string; title: string; body: string };

const IMAGES = [
  { src: "/media/process-1.jpg", position: "50% 50%" },
  { src: "/media/process-2.jpg", position: "50% 40%" },
  { src: "/media/craft.jpg", position: "50% 50%" },
];

/**
 * The making, on espresso: the photo stays put while three chapters pass, and
 * crossfades to each chapter's photo. Reduced motion: the photo switches
 * without fading and nothing slides. Phones: each chapter carries its own photo.
 * The photos are frames from the house film; the text says what matters, so they are decorative.
 */
export function MakingStory({ eyebrow, title, chapters, cta }: { eyebrow: string; title: string; chapters: Chapter[]; cta: string }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add({ wide: "(min-width: 768px)", motion: "(prefers-reduced-motion: no-preference)" }, (ctx) => {
      const { wide, motion } = ctx.conditions as { wide: boolean; motion: boolean };
      if (!wide) return;
      const photos = gsap.utils.toArray<HTMLElement>("[data-photo]", el);
      const steps = gsap.utils.toArray<HTMLElement>("[data-chapter]", el);
      const show = (i: number) =>
        photos.forEach((p, j) => gsap.to(p, { autoAlpha: j === i ? 1 : 0, scale: j === i ? 1 : 1.04, duration: motion ? 0.9 : 0, ease: "power2.out", overwrite: true }));
      gsap.set(photos, { autoAlpha: 0 });
      gsap.set(photos[0]!, { autoAlpha: 1 });
      steps.forEach((step, i) => {
        ScrollTrigger.create({
          trigger: step,
          start: "top 60%",
          end: "bottom 60%",
          onEnter: () => show(i),
          onEnterBack: () => show(i),
        });
        if (motion) gsap.from(step, { y: 40, autoAlpha: 0, duration: 0.9, ease: "power2.out", scrollTrigger: { trigger: step, start: "top 80%" } });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} data-ground="dark" aria-labelledby="making-title" className="bg-espresso text-ivory">
      <div className="mx-auto grid max-w-[90rem] gap-12 px-4 py-20 md:grid-cols-2 md:gap-16 md:px-10 md:py-28 xl:px-18">
        <div className="hidden md:block">
          <div className="sticky top-24 aspect-[4/5] overflow-hidden">
            {IMAGES.map((img, i) => (
              <div key={img.src} data-photo className={i === 0 ? "absolute inset-0" : "invisible absolute inset-0 opacity-0"}>
                <Image src={img.src} alt="" fill sizes="45vw" className="object-cover" style={{ objectPosition: img.position }} />
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col">
          <p className="text-caption tracking-[0.2em] text-gold-soft uppercase">{eyebrow}</p>
          <h2 id="making-title" className="mt-4 font-heading text-5xl leading-[1.04] font-light whitespace-pre-line md:text-6xl">
            {title}
          </h2>
          <ol className="mt-12 flex flex-col gap-16 md:mt-24 md:gap-[38vh] md:pb-[20vh]">
            {chapters.map((c, i) => (
              <li key={c.title} data-chapter className="flex flex-col gap-4">
                <div className="relative aspect-[4/3] overflow-hidden md:hidden">
                  <Image src={IMAGES[i]!.src} alt="" fill sizes="100vw" className="object-cover" style={{ objectPosition: IMAGES[i]!.position }} />
                </div>
                <span aria-hidden="true" className="font-heading text-h2 text-gold-soft italic">
                  {c.numeral}
                </span>
                <h3 className="font-heading text-h1 font-light">{c.title}</h3>
                <p className="max-w-md text-lg leading-relaxed text-ivory/80">{c.body}</p>
              </li>
            ))}
          </ol>
          <Link href="/how-it-works" className="mt-12 inline-flex min-h-11 items-center self-start border-b border-ivory pb-1 text-sm tracking-[0.16em] uppercase hover:opacity-80">
            {cta}
          </Link>
        </div>
      </div>
    </section>
  );
}
