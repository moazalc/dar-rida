"use client";

import { useState } from "react";
import { MarketSheet } from "@/components/navigation/market-sheet";
import { useI18n } from "@/components/providers/i18n-provider";
import { localeLabels } from "@/lib/i18n/config";
import { countryName, marketFor, type Country } from "@/lib/markets";

/** "United Arab Emirates · AED · English", opening the country and language sheet. */
export function FooterMarketButton({ country }: { country: Country | null }) {
  const { dict, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const label = [
    country ? countryName(country, locale) : dict.market.choose,
    country ? marketFor(country).currency.toUpperCase() : null,
    localeLabels[locale],
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="min-h-11 rounded-lg border border-ivory/40 px-4 text-ivory hover:border-ivory"
      >
        {label}
        <span className="sr-only"> — {dict.market.sheetTitle}</span>
      </button>
      <MarketSheet open={open} onOpenChange={setOpen} country={country} />
    </>
  );
}
