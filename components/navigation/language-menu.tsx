"use client";

import { useTransition } from "react";
import { Menu } from "@base-ui/react/menu";
import { Check, ChevronDown, Globe } from "lucide-react";
import { Flag } from "@/components/flag";
import { useI18n } from "@/components/providers/i18n-provider";
import { setLocale } from "@/lib/i18n/actions";
import { localeLabels, localeShortLabels, switchLocalePath, type Locale } from "@/lib/i18n/config";
import { countryName, marketFor, type Country } from "@/lib/markets";
import { cn } from "@/lib/utils";

/**
 * The header's quick language menu: the country's flag and the language, and
 * a short list of languages that switch at once. The country (prices and
 * shipping) stays a separate, deliberate choice: the last row opens its sheet.
 */
export function LanguageMenu({ country, onCountry, className }: { country: Country | null; onCountry: () => void; className?: string }) {
  const { dict, locale, locales } = useI18n();
  const [pending, startTransition] = useTransition();

  const pick = (next: Locale) => {
    if (next === locale) return;
    startTransition(async () => {
      await setLocale(next);
      // A full load: the page language and direction live in the root layout, which a soft navigation keeps.
      window.location.assign(switchLocalePath(window.location.pathname, next) + window.location.search + window.location.hash);
    });
  };

  return (
    <Menu.Root modal={false}>
      <Menu.Trigger
        className={cn(
          "group inline-flex min-h-11 items-center gap-2 px-2.5 text-small opacity-85 transition-opacity hover:opacity-100 data-[popup-open]:opacity-100",
          pending && "opacity-50",
          className,
        )}
      >
        {country ? <Flag code={country} /> : <Globe aria-hidden="true" className="size-4" strokeWidth={1.5} />}
        <span>{localeShortLabels[locale]}</span>
        <ChevronDown aria-hidden="true" className="size-3.5 transition-transform duration-300 group-data-[popup-open]:rotate-180" strokeWidth={1.5} />
        <span className="sr-only"> — {dict.common.language}</span>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner side="bottom" align="end" sideOffset={6} className="z-50 outline-none">
          <Menu.Popup className="min-w-60 origin-[var(--transform-origin)] rounded-lg border border-border/70 bg-background py-2 text-foreground shadow-[0_18px_40px_-18px_rgb(26_23_21/0.35)] transition-[opacity,scale] duration-200 ease-out outline-none data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0">
            <Menu.Group>
              <Menu.GroupLabel className="px-4 pt-1 pb-2 text-caption tracking-[0.24em] text-muted-foreground uppercase">{dict.common.language}</Menu.GroupLabel>
              <Menu.RadioGroup value={locale} onValueChange={(v) => pick(v as Locale)}>
                {locales.map((l) => (
                  <Menu.RadioItem
                    key={l}
                    value={l}
                    closeOnClick
                    lang={l}
                    className="flex min-h-10 cursor-pointer items-center justify-between gap-6 px-4 text-small outline-none select-none data-highlighted:bg-linen/60"
                  >
                    {localeLabels[l]}
                    <Menu.RadioItemIndicator className="text-gold">
                      <Check aria-hidden="true" className="size-4" strokeWidth={1.5} />
                    </Menu.RadioItemIndicator>
                  </Menu.RadioItem>
                ))}
              </Menu.RadioGroup>
            </Menu.Group>
            <Menu.Separator className="mx-4 my-2 h-px bg-border/70" />
            <Menu.Item
              onClick={onCountry}
              className="flex min-h-12 cursor-pointer items-center gap-3 px-4 text-small outline-none select-none data-highlighted:bg-linen/60"
            >
              {country && <Flag code={country} />}
              <span className="grid flex-1 leading-tight">
                <span className="text-caption text-muted-foreground">{dict.market.shipTo}</span>
                <span>{country ? `${countryName(country, locale)} · ${marketFor(country).currency.toUpperCase()}` : dict.market.choose}</span>
              </span>
              <span className="text-caption text-gold underline underline-offset-4">{dict.market.change}</span>
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
