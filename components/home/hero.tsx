import Link from "@/components/locale-link";
import { HeroVideo } from "@/components/home/hero-video";
import type { Dictionary } from "@/lib/i18n/dictionaries";

/** Full-bleed film with a quiet headline set low, and text links in place of buttons. */
export function Hero({ dict }: { dict: Dictionary }) {
  const t = dict.home.hero;

  return (
    <section data-hero className="relative h-svh min-h-[560px] w-full overflow-hidden bg-espresso">
      <HeroVideo
        src="/media/hero-montage.mp4"
        poster="/media/hero-poster.jpg"
        className="absolute inset-0 size-full object-cover opacity-75"
        labels={{ pause: dict.home.pause, play: dict.home.play }}
        controlClassName="absolute end-4 bottom-6 z-10 inline-flex size-11 items-center justify-center rounded-full border border-primary-foreground/60 text-primary-foreground transition-colors hover:bg-primary-foreground/10 md:end-10 md:bottom-20 xl:end-18"
      />
      {/* Darken the top for the transparent header and the bottom for the copy. */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(20_17_15/0.55)_0%,transparent_28%,transparent_55%,rgb(20_17_15/0.75)_100%)]" />

      <div className="relative flex h-full flex-wrap items-end justify-between gap-10 px-4 pb-16 text-primary-foreground md:px-10 md:pb-20 xl:px-18">
        <div className="max-w-4xl">
          <p className="text-sm tracking-[0.3em] text-primary-foreground/80 uppercase">{t.eyebrow}</p>
          <h1 className="mt-5 font-heading text-6xl leading-[0.98] font-light whitespace-pre-line md:text-8xl xl:text-[7.25rem]">
            {t.title}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-primary-foreground/85">{dict.home.promise}</p>
          <div className="mt-10 flex flex-wrap gap-x-9 gap-y-4 text-base tracking-[0.14em] uppercase">
            <Link href="/collection" className="border-b border-primary-foreground pb-1.5 transition-opacity hover:opacity-70">
              {t.shopCollection}
            </Link>
          </div>
        </div>

      </div>
    </section>
  );
}
