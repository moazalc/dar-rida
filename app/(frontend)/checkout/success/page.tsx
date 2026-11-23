import type { Metadata } from "next";
import { WhatsAppIcon } from "@/components/icons";
import Link from "@/components/locale-link";
import { SignatureDrawing } from "@/components/measure/signature-drawing";
import { OrderTimeline } from "@/components/orders/order-timeline";
import { RefreshWhilePending } from "@/components/orders/refresh-while-pending";
import { StatusPage, statusAction } from "@/components/status-page";
import { getSessionUser } from "@/lib/customers";
import { getHouse } from "@/lib/house";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/locale";
import { formatMoney, type Currency } from "@/lib/markets";
import { formatMeasurement, measurementRows, parseMeasurements, type StoredMeasurements } from "@/lib/measurements";
import { timelineSteps } from "@/lib/orders/timeline";
import { payloadClient } from "@/lib/payload";

export async function generateMetadata(): Promise<Metadata> {
  const t = (await getDictionary(await getLocale())).checkout;
  return { title: t.metaTitle, robots: { index: false } };
}

/**
 * Where Stripe sends the customer after paying. It only reads: the order is
 * marked paid by the webhook, which may land a moment after this page, so
 * until then it looks again every few seconds.
 */
export default async function CheckoutSuccessPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = (await searchParams).session_id;
  const sessionId = typeof raw === "string" && /^cs_[A-Za-z0-9_]{10,200}$/.test(raw) ? raw : null;
  const locale = await getLocale();
  const dict = await getDictionary(locale);
  const t = dict.checkout;

  const order = sessionId
    ? (await (await payloadClient()).find({ collection: "orders", where: { stripeCheckoutSessionId: { equals: sessionId } }, limit: 1, depth: 0 })).docs[0]
    : undefined;

  if (!order || order.status === "pending_payment") {
    return (
      <StatusPage code="✓" title={order ? t.pendingTitle : t.title} body={order ? t.pendingBody : t.unknownBody}>
        {order && <RefreshWhilePending />}
        <Link href="/collection" className={statusAction.secondary}>
          {t.continue}
        </Link>
      </StatusPage>
    );
  }

  const [user, house] = await Promise.all([getSessionUser().catch(() => null), getHouse(locale)]);
  const signedIn = Boolean(user);
  const currency = (order.currency as Currency) || "usd";
  const money = (minor: number) => formatMoney(minor, currency);
  const firstName = order.customerName?.trim().split(/\s+/)[0];
  const lines = order.lines ?? [];
  const count = lines.reduce((n, l) => n + (l.quantity ?? 1), 0);
  const orderHref = signedIn ? `/account/orders/${order.number}` : `/track?number=${encodeURIComponent(order.number ?? "")}`;

  return (
    <div className="mx-auto max-w-[90rem] px-4 pt-10 pb-24 md:px-12 md:pb-32">
      <section className="border-b border-border/70 pb-10">
        <p className="text-caption tracking-[0.24em] text-gold-ink uppercase">
          <bdi dir="ltr">{order.number}</bdi> · {t.paidTitle}
        </p>
        <h1 className="mt-3 font-heading text-display font-light">{firstName ? t.thanks.replace("{name}", firstName) : t.title}</h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          {t.body.replace("{number}", order.number ?? "")} {order.customerEmail && t.emailSent.replace("{email}", order.customerEmail)}
        </p>
        {order.customerEmail && <p className="mt-1 text-small text-muted-foreground">{t.checkEmail}</p>}
      </section>

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16">
        <div className="flex flex-col gap-12">
          <section aria-labelledby="next-title">
            <h2 id="next-title" className="mb-6 font-heading text-h2">
              {t.timeline.title}
            </h2>
            <OrderTimeline steps={timelineSteps(order)} dict={dict} locale={locale} />
            {order.status === "paid" && (
            <div className="ticket mt-2 flex flex-wrap items-center justify-between gap-4 p-5">
              <p className="text-small">{t.changeUntil}</p>
              <Link href={orderHref} className="inline-flex min-h-11 items-center rounded-lg border border-line-strong px-4 text-small hover:bg-muted">
                {t.changeLink}
              </Link>
            </div>
            )}
          </section>

          <section aria-labelledby="pieces-title">
            <h2 id="pieces-title" className="mb-6 font-heading text-h2">
              {t.pieces}
            </h2>
            <ul className="flex flex-col divide-y divide-border/70 border-y border-border/70">
              {lines.map((l, i) => {
                const m = parseMeasurements(l.measurements);
                return (
                  <li key={l.id ?? i} className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-5 py-5">
                    {m ? <SignatureDrawing measurements={m} label={dict.measure.drawingLabel} /> : <span />}
                    <div className="flex flex-col gap-1">
                      <p className="font-heading text-h3">
                        {(locale === "ar" && l.nameAr) || l.name}
                        {(l.quantity ?? 1) > 1 && <> × {l.quantity}</>}
                      </p>
                      <p className="text-small text-muted-foreground">
                        {measurementRows((l.measurements ?? { unit: "in" }) as StoredMeasurements)
                          .map((r) => `${dict.measure.fields[r.key].label} ${formatMeasurement(r.key, r.value, r.unit, locale, dict.measure.units)}`)
                          .join(" · ")}
                      </p>
                      {l.notes && <p className="text-small text-muted-foreground italic">“{l.notes}”</p>}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        <aside className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
          {!signedIn && (
            <section aria-labelledby="keep-title" className="ticket flex flex-col gap-3 p-6">
              <h2 id="keep-title" className="font-heading text-h3">
                {t.keepTitle}
              </h2>
              <p className="text-small text-muted-foreground">{t.keepBody}</p>
              <Link href={`/account/sign-in?next=${encodeURIComponent("/account")}`} className={statusAction.primary}>
                {dict.account.prompt.action}
              </Link>
            </section>
          )}

          <section aria-labelledby="paid-title" data-ground="dark" className="flex flex-col gap-3 bg-espresso p-6 text-small text-ivory">
            <h2 id="paid-title" className="font-heading text-h2">
              {t.paidTitle}
            </h2>
            <div className="flex justify-between gap-4">
              <span className="text-ivory/80">{count === 1 ? dict.cart.countOne : dict.cart.count.replace("{count}", String(count))}</span>
              <bdi>{money(order.subtotal)}</bdi>
            </div>
            {order.discount ? (
              <div className="flex justify-between gap-4 text-gold-soft">
                <span>{dict.cart.codeLine.replace("{code}", order.discountCode ?? "")}</span>
                <bdi>− {money(order.discount)}</bdi>
              </div>
            ) : null}
            <div className="flex items-baseline justify-between gap-4 border-t border-ivory/20 pt-3">
              <span>{t.totalIncluded}</span>
              <span className="font-heading text-h2">
                <bdi>{money(order.total)}</bdi>
              </span>
            </div>
          </section>

          <div className="flex flex-col gap-2.5">
            <Link href={orderHref} className="inline-flex min-h-11 items-center underline underline-offset-4">
              {signedIn ? dict.account.nav.orders : t.trackLink}
            </Link>
            {house.whatsappUrl && (
              <a href={house.whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 underline underline-offset-4">
                <WhatsAppIcon className="size-[18px]" />
                {dict.cart.questions} {dict.cart.whatsappUs}
              </a>
            )}
            <Link href="/collection" className="inline-flex min-h-11 items-center underline underline-offset-4">
              {t.continue}
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
