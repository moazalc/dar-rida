import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/locale-link";
import { cookies } from "next/headers";
import { Fragment } from "react";
import { DiscountField } from "@/components/cart/discount-field";
import { SignatureDrawing } from "@/components/measure/signature-drawing";
import { getHouse } from "@/lib/house";
import { CheckoutButton } from "@/components/cart/checkout-button";
import { ShipTo } from "@/components/cart/ship-to";
import { CountrySwitcher } from "@/components/country-switcher";
import { LineControls } from "@/components/cart/line-controls";
import { DesignTile } from "@/components/collection/design-tile";
import { statusAction } from "@/components/status-page";
import { ADDRESS_COOKIE, pickAddress } from "@/lib/account";
import { loadBag, type BagLine } from "@/lib/cart";
import { addressList, getCustomer } from "@/lib/customers";
import { getDictionary, type Dictionary } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/locale";
import { formatMeasurement, measurementRows, parseMeasurements } from "@/lib/measurements";
import { countryName, formatMoney, marketView, type Currency } from "@/lib/markets";

export async function generateMetadata(): Promise<Metadata> {
  const t = (await getDictionary(await getLocale())).cart;
  return { title: t.metaTitle, robots: { index: false } };
}

export default async function CartPage() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);
  const t = dict.cart;
  const [bag, customer, chosen, house] = await Promise.all([
    loadBag(locale, dict),
    getCustomer().catch(() => null),
    cookies().then((c) => c.get(ADDRESS_COOKIE)?.value ?? null),
    getHouse(locale),
  ]);
  const lines = bag?.lines ?? [];
  const addresses = customer ? addressList(customer) : [];
  const shipTo = pickAddress(addresses, bag?.country ?? null, chosen);
  // Totals mean nothing while a piece can't be bought here: show a dash, not "AED 0".
  const priced = lines.length > 0 && lines.every((l) => l.unitPrice !== null);
  const view = marketView(bag?.country ?? null);
  const steps = [t.steps.bag, t.steps.checkout, t.steps.confirmed];
  const numerals = ["I", "II", "III"];

  return (
    <div className="mx-auto max-w-[90rem] px-4 pt-8 pb-24 md:px-12 md:pb-32">
      <ol aria-label={t.title} className="mb-10 flex items-center gap-3 text-caption tracking-[0.2em] uppercase">
        {steps.map((s, i) => (
          <Fragment key={s}>
            {i > 0 && <li aria-hidden="true" className="h-px w-8 bg-champagne md:w-14" />}
            <li aria-current={i === 0 ? "step" : undefined} className={i === 0 ? "text-foreground" : "text-muted-foreground"}>
              {numerals[i]}. {s}
            </li>
          </Fragment>
        ))}
      </ol>

      {!bag || lines.length === 0 ? (
        <div className="flex flex-col items-start gap-8 py-10 md:py-16">
          <div>
            <h1 className="font-heading text-display font-light">{t.title}</h1>
            <p className="mt-4 font-heading text-h2">{t.empty}</p>
            <p className="mt-2 max-w-lg text-muted-foreground">{t.emptyBody}</p>
          </div>
          <Link href="/collection" className={statusAction.primary}>
            {t.toCollection}
          </Link>
        </div>
      ) : (
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-16">
          <div>
            <h1 className="font-heading text-display font-light">{t.title}</h1>
            <p className="mt-2 text-muted-foreground">
              {bag.count === 1 ? t.countOne : t.count.replace("{count}", bag.count.toLocaleString(locale))} · {t.intro}
            </p>
            <ul className="mt-8 divide-y divide-border/70 border-t border-border/70">
              {lines.map((line) => (
                <li key={line.id}>
                  <Line line={line} dict={dict} locale={locale} currency={bag.currency} country={bag.country} />
                </li>
              ))}
            </ul>
            <Link href="/collection" className="mt-6 inline-flex min-h-11 items-center text-small underline underline-offset-4 hover:text-muted-foreground">
              {t.continue}
            </Link>
          </div>

          <aside className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
            <section aria-labelledby="sum-title" data-ground="dark" className="flex flex-col gap-5 bg-espresso p-6 text-ivory md:p-8">
              <h2 id="sum-title" className="font-heading text-h2">
                {t.summary}
              </h2>
              {addresses.length > 0 && <ShipTo addresses={addresses} selected={shipTo?.id ?? null} />}
              <dl className="flex flex-col gap-2.5 text-small">
                {lines.map((l) => (
                  <div key={l.id} className="flex items-baseline justify-between gap-4">
                    <dt className="text-ivory/80">
                      {l.name}
                      {l.quantity > 1 && <> × {l.quantity.toLocaleString(locale)}</>}
                    </dt>
                    <dd>{l.unitPrice === null ? "—" : <bdi>{formatMoney(l.unitPrice * l.quantity, bag.currency)}</bdi>}</dd>
                  </div>
                ))}
                {bag.discount && (
                  <div className="flex items-baseline justify-between gap-4 text-gold-soft">
                    <dt>{t.codeLine.replace("{code}", bag.discount.code)}</dt>
                    <dd>
                      <bdi>− {formatMoney(bag.discount.amount, bag.currency)}</bdi>
                    </dd>
                  </div>
                )}
                {priced && bag.delivery && (
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-ivory/80">{t.shipping}</dt>
                    <dd>{t.included}</dd>
                  </div>
                )}
              </dl>
              {bag.discountError && (
                <p role="status" className="text-small text-gold-soft">
                  {t.codeNotApplied.replace("{code}", bag.discountError.code).replace("{reason}", t.codeErrors[bag.discountError.reason])}
                </p>
              )}
              <DiscountField applied={bag.discount?.code ?? null} />
              <div className="border-t border-ivory/20 pt-5">
                <div className="flex items-baseline justify-between gap-4">
                  <span>{t.total}</span>
                  <span className="font-heading text-h1">{priced ? <bdi>{formatMoney(bag.total, bag.currency)}</bdi> : "—"}</span>
                </div>
                <p className="mt-1 text-small text-ivory/70">{view === "global" ? dict.price.includedGlobal : dict.price.included}</p>
                {bag.country && bag.currency === "usd" && <p className="mt-1 text-small text-ivory/70">{dict.market.currencyNote.usd}</p>}
              </div>
              <CheckoutButton disabled={!bag.ready} onDark />
              <p className="-mt-2 text-center text-small text-ivory/70">{dict.footer.payments}</p>
            </section>

            <section className="ticket flex flex-col gap-1.5 p-5">
              <p className="font-heading text-h3">{t.giftTitle}</p>
              <p className="text-small text-muted-foreground">{t.giftBody}</p>
            </section>

            <ul className="flex flex-col gap-2 text-small text-muted-foreground">
              <li className="flex gap-2">
                <span aria-hidden="true">—</span>
                <span>
                  {bag.country ? t.shipNote.replace("{country}", countryName(bag.country, locale)) : dict.market.unknown}{" "}
                  <CountrySwitcher country={bag.country} className="text-foreground" />
                </span>
              </li>
              <li className="flex gap-2">
                <span aria-hidden="true">—</span>
                <span>{t.changeAfter}</span>
              </li>
              {house.whatsappUrl && (
                <li className="flex gap-2">
                  <span aria-hidden="true">—</span>
                  <span>
                    {t.questions}{" "}
                    <a href={house.whatsappUrl} target="_blank" rel="noopener noreferrer" className="text-foreground underline underline-offset-4">
                      {t.whatsappUs}
                    </a>
                  </span>
                </li>
              )}
              {!customer && (
                <li className="flex gap-2">
                  <span aria-hidden="true">—</span>
                  <span>
                    <Link href="/account/sign-in?next=/cart" className="text-foreground underline underline-offset-4">
                      {dict.account.prompt.action}
                    </Link>{" "}
                    · {dict.account.prompt.bag}
                  </span>
                </li>
              )}
            </ul>
          </aside>
        </div>
      )}
    </div>
  );
}

function Line({
  line,
  dict,
  locale,
  currency,
  country,
}: {
  line: BagLine;
  dict: Dictionary;
  locale: string;
  currency: Currency;
  country: string | null;
}) {
  const t = dict.cart;
  const fields = dict.measure.fields;
  const unavailable = line.unitPrice === null;
  const signature = parseMeasurements(line.measurements);

  return (
    <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-5 py-8 md:grid-cols-[9rem_minmax(0,1fr)] md:gap-8">
      <Link href={line.href} aria-label={line.name} className="relative aspect-[4/5] overflow-hidden bg-muted">
        {line.image ? (
          <Image src={line.image.url} alt={line.image.alt} fill sizes="9rem" className="object-cover" />
        ) : line.drawing ? (
          <DesignTile drawing={line.drawing} label={line.name} id={`bag-leaves-${line.id}`} className="absolute inset-0" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-espresso p-3 text-center font-heading text-lg text-champagne">
            {t.custom}
          </div>
        )}
      </Link>
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p dir={line.code ? "ltr" : undefined} className="text-xs tracking-[0.2em] text-muted-foreground uppercase rtl:text-end">
              {line.code ?? t.custom}
            </p>
            <Link href={line.href} className="font-heading text-2xl leading-tight hover:opacity-70 md:text-3xl">
              {line.name}
            </Link>
          </div>
          {!unavailable && (
            <div className="shrink-0 pt-1 text-end">
              <p>
                <bdi>{formatMoney(line.unitPrice! * line.quantity, currency)}</bdi>
              </p>
              {line.quantity > 1 && (
                <p className="text-xs text-muted-foreground">
                  {t.each.replace("{price}", formatMoney(line.unitPrice!, currency))}
                </p>
              )}
            </div>
          )}
        </div>

        {unavailable && (
          <p className="text-sm text-destructive">
            {line.unavailableHere && country
              ? dict.market.notHereNote.replace("{country}", countryName(country, locale))
              : t.unavailableNote}
          </p>
        )}

        {line.needsMeasurements && !unavailable && (
          <p className="text-sm text-destructive">
            {t.remeasureNote}{" "}
            <Link href={line.href} className="underline underline-offset-4">
              {t.remeasureCta}
            </Link>
          </p>
        )}

        {line.choices.length > 0 && (
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm">
            {line.choices.map((c) => (
              <div key={c.label} className="contents">
                <dt className="text-muted-foreground">{c.label}</dt>
                <dd className="break-words">{c.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {line.priceWas !== null && (
          <p role="note" className="border-s-2 border-gold bg-muted px-3 py-2 text-small">
            {t.priceChanged.replace("{price}", formatMoney(line.priceWas, currency))}
          </p>
        )}

        {/* The ticket, compact: her drawing and her numbers. */}
        <div className="ticket grid grid-cols-[4rem_minmax(0,1fr)] gap-4 p-4 text-small sm:grid-cols-[5rem_minmax(0,1fr)]">
          {signature ? <SignatureDrawing measurements={signature} label={dict.measure.drawingLabel} /> : <span />}
          <div className="flex min-w-0 flex-col gap-2">
            <p className="text-caption tracking-[0.2em] text-gold-ink uppercase">{dict.measure.ticketYou}</p>
            <dl className="grid grid-cols-1 gap-x-6 gap-y-1 xl:grid-cols-2">
              {measurementRows(line.measurements).map((r) => (
                <div key={r.key} className="flex items-baseline gap-1.5">
                  <dt className="whitespace-nowrap text-muted-foreground">{fields[r.key].label}</dt>
                  <span aria-hidden="true" className="leader" />
                  <dd className="tabular-nums">
                    <bdi>{formatMeasurement(r.key, r.value, r.unit, locale, dict.measure.units)}</bdi>
                  </dd>
                </div>
              ))}
            </dl>
            {line.notes && <p className="break-words text-muted-foreground italic">“{line.notes}”</p>}
          </div>
        </div>

        <LineControls lineId={line.id} quantity={line.quantity} />
      </div>
    </div>
  );
}
