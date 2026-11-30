import { ArrowRight } from "lucide-react";
import Link from "@/components/locale-link";
import { HeroVideo } from "@/components/home/hero-video";
import type { Dictionary } from "@/lib/i18n/dictionaries";

/** Full-bleed atelier film, a quiet headline set low, and one clear way in: the collection. */
export function Hero({ dict }: { dict: Dictionary }) {
  const t = dict.home.hero;

  return (
    // The shipping line and the header sit above the hero (about 7.75rem), so the
    // film fills what is left of the screen and the button is always in view.
    <section data-hero className="relative h-[calc(100svh-7.75rem)] min-h-[520px] w-full overflow-hidden bg-espresso">
      <HeroVideo className="absolute inset-0 opacity-80" />
      {/* Darken the top for the transparent header and the bottom for the copy. */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(20_17_15/0.55)_0%,transparent_28%,transparent_50%,rgb(20_17_15/0.8)_100%)]" />

      <div className="pointer-events-none relative flex h-full items-end px-4 pb-16 text-primary-foreground md:px-10 md:pb-20 xl:px-18">
        <div className="max-w-4xl">
          <p className="text-sm tracking-[0.3em] text-primary-foreground/80 uppercase">{t.eyebrow}</p>
          <h1 className="mt-5 font-heading text-6xl leading-[0.98] font-light whitespace-pre-line md:text-8xl xl:text-[7.25rem]">{t.title}</h1>
          <Link
            href="/collection"
            className="group pointer-events-auto mt-10 inline-flex min-h-14 items-center gap-3 rounded-full bg-ivory px-8 text-sm font-medium tracking-[0.18em] text-espresso uppercase shadow-[0_10px_40px_rgb(0_0_0/0.35)] transition-colors hover:bg-gold-soft focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ivory"
          >
            {t.shopCollection}
            <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
