import { NeedleIcon, WhatsAppIcon } from "@/components/icons";
import Link from "@/components/locale-link";
import { statusAction } from "@/components/status-page";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { MarketView } from "@/lib/markets";

/** Help with measuring, as a tailor's ticket. The fitting is mentioned in the UAE only; WhatsApp once the number exists. */
export function AppointmentTicket({ dict, view, whatsappUrl }: { dict: Dictionary; view: MarketView; whatsappUrl: string | null }) {
  const t = dict.home.appointment;
  return (
    <section aria-labelledby="appointment-title" className="mx-auto max-w-[90rem] px-4 py-20 md:px-10 md:py-28 xl:px-18">
      <div className="ticket ticket-raised grid gap-8 p-8 md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center md:gap-12 md:p-12">
        <span className="flex size-16 items-center justify-center rounded-full border border-line-strong text-gold-ink">
          <NeedleIcon className="size-7" aria-hidden="true" />
        </span>
        <div>
          <p className="text-caption tracking-[0.2em] text-muted-foreground uppercase">{t.eyebrow}</p>
          <h2 id="appointment-title" className="mt-2 font-heading text-h1 font-light">
            {t.title}
          </h2>
          <p className="mt-3 max-w-xl text-muted-foreground">{view === "uae" ? t.bodyUae : t.body}</p>
        </div>
        <div className="flex flex-col gap-3">
          <Link href="/appointments" className={statusAction.primary}>
            {t.cta}
          </Link>
          {whatsappUrl && (
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 underline underline-offset-4">
              <WhatsAppIcon className="size-[18px]" />
              {t.whatsapp}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
