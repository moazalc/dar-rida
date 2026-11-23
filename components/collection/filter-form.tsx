"use client";

import { useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useI18n } from "@/components/providers/i18n-provider";
import Link from "@/components/locale-link";
import type { Facet, Selected, Sort } from "@/lib/collection-filter";
import { sorts } from "@/lib/collection-filter";
import { cn } from "@/lib/utils";

/**
 * Every filter open, nothing hidden. A plain GET form, so it works without
 * JavaScript (the Show designs button); with it, each change applies at once.
 */
export function FilterForm({
  facets,
  selected,
  sort,
  idPrefix,
  className,
  onApplied,
}: {
  facets: Facet[];
  selected: Selected;
  sort: Sort;
  idPrefix: string;
  className?: string;
  onApplied?: () => void;
}) {
  const { dict } = useI18n();
  const t = dict.collection.filters;
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const any = Object.values(selected).some((v) => v?.length);

  function apply(form: HTMLFormElement) {
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(form)) {
      if (typeof value === "string" && value && !(key === "sort" && value === "featured")) params.append(key, value);
    }
    const query = params.toString();
    startTransition(() => router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false }));
  }

  return (
    <form
      method="get"
      aria-busy={pending || undefined}
      onChange={(e) => apply(e.currentTarget)}
      onSubmit={(e) => {
        e.preventDefault();
        apply(e.currentTarget);
        onApplied?.();
      }}
      className={cn("flex flex-col gap-7", className)}
    >
      <div className="flex items-baseline justify-between">
        <h2 className="font-heading text-h3">{t.title}</h2>
        {any && (
          <Link href="/collection" scroll={false} className="text-small text-muted-foreground underline underline-offset-4 hover:text-foreground">
            {t.clear}
          </Link>
        )}
      </div>

      <fieldset className="flex flex-col gap-1 border-t border-border/70 pt-5">
        <legend className="sr-only">{t.sort}</legend>
        <label htmlFor={`${idPrefix}-sort`} className="text-caption tracking-[0.28em] text-muted-foreground uppercase">
          {t.sort}
        </label>
        <select
          id={`${idPrefix}-sort`}
          name="sort"
          defaultValue={sort}
          className="mt-2 min-h-11 rounded-lg border border-input bg-card px-3"
        >
          {sorts.map((s) => (
            <option key={s} value={s}>
              {t.sorts[s]}
            </option>
          ))}
        </select>
      </fieldset>

      {facets.map((facet) => (
        <fieldset key={facet.key} className="border-t border-border/70 pt-5">
          <legend className="float-start mb-3 w-full text-caption tracking-[0.28em] text-muted-foreground uppercase">
            {t.facets[facet.key]}
          </legend>
          <div className={cn("clear-both", facet.key === "colour" ? "grid grid-cols-2 gap-x-3" : "flex flex-col")}>
            {facet.options.map((o) => {
              const id = `${idPrefix}-${facet.key}-${o.value}`;
              return (
                <label key={o.value} htmlFor={id} className="flex min-h-11 cursor-pointer items-center gap-3">
                  <input
                    id={id}
                    type="checkbox"
                    name={facet.key}
                    value={o.value}
                    defaultChecked={selected[facet.key]?.includes(o.value)}
                    className="size-[1.125rem] shrink-0 accent-foreground"
                  />
                  {o.swatch && <span aria-hidden="true" className="size-4 shrink-0 rounded-full border border-line-strong" style={{ background: o.swatch }} />}
                  <span className="flex-1">{o.label}</span>
                  {facet.key !== "colour" && <span className="text-small text-muted-foreground">{o.count}</span>}
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}

      <noscript>
        <button type="submit" className="min-h-12 w-full rounded-lg bg-primary text-primary-foreground">
          {t.apply}
        </button>
      </noscript>
      {onApplied && (
        <button type="submit" className="min-h-12 w-full rounded-lg bg-primary font-medium text-primary-foreground">
          {t.apply}
        </button>
      )}

      <Link href="/size-guide" className="ticket flex flex-col gap-1 p-5 text-small">
        <strong className="font-heading text-h3 font-normal">{t.noSizesTitle}</strong>
        <span className="text-muted-foreground">
          {t.noSizesBody} <span aria-hidden="true" className="inline-block rtl:rotate-180">→</span>
        </span>
      </Link>
    </form>
  );
}
