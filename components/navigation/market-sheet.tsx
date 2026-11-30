"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { setShippingCountry } from "@/app/(frontend)/cart/actions";
import { Flag } from "@/components/flag";
import { useI18n } from "@/components/providers/i18n-provider";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { setLocale } from "@/lib/i18n/actions";
import { localeLabels, switchLocalePath, type Locale } from "@/lib/i18n/config";
import { countryName, countryOptions, marketFor, type Country } from "@/lib/markets";
import { cn } from "@/lib/utils";

/**
 * Country and language: two separate choices, saved together. The country
 * decides prices and where checkout ships; the language only the words.
 */
export function MarketSheet({ open, onOpenChange, country }: { open: boolean; onOpenChange: (open: boolean) => void; country: Country | null }) {
  const { dir } = useI18n();
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={dir === "rtl" ? "left" : "right"}
        showCloseButton={false}
        className="gap-0 p-0 data-[side=left]:w-full data-[side=right]:w-full data-[side=left]:sm:max-w-md data-[side=right]:sm:max-w-md"
      >
        {/* Mounted on each opening, so it starts from what is saved now. */}
        {open && <MarketForm country={country} onDone={() => onOpenChange(false)} />}
      </SheetContent>
    </Sheet>
  );
}

function MarketForm({ country, onDone }: { country: Country | null; onDone: () => void }) {
  const { dict, locale, locales } = useI18n();
  const t = dict.market;
  const router = useRouter();
  const [pickedCountry, setPickedCountry] = useState<Country | null>(country);
  const [pickedLocale, setPickedLocale] = useState<Locale>(locale);
  const [query, setQuery] = useState("");
  const [pending, startTransition] = useTransition();
  const options = useMemo(() => countryOptions(locale), [locale]);

  const q = query.trim().toLowerCase();
  // The saved country first, so she sees it without scrolling.
  const shown = q
    ? options.filter((o) => o.name.toLowerCase().includes(q) || countryName(o.code, "en").toLowerCase().includes(q) || o.code.toLowerCase() === q)
    : [...options.filter((o) => o.code === country), ...options.filter((o) => o.code !== country)];

  function save() {
    startTransition(async () => {
      if (pickedCountry && pickedCountry !== country) await setShippingCountry(pickedCountry);
      if (pickedLocale !== locale) {
        await setLocale(pickedLocale);
        onDone();
        // A full load: the page language and direction live in the root layout, which a soft navigation keeps.
      window.location.assign(switchLocalePath(window.location.pathname, pickedLocale) + window.location.search + window.location.hash);
        return;
      }
      onDone();
      router.refresh();
    });
  }

  return (
    <>
        <div className="flex items-center justify-between gap-3 px-5 pt-5">
          <SheetTitle className="font-heading text-h2 font-normal">{t.sheetTitle}</SheetTitle>
          <SheetClose className="-me-2 inline-flex size-11 items-center justify-center hover:opacity-70">
            <X aria-hidden="true" className="size-5" strokeWidth={1.5} />
            <span className="sr-only">{dict.common.close}</span>
          </SheetClose>
        </div>

        <fieldset className="flex min-h-0 flex-1 flex-col gap-2 px-5 pt-6">
          <legend className="mb-2 text-caption tracking-[0.28em] text-muted-foreground uppercase">{t.shipsTo}</legend>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.search}
            aria-label={t.search}
            className="min-h-11 w-full rounded-lg border border-input bg-card px-3.5"
          />
          <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1">
            {shown.map((o) => (
              <label key={o.code} className="flex min-h-12 cursor-pointer items-center justify-between gap-3 border-b border-border/70">
                <span className="flex items-center gap-3">
                  <Flag code={o.code} />
                  {o.name}
                </span>
                <span className="flex items-center gap-2.5 text-small text-muted-foreground">
                  {marketFor(o.code).currency.toUpperCase()}
                  <input
                    type="radio"
                    name="market-country"
                    checked={pickedCountry === o.code}
                    onChange={() => setPickedCountry(o.code)}
                    className="size-[1.125rem] accent-foreground"
                  />
                </span>
              </label>
            ))}
          </div>
          <p className="pt-1 text-small text-muted-foreground">{t.note}</p>
        </fieldset>

        {locales.length > 1 && (
          <fieldset className="px-5 pt-6">
            <legend className="mb-2.5 text-caption tracking-[0.28em] text-muted-foreground uppercase">{dict.common.language}</legend>
            <div className="flex flex-wrap gap-2">
              {locales.map((l) => (
                <button
                  key={l}
                  type="button"
                  lang={l}
                  aria-pressed={pickedLocale === l}
                  onClick={() => setPickedLocale(l)}
                  className={cn(
                    "min-h-10 rounded-full border px-3.5 text-small",
                    pickedLocale === l ? "border-foreground bg-foreground text-background" : "border-input",
                  )}
                >
                  {localeLabels[l]}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <div className="p-5">
          <button
            type="button"
            onClick={save}
            disabled={pending || !pickedCountry}
            className="min-h-13 w-full rounded-lg bg-primary font-medium text-primary-foreground disabled:opacity-50"
          >
            {t.save}
          </button>
        </div>
    </>
  );
}
