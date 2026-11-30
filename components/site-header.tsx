"use client";

import { useState } from "react";
import { ArrowRight, Heart, Menu, Search, ShoppingBag, UserRound, X } from "lucide-react";
import { ComingSoon } from "@/components/coming-soon";
import { WhatsAppIcon } from "@/components/icons";
import Link from "@/components/locale-link";
import { Logo } from "@/components/logo";
import { FirstVisitNote } from "@/components/navigation/first-visit-note";
import { MarketSheet } from "@/components/navigation/market-sheet";
import { SearchPanel } from "@/components/navigation/search-panel";
import { useI18n } from "@/components/providers/i18n-provider";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { localeLabels, localeShortLabels } from "@/lib/i18n/config";
import { APPOINTMENTS_OPEN } from "@/lib/features";
import { countryName, marketFor, marketView, type Country } from "@/lib/markets";
import { cn } from "@/lib/utils";

export type HeaderProps = {
  cartCount: number;
  signedIn: boolean;
  country: Country | null;
  /** False while the country is only our guess: the first-visit note asks. */
  countryChosen: boolean;
  whatsappUrl: string | null;
};

const iconButton = "inline-flex size-11 items-center justify-center transition-opacity hover:opacity-70";

/**
 * The market strip (where we ship, everything included, change), then the
 * header: five links, the wordmark, and country/language, search, saved,
 * account and bag. On a phone the links move into the menu drawer.
 */
export function SiteHeader({ cartCount, signedIn, country, countryChosen, whatsappUrl }: HeaderProps) {
  const { dict, dir, locale } = useI18n();
  const [marketOpen, setMarketOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const main = [
    { href: "/collection", label: dict.nav.collection },
    { href: "/how-it-works", label: dict.nav.howItWorks },
    { href: "/size-guide", label: dict.nav.sizeGuide },
    { href: "/fabrics", label: dict.nav.fabrics },
    ...(APPOINTMENTS_OPEN ? [{ href: "/appointments", label: dict.nav.appointments }] : []),
  ];
  const l = dict.footer.links;
  const small = [
    { href: signedIn ? "/account" : "/account/sign-in", label: signedIn ? dict.account.link : dict.account.signInLink },
    { href: "/saved", label: l.saved },
    { href: "/track", label: l.trackOrder },
    { href: "/shipping", label: l.shipping },
    { href: "/faq", label: l.faq },
    { href: "/contact", label: l.contact },
  ];

  const currency = country ? marketFor(country).currency.toUpperCase() : null;
  const marketLabel = [currency, localeShortLabels[locale]].filter(Boolean).join(" · ");
  const included = marketView(country) === "global" ? dict.price.includedGlobal : dict.price.included;
  const openMarket = () => {
    setMenuOpen(false);
    setMarketOpen(true);
  };

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:bg-background focus:px-3 focus:py-2 focus:text-foreground"
      >
        {dict.common.skipToContent}
      </a>

      {/* Where we ship, what's included, and the way to change it. */}
      <div data-ground="dark" className="bg-espresso px-4 py-2 text-center text-small text-ivory">
        {country ? (
          <>
            {dict.market.shipTo} <strong className="font-medium">{countryName(country, locale)}</strong>
            <span aria-hidden="true"> · </span>
            <span className="lowercase first-letter:uppercase">{included}</span>
            <span aria-hidden="true"> · </span>
          </>
        ) : null}
        <button type="button" onClick={openMarket} className="text-gold-soft underline underline-offset-4 hover:text-ivory">
          {country ? dict.market.change : dict.market.choose}
        </button>
      </div>

      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/95 backdrop-blur">
        <div className="mx-auto grid h-16 max-w-[90rem] grid-cols-[1fr_auto_1fr] items-center px-4 md:h-20 md:px-12">
          <div className="flex items-center">
            <nav aria-label={dict.common.menu} className="hidden items-center gap-6 text-small tracking-wide whitespace-nowrap lg:flex xl:gap-8">
              {main.map((m) => (
                <Link key={m.href} href={m.href} className="py-2 transition-opacity hover:opacity-70">
                  {m.label}
                </Link>
              ))}
            </nav>

            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger className={cn(iconButton, "-ms-2 lg:hidden")}>
                <Menu aria-hidden="true" className="size-6" strokeWidth={1.5} />
                <span className="sr-only">{dict.common.menu}</span>
              </SheetTrigger>
              <SheetContent
                side={dir === "rtl" ? "right" : "left"}
                showCloseButton={false}
                className="gap-0 px-4 pt-2 pb-6 data-[side=left]:w-full data-[side=right]:w-full data-[side=left]:sm:max-w-md data-[side=right]:sm:max-w-md"
              >
                <div className="flex items-center justify-between">
                  <SheetClose className={cn(iconButton, "-ms-2")}>
                    <X aria-hidden="true" className="size-5" strokeWidth={1.5} />
                    <span className="sr-only">{dict.common.close}</span>
                  </SheetClose>
                  <SheetTitle className="sr-only">{dict.common.menu}</SheetTitle>
                  <span lang="ar" aria-hidden="true" className="font-heading text-2xl">
                    دار رِدا
                  </span>
                  <span className="w-11" />
                </div>
                <nav aria-label={dict.common.menu} className="mt-6 flex flex-col">
                  {main.map((m) => (
                    <SheetClose
                      key={m.href}
                      render={<Link href={m.href} />}
                      nativeButton={false}
                      className="flex min-h-15 items-center justify-between border-b border-border/70 font-heading text-[2rem] font-light"
                    >
                      {m.label}
                      <ArrowRight aria-hidden="true" className="size-4 text-gold rtl:rotate-180" strokeWidth={1.5} />
                    </SheetClose>
                  ))}
                  <span className="flex min-h-15 items-center border-b border-border/70">
                    <ComingSoon label={dict.nav.designYourAbaya} soon={dict.common.comingSoon} className="font-heading text-[2rem] font-light" />
                  </span>
                </nav>
                <nav aria-label={dict.nav.more} className="mt-6 grid grid-cols-2 gap-x-4 gap-y-1 text-small">
                  {small.map((s) => (
                    <SheetClose
                      key={s.href}
                      render={<Link href={s.href} />}
                      nativeButton={false}
                      className="flex min-h-11 items-center text-start text-foreground/80"
                    >
                      {s.label}
                    </SheetClose>
                  ))}
                </nav>
                <div className="mt-auto flex flex-col gap-2.5 pt-6">
                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-ground="dark"
                      className="flex min-h-12 items-center justify-center gap-2.5 rounded-lg bg-espresso text-ivory"
                    >
                      <WhatsAppIcon className="text-gold-soft" />
                      {dict.trust.whatsappHelp}
                    </a>
                  )}
                  <button type="button" onClick={openMarket} className="min-h-12 rounded-lg border border-line-strong text-small">
                    {[country ? countryName(country, locale) : dict.market.choose, currency, localeLabels[locale]].filter(Boolean).join(" · ")}
                  </button>
                </div>
              </SheetContent>
            </Sheet>
          </div>

          <Logo label={dict.common.home} />

          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={openMarket}
              className="hidden min-h-11 px-2.5 text-small text-foreground/80 hover:text-foreground lg:inline-flex lg:items-center"
            >
              {marketLabel}
              <span className="sr-only"> — {dict.market.sheetTitle}</span>
            </button>
            <button type="button" onClick={() => setSearchOpen(true)} className={iconButton}>
              <Search aria-hidden="true" className="size-5" strokeWidth={1.5} />
              <span className="sr-only">{dict.nav.search}</span>
            </button>
            <Link href="/saved" className={cn(iconButton, "hidden sm:inline-flex")}>
              <Heart aria-hidden="true" className="size-5" strokeWidth={1.5} />
              <span className="sr-only">{dict.nav.saved}</span>
            </Link>
            <Link href={signedIn ? "/account" : "/account/sign-in"} className={cn(iconButton, "hidden sm:inline-flex")}>
              <UserRound aria-hidden="true" className="size-5" strokeWidth={1.5} />
              <span className="sr-only">{signedIn ? dict.account.link : dict.account.signInLink}</span>
            </Link>
            <Link href="/cart" className={cn(iconButton, "relative -me-2")}>
              <ShoppingBag aria-hidden="true" className="size-5" strokeWidth={1.5} />
              <span className="sr-only">
                {dict.nav.cart}
                {cartCount > 0 && ` (${cartCount.toLocaleString(locale)})`}
              </span>
              {cartCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute end-1 top-1.5 flex size-[1.1rem] items-center justify-center rounded-full bg-primary text-[0.65rem] leading-none font-medium text-primary-foreground"
                >
                  {cartCount.toLocaleString(locale)}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      <SearchPanel open={searchOpen} onOpenChange={setSearchOpen} />
      <MarketSheet open={marketOpen} onOpenChange={setMarketOpen} country={country} />
      {!countryChosen && !marketOpen && <FirstVisitNote country={country} onChange={openMarket} />}
    </>
  );
}
