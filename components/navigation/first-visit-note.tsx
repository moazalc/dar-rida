"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setShippingCountry } from "@/app/(frontend)/cart/actions";
import { useI18n } from "@/components/providers/i18n-provider";
import { countryName, marketFor, type Country } from "@/lib/markets";

/**
 * First visit only: a small card at the bottom, not a wall. "Yes" saves the
 * country we guessed (so it never shows again); "Change" opens the picker.
 */
export function FirstVisitNote({ country, onChange }: { country: Country | null; onChange: () => void }) {
  const { dict, locale } = useI18n();
  const t = dict.market;
  const router = useRouter();
  const [hidden, setHidden] = useState(false);
  const [pending, startTransition] = useTransition();
  if (hidden) return null;

  const question = country ? t.question.replace("{country}", countryName(country, locale)) : t.choose;

  return (
    <section
      role="region"
      aria-label={question}
      className="ticket ticket-raised fixed inset-x-3 bottom-3 z-40 flex flex-col gap-3 p-5 sm:start-auto sm:end-6 sm:bottom-6 sm:w-[24rem]"
    >
      <p className="font-heading text-h3">{question}</p>
      {country && (
        <p className="text-small text-muted-foreground">
          {t.welcomeNote.replace("{currency}", t.currencyName[marketFor(country).currency])}
        </p>
      )}
      <div className="flex gap-2.5">
        {country && (
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                await setShippingCountry(country);
                setHidden(true);
                router.refresh();
              })
            }
            className="min-h-12 flex-1 rounded-lg bg-primary font-medium text-primary-foreground disabled:opacity-50"
          >
            {t.dismiss}
          </button>
        )}
        <button type="button" onClick={onChange} className="min-h-12 flex-1 rounded-lg border border-line-strong">
          {country ? t.change : t.chooseShort}
        </button>
      </div>
    </section>
  );
}
