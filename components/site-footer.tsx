import { ComingSoon } from "@/components/coming-soon";
import { WhatsAppIcon } from "@/components/icons";
import Link from "@/components/locale-link";
import { FooterMarketButton } from "@/components/navigation/footer-market-button";
import { APPOINTMENTS_OPEN } from "@/lib/features";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Country } from "@/lib/markets";

/**
 * Espresso ground. A place for the monogram (until the brand assets arrive,
 * the Arabic wordmark), help on WhatsApp when the number is set, four link
 * columns, how she can pay, and the country/language button.
 */
export function SiteFooter({ dict, country, whatsappUrl }: { dict: Dictionary; country: Country | null; whatsappUrl: string | null }) {
  const l = dict.footer.links;
  const columns = [
    {
      title: dict.footer.shop,
      links: [
        { href: "/collection", label: l.collection },
        { href: "/design", label: l.designYourAbaya, soon: true },
        { href: "/how-it-works", label: l.howItWorks },
        { href: "/size-guide", label: l.sizeGuide },
        { href: "/fabrics", label: l.fabricLibrary },
        { href: "/gifts", label: l.gifts },
      ],
    },
    {
      title: dict.footer.help,
      links: [
        { href: "/shipping", label: l.shipping },
        { href: "/returns", label: l.returns },
        { href: "/faq", label: l.faq },
        { href: "/contact", label: l.contact },
        { href: "/care", label: l.careGuide },
        ...(APPOINTMENTS_OPEN ? [{ href: "/appointments", label: l.appointments }] : []),
        { href: "/track", label: l.trackOrder },
      ],
    },
    {
      title: dict.footer.account,
      links: [
        { href: "/account", label: l.orders },
        { href: "/account/measurements", label: l.measurements },
        { href: "/saved", label: l.saved },
      ],
    },
    {
      title: dict.footer.legal,
      links: [
        { href: "/terms", label: l.terms },
        { href: "/privacy", label: l.privacy },
      ],
    },
  ];

  return (
    <footer data-ground="dark" className="bg-espresso text-ivory">
      <div className="mx-auto grid max-w-[90rem] grid-cols-2 gap-x-6 gap-y-12 px-4 pt-20 pb-10 md:grid-cols-[3fr_repeat(4,2fr)] md:gap-x-10 md:px-12">
        <div className="col-span-2 flex flex-col items-start gap-6 md:col-span-1">
          {/* The monogram's place. The Arabic wordmark stands in until the brand assets arrive. */}
          <Link href="/" aria-label={dict.common.home} className="flex flex-col items-start font-heading leading-none">
            <span lang="ar" className="text-4xl">
              دار رِدا
            </span>
            <span lang="en" className="mt-2 ps-[0.4em] text-[0.65rem] tracking-[0.4em]">
              DAR RIDA
            </span>
          </Link>
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2.5 rounded-lg border border-ivory/40 px-4 text-small hover:border-ivory"
            >
              <WhatsAppIcon className="text-gold-soft" />
              {dict.trust.whatsappHelp}
            </a>
          )}
        </div>

        {columns.map((col) => (
          <nav key={col.title} aria-labelledby={`footer-${col.title}`}>
            <h2 id={`footer-${col.title}`} className="mb-4 text-caption tracking-[0.28em] text-gold-soft uppercase">
              {col.title}
            </h2>
            <ul className="flex flex-col gap-1 text-small text-ivory/80">
              {col.links.map((link) => (
                <li key={link.href}>
                  {"soon" in link && link.soon ? (
                    <span className="flex min-h-9 items-center">
                      <ComingSoon label={link.label} soon={dict.common.comingSoon} />
                    </span>
                  ) : (
                    <Link href={link.href} className="flex min-h-9 items-center hover:text-ivory">
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="mx-auto flex max-w-[90rem] flex-wrap items-center justify-between gap-4 border-t border-ivory/15 px-4 py-6 text-small text-ivory/70 md:px-12">
        <p>
          © {new Date().getFullYear()} {dict.common.brandName}
          <span aria-hidden="true"> · </span>
          <span>{dict.footer.payments}</span>
        </p>
        <FooterMarketButton country={country} />
      </div>
    </footer>
  );
}
