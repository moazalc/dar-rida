import type { Metadata } from "next";
import { FilterForm } from "@/components/collection/filter-form";
import { FilterSheet } from "@/components/collection/filter-sheet";
import { ProductCard } from "@/components/collection/product-card";
import { LeafPattern } from "@/components/drawings/leaf-pattern";
import Link from "@/components/locale-link";
import { applyFilters, buildFacets, parseFilters } from "@/lib/collection-filter";
import { listDesigns } from "@/lib/designs";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = (await getDictionary(await getLocale())).collection;
  return { title: t.metaTitle, description: t.metaDescription };
}

export default async function CollectionPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const locale = await getLocale();
  const dict = await getDictionary(locale);
  const t = dict.collection;

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    for (const v of Array.isArray(value) ? value : value ? [value] : []) params.append(key, v);
  }
  const { selected, sort } = parseFilters(params);
  const all = await listDesigns(locale);
  const facets = buildFacets(all);
  const designs = applyFilters(all, selected, sort);
  const filtering = Object.values(selected).some((v) => v?.length);
  // Remount the forms when the address changes, so their boxes follow it (Clear all, back button).
  const formKey = params.toString();
  const count = all.length;

  return (
    <>
      {/* Banner: the brand pattern on espresso until the campaign photo or film arrives. */}
      <section data-ground="dark" aria-labelledby="collection-title" className="relative overflow-hidden bg-espresso text-ivory">
        <LeafPattern id="collection-banner" className="absolute inset-0 text-gold-soft/15" />
        <div className="relative mx-auto flex min-h-[18rem] max-w-[90rem] flex-col justify-end gap-4 px-4 pt-20 pb-12 md:min-h-[24rem] md:px-12 md:pb-16">
          <p className="text-caption tracking-[0.3em] text-gold-soft uppercase">{t.eyebrow}</p>
          <h1 id="collection-title" className="max-w-4xl font-heading text-display font-light">
            {t.title}
          </h1>
          <p className="max-w-xl text-ivory/80">{t.intro}</p>
        </div>
      </section>

      <div className="mx-auto max-w-[90rem] px-4 pt-8 pb-24 md:px-12 md:pb-32">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 pb-5">
          <nav aria-label="Breadcrumb" className="text-small text-muted-foreground">
            <Link href="/" className="hover:text-foreground">
              {t.home}
            </Link>
            <span aria-hidden="true"> / </span>
            <span aria-current="page">{t.eyebrow}</span>
            {count > 0 && (
              <>
                <span aria-hidden="true"> · </span>
                {count === 1 ? t.countOne : t.count.replace("{count}", count.toLocaleString(locale))}
              </>
            )}
          </nav>
          {count > 0 && <FilterSheet key={formKey} facets={facets} selected={selected} sort={sort} />}
        </div>

        {count === 0 ? (
          <p className="max-w-xl py-20 text-lg text-muted-foreground">{t.empty}</p>
        ) : (
          <div className="mt-10 grid gap-12 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-14">
            <aside aria-label={t.filters.title} className="hidden lg:block">
              <FilterForm key={formKey} facets={facets} selected={selected} sort={sort} idPrefix="side" className="sticky top-28" />
            </aside>

            <div>
              <p role="status" className="sr-only">
                {designs.length === 1 ? t.countOne : t.count.replace("{count}", designs.length.toLocaleString(locale))}
              </p>
              {designs.length === 0 ? (
                <div className="flex flex-col items-start gap-5 py-16">
                  <p className="font-heading text-h2">{t.filters.noMatch}</p>
                  <Link href="/collection" className="inline-flex min-h-11 items-center rounded-lg border border-line-strong px-5 text-small">
                    {t.filters.clear}
                  </Link>
                </div>
              ) : (
                <ul className="grid grid-cols-2 gap-x-4 gap-y-12 md:gap-x-6 xl:grid-cols-3 xl:gap-y-16">
                  {designs.map((design) => (
                    <li key={design.id}>
                      <ProductCard design={design} dict={dict} />
                    </li>
                  ))}
                  {!filtering && (
                    <li>
                      <div
                        aria-disabled="true"
                        data-ground="dark"
                        className="relative flex aspect-[4/5] flex-col justify-end overflow-hidden bg-espresso p-5 text-ivory md:p-7"
                      >
                        <span className="text-caption tracking-[0.3em] text-gold-soft uppercase">{t.customCard.eyebrow}</span>
                        <span className="mt-3 font-heading text-h2 leading-tight">{t.customCard.title}</span>
                        <span className="mt-3 hidden max-w-xs text-small text-ivory/75 md:block">{t.customCard.body}</span>
                        <span className="mt-5 self-start border border-gold-soft px-2 py-0.5 text-caption tracking-[0.2em] text-gold-soft uppercase">
                          {dict.common.comingSoon}
                        </span>
                      </div>
                    </li>
                  )}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
