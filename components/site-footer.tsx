import { ComingSoon } from "@/components/coming-soon";
import { WhatsAppIcon } from "@/components/icons";
import Link from "@/components/locale-link";
import { BackToTop } from "@/components/navigation/back-to-top";
import { FooterMarketButton } from "@/components/navigation/footer-market-button";
import { APPOINTMENTS_OPEN } from "@/lib/features";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Country } from "@/lib/markets";

/**
 * Espresso ground. Four link columns, centred; help on WhatsApp when the
 * number is set; how she can pay, and the country/language button. Underneath,
 * DAR RIDA set edge to edge in light Cormorant, tone on tone, cut off by the
 * page bottom.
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
    <footer data-ground="dark" className="overflow-hidden bg-espresso text-ivory">
      <div className="mx-auto grid max-w-5xl grid-cols-2 justify-items-center gap-x-6 gap-y-12 px-4 pt-20 pb-10 text-center md:grid-cols-4 md:gap-x-10 md:px-12">
        {columns.map((col) => (
          <nav key={col.title} aria-labelledby={`footer-${col.title}`}>
            <h2 id={`footer-${col.title}`} className="mb-4 text-caption tracking-[0.28em] text-gold-soft uppercase">
              {col.title}
            </h2>
            <ul className="flex flex-col items-center gap-1 text-small text-ivory/80">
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

      {whatsappUrl && (
        <div className="flex justify-center px-4 pb-10">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2.5 rounded-lg border border-ivory/40 px-4 text-small hover:border-ivory"
          >
            <WhatsAppIcon className="text-gold-soft" />
            {dict.trust.whatsappHelp}
          </a>
        </div>
      )}

      <div className="mx-auto flex max-w-[90rem] flex-wrap items-center justify-between gap-4 border-t border-ivory/15 px-4 py-6 text-small text-ivory/70 md:px-12">
        <p>
          © {new Date().getFullYear()} {dict.common.brandName}
          <span aria-hidden="true"> · </span>
          <span>{dict.footer.payments}</span>
        </p>
        <BackToTop label={dict.footer.backToTop} />
        <FooterMarketButton country={country} />
      </div>

      {/* The sign-off. Latin in every locale: it is the wordmark, not copy.
          The negative bottom margin crops it at the page edge on purpose. */}
      <Link
        href="/"
        aria-label={dict.common.home}
        dir="ltr"
        lang="en"
        className="-mb-[0.14em] block overflow-hidden pt-4 text-center font-heading text-[19.5vw] leading-[0.75] font-light tracking-[0.02em] whitespace-nowrap text-gold-soft/25 select-none hover:text-gold-soft/40 transition-colors duration-500"
      >
        DAR RIDA
      </Link>
    </footer>
  );
}
