import type { Metadata } from "next";
import { Check } from "lucide-react";
import { LeafPattern } from "@/components/drawings/leaf-pattern";
import { NeedleIcon, ParcelIcon, RulerIcon } from "@/components/icons";
import Link from "@/components/locale-link";
import { PageIntro, pageFrame } from "@/components/page-intro";
import { statusAction } from "@/components/status-page";
import { APPOINTMENTS_OPEN } from "@/lib/features";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = (await getDictionary(await getLocale())).info.howItWorks;
  return { title: t.metaTitle, description: t.intro };
}

const NUMERALS = ["I", "II", "III", "IV"];

/** Made to measure in four steps, joined by a thread; what is always included; where to get help. */
export default async function HowItWorksPage() {
  const t = (await getDictionary(await getLocale())).info.howItWorks;
  const icons = [null, RulerIcon, NeedleIcon, ParcelIcon];

  return (
    <div className={pageFrame}>
      <PageIntro eyebrow={t.eyebrow} title={t.title} intro={t.intro} />

      <ol className="relative mt-16 grid gap-10 md:mt-24 md:grid-cols-4 md:gap-8">
        {/* The thread through the steps: down the side on phones, across on wide screens. */}
        <span aria-hidden="true" className="absolute start-[1.35rem] top-2 bottom-2 w-px bg-line-strong md:start-0 md:end-0 md:top-[1.35rem] md:bottom-auto md:h-px md:w-auto" />
        {t.steps.map((s, i) => {
          const Icon = icons[i];
          return (
            <li key={s.title} className="relative grid grid-cols-[2.75rem_minmax(0,1fr)] gap-5 md:grid-cols-1 md:gap-6">
              <span className="relative z-10 flex size-11 items-center justify-center rounded-full border border-line-strong bg-background font-heading text-h3 text-gold-ink">
                {Icon ? <Icon className="size-5" aria-hidden="true" /> : NUMERALS[i]}
              </span>
              <div>
                <p className="text-caption tracking-[0.2em] text-muted-foreground uppercase">{NUMERALS[i]}</p>
                <h2 className="mt-1 font-heading text-h1 font-light">{s.title}</h2>
                <p className="mt-3 max-w-sm text-muted-foreground">{s.body}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="mt-20 grid gap-8 md:mt-28 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <section data-ground="dark" aria-labelledby="included-title" className="relative overflow-hidden bg-espresso p-8 text-ivory md:p-12">
          <LeafPattern id="how-leaves" className="pointer-events-none absolute inset-0 text-gold-soft opacity-[0.07]" />
          <h2 id="included-title" className="relative text-caption tracking-[0.2em] text-gold-soft uppercase">
            {t.includedTitle}
          </h2>
          <ul className="relative mt-6 flex flex-col gap-4">
            {t.included.map((line) => (
              <li key={line} className="flex items-start gap-3 font-heading text-h3">
                <Check aria-hidden="true" className="mt-1.5 size-4 shrink-0 text-gold-soft" />
                {line}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="help-title" className="ticket flex flex-col justify-between gap-6 p-8 md:p-10">
          <div>
            <h2 id="help-title" className="font-heading text-h1 font-light">
              {t.helpTitle}
            </h2>
            <p className="mt-3 text-muted-foreground">{t.helpBody}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/size-guide" className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-line-strong px-5 hover:bg-muted">
              <RulerIcon className="size-4" aria-hidden="true" />
              {t.sizeGuide}
            </Link>
            {APPOINTMENTS_OPEN && (
              <Link href="/appointments" className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-line-strong px-5 hover:bg-muted">
                <NeedleIcon className="size-4" aria-hidden="true" />
                {t.appointments}
              </Link>
            )}
          </div>
        </section>
      </div>

      <div className="mt-16 flex justify-center">
        <Link href="/collection" className={statusAction.primary}>
          {t.shop}
        </Link>
      </div>
    </div>
  );
}
