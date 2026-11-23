import { SaveProfileFromOrder } from "@/components/account/save-profile-from-order";
import { StatusBadge } from "@/components/account/status-badge";
import { WhatsAppIcon } from "@/components/icons";
import Link from "@/components/locale-link";
import { SignatureDrawing } from "@/components/measure/signature-drawing";
import { EditPieceMeasurements } from "@/components/orders/edit-piece-measurements";
import { OrderTimeline } from "@/components/orders/order-timeline";
import type { Order } from "@/cms/payload-types";
import { customerStatus } from "@/lib/account";
import { describeConfig } from "@/lib/configurator/describe";
import type { House } from "@/lib/house";
import { whatsappLink } from "@/lib/house-format";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { countryName, formatMoney, isCountry, type Currency } from "@/lib/markets";
import { formatMeasurement, measurementRows, parseMeasurements, type StoredMeasurements } from "@/lib/measurements";
import { canEditMeasurements } from "@/lib/orders/access";
import { CARRIERS, isCarrier } from "@/lib/orders/fulfilment";
import { timelineSteps } from "@/lib/orders/timeline";

/**
 * One order, for her account and for Track order: where it is, each piece with
 * its drawing (measurements editable until cutting starts), what was paid,
 * where it goes, and help.
 */
export function OrderView({
  order,
  as,
  dict,
  locale,
  house,
  profileDefaultName,
}: {
  order: Order;
  as: "customer" | "guest";
  dict: Dictionary;
  locale: string;
  house: House;
  profileDefaultName: string;
}) {
  const t = dict.account.order;
  const status = customerStatus(order.status)!;
  const currency = ((order.currency as Currency) || "usd") as Currency;
  const money = (minor: number) => formatMoney(minor, currency);
  const date = new Intl.DateTimeFormat(locale === "ar" ? "ar-AE" : locale, { day: "numeric", month: "long", year: "numeric" });
  const a = order.shippingAddress;
  const country = a?.country && isCountry(a.country) ? countryName(a.country, locale) : a?.country;
  const address = [order.customerName, a?.line1, a?.line2, [a?.city, a?.state, a?.postalCode].filter(Boolean).join(", "), country].filter(Boolean);
  const carrier = order.carrier && isCarrier(order.carrier) && order.carrier !== "other" ? CARRIERS[order.carrier].name : null;
  const shipped = order.shippedAt && (order.status === "shipped" || order.status === "completed");
  const editable = canEditMeasurements(order.status);
  const steps = timelineSteps(order);
  const askWhatsapp = whatsappLink(house.whatsapp, order.number ?? undefined);

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border/70 pb-6">
        <div>
          <h1 dir="ltr" className="font-heading text-display font-light rtl:text-end">
            {order.number}
          </h1>
          <p className="mt-1 text-small text-muted-foreground">{t.placed.replace("{date}", date.format(new Date(order.createdAt)))}</p>
        </div>
        <StatusBadge status={status} label={dict.account.orders.status[status]} />
      </div>

      {shipped && (
        <div className="ticket mt-6 flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="text-small">
            <p>
              {(carrier ? t.shippedOn.replace("{carrier}", carrier) : t.shippedOnNoCarrier).replace("{date}", date.format(new Date(order.shippedAt!)))}
            </p>
            {order.trackingNumber && (
              <p className="mt-1 text-muted-foreground">
                {t.trackingNumber}: <bdi dir="ltr">{order.trackingNumber}</bdi>
              </p>
            )}
          </div>
          {order.trackingUrl && order.status === "shipped" && (
            <a
              href={order.trackingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center rounded-lg bg-primary px-6 font-medium text-primary-foreground"
            >
              {t.track}
            </a>
          )}
        </div>
      )}

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
        <div className="flex flex-col gap-12">
          {steps.length > 0 && <OrderTimeline steps={steps} dict={dict} locale={locale} />}

          <section aria-labelledby="pieces-title" className="flex flex-col gap-6">
            <h2 id="pieces-title" className="font-heading text-h2">
              {dict.checkout.pieces}
            </h2>
            {editable && <p className="text-small text-muted-foreground">{dict.checkout.changeUntil}</p>}
            <ul className="flex flex-col gap-8">
              {(order.lines ?? []).map((line) => {
                const name = line.kind === "custom" ? dict.cart.customName : locale === "ar" && line.nameAr ? line.nameAr : line.name;
                const choices = line.kind === "custom" ? describeConfig(line.config, dict) : [];
                const m = parseMeasurements(line.measurements);
                return (
                  <li key={line.id} className="flex flex-col gap-4 border-t border-border/70 pt-6">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-heading text-h2">{name}</p>
                        {line.quantity > 1 && <p className="text-small text-muted-foreground">{t.quantity.replace("{count}", line.quantity.toLocaleString(locale))}</p>}
                      </div>
                      <p className="shrink-0 pt-1">
                        <bdi>{money(line.unitPrice * line.quantity)}</bdi>
                      </p>
                    </div>
                    {choices.length > 0 && (
                      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-small">
                        {choices.map((c) => (
                          <div key={c.label} className="contents">
                            <dt className="text-muted-foreground">{c.label}</dt>
                            <dd>{c.value}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                    {editable && line.id ? (
                      <EditPieceMeasurements number={order.number!} lineId={line.id} value={m} title={dict.measure.title} />
                    ) : (
                      <div className="ticket grid grid-cols-[5rem_minmax(0,1fr)] gap-5 p-5 text-small">
                        {m ? <SignatureDrawing measurements={m} label={dict.measure.drawingLabel} /> : <span />}
                        <dl className="flex flex-col gap-1">
                          {measurementRows(line.measurements as StoredMeasurements).map((r) => (
                            <div key={r.key} className="flex items-baseline gap-2">
                              <dt className="whitespace-nowrap text-muted-foreground">{dict.measure.fields[r.key].label}</dt>
                              <span aria-hidden="true" className="leader" />
                              <dd className="tabular-nums">
                                <bdi>{formatMeasurement(r.key, r.value, r.unit, locale, dict.measure.units)}</bdi>
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    )}
                    {!editable && order.status === "in_production" && <p className="text-small text-muted-foreground">{dict.checkout.edit.locked}</p>}
                    {line.notes && <p className="text-small text-muted-foreground italic">“{line.notes}”</p>}
                    {as === "customer" && line.id && line.measurements.unit !== "legacy" && (
                      <SaveProfileFromOrder order={order.number!} line={line.id} defaultName={profileDefaultName} />
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        <aside className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
          <section data-ground="dark" className="flex flex-col gap-2.5 bg-espresso p-6 text-small text-ivory">
            <div className="flex justify-between gap-4">
              <span className="text-ivory/80">{t.subtotal}</span>
              <bdi>{money(order.subtotal)}</bdi>
            </div>
            {order.discount ? (
              <div className="flex justify-between gap-4 text-gold-soft">
                <span>{dict.cart.codeLine.replace("{code}", order.discountCode ?? "")}</span>
                <bdi>− {money(order.discount)}</bdi>
              </div>
            ) : null}
            <div className="flex justify-between gap-4">
              <span className="text-ivory/80">{t.shipping}</span>
              <span>{order.shipping ? <bdi>{money(order.shipping)}</bdi> : dict.cart.included}</span>
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-4 border-t border-ivory/20 pt-3">
              <span>{t.total}</span>
              <span className="font-heading text-h2">
                <bdi>{money(order.total)}</bdi>
              </span>
            </div>
          </section>

          {address.length > 0 && (
            <div className="text-small">
              <p className="text-caption tracking-[0.16em] text-muted-foreground uppercase">{t.shipTo}</p>
              <address className="mt-2 not-italic">
                {address.map((l, i) => (
                  <span key={i} className="block">
                    <bdi>{l}</bdi>
                  </span>
                ))}
              </address>
            </div>
          )}

          {order.gift && (
            <div className="ticket p-5 text-small">
              <p className="font-heading text-h3">{dict.cart.giftTitle}</p>
              {order.giftNote && <p className="mt-1 text-muted-foreground italic">“{order.giftNote}”</p>}
            </div>
          )}

          <div className="flex flex-col gap-2 text-small">
            <p className="text-muted-foreground">{dict.checkout.help}</p>
            {askWhatsapp && (
              <a href={askWhatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 underline underline-offset-4">
                <WhatsAppIcon className="size-[18px]" />
                {dict.cart.whatsappUs}
              </a>
            )}
            <Link href={`/contact?order=${encodeURIComponent(order.number ?? "")}`} className="inline-flex min-h-11 items-center underline underline-offset-4">
              {dict.footer.links.contact}
            </Link>
          </div>
        </aside>
      </div>
    </section>
  );
}
