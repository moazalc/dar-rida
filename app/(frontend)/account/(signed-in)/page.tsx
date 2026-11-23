import type { Metadata } from "next";
import Link from "@/components/locale-link";
import { StatusBadge } from "@/components/account/status-badge";
import { OrderTimeline } from "@/components/orders/order-timeline";
import { statusAction } from "@/components/status-page";
import { customerStatus } from "@/lib/account";
import { customerOrders, requireCustomer } from "@/lib/customers";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/locale";
import { formatMoney, type Currency } from "@/lib/markets";
import { parseMeasurements } from "@/lib/measurements";
import { timelineSteps } from "@/lib/orders/timeline";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary(await getLocale());
  const t = dict.account;
  return { title: `${t.orders.title} — ${dict.common.brandName}`, robots: { index: false } };
}

/** Her account's front page: a greeting, the order still on its way, her file at the atelier, then every order. */
export default async function AccountPage() {
  const customer = await requireCustomer("/account");
  const locale = await getLocale();
  const dict = await getDictionary(locale);
  const t = dict.account.orders;
  const orders = await customerOrders(customer);
  const date = new Intl.DateTimeFormat(locale === "ar" ? "ar-AE" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
  const first = customer.name?.trim().split(/\s+/)[0];
  const open = orders.find((o) => o.status === "paid" || o.status === "in_production" || o.status === "shipped");
  const sets = (customer.profiles ?? []).filter((p) => parseMeasurements(p.measurements)).length;
  const name = (l: NonNullable<(typeof orders)[number]["lines"]>[number]) =>
    l.kind === "custom" ? dict.cart.customName : locale === "ar" && l.nameAr ? l.nameAr : l.name;

  return (
    <section className="flex flex-col gap-14">
      <div>
        <h1 className="font-heading text-5xl leading-tight font-light md:text-6xl">{first ? t.greeting.replace("{name}", first) : t.greetingNoName}</h1>
      </div>

      {open && (
        <section aria-labelledby="latest-title" className="ticket grid gap-8 p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:p-8">
          <div className="flex flex-col gap-3">
            <h2 id="latest-title" className="text-caption tracking-[0.16em] text-muted-foreground uppercase">
              {t.latest}
            </h2>
            <p dir="ltr" className="font-heading text-h1 font-light rtl:text-end">
              {open.number}
            </p>
            <p className="text-small text-muted-foreground">{(open.lines ?? []).map(name).join(" · ")}</p>
            <StatusBadge status={customerStatus(open.status)!} label={t.status[customerStatus(open.status)!]} />
            <Link href={`/account/orders/${open.number}`} className="mt-2 inline-flex min-h-11 items-center self-start underline underline-offset-4">
              {t.viewOrder}
            </Link>
          </div>
          <OrderTimeline steps={timelineSteps(open)} dict={dict} locale={locale} />
        </section>
      )}

      <section aria-labelledby="file-title">
        <h2 id="file-title" className="text-caption tracking-[0.16em] text-muted-foreground uppercase">
          {t.shortcuts}
        </h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-3">
          <li>
            <Link href="/account/measurements" className="ticket flex min-h-24 flex-col justify-between gap-2 p-5 transition-colors hover:bg-linen/60">
              <span className="font-heading text-h3">{dict.account.nav.measurements}</span>
              <span className="text-small text-muted-foreground">
                {sets === 0 ? t.measurementsNone : sets === 1 ? t.measurementsOne : t.measurementsCount.replace("{count}", sets.toLocaleString(locale))}
              </span>
            </Link>
          </li>
          <li>
            <Link href="/saved" className="ticket flex min-h-24 flex-col justify-between gap-2 p-5 transition-colors hover:bg-linen/60">
              <span className="font-heading text-h3">{dict.account.nav.saved}</span>
              <span className="text-small text-muted-foreground">{t.savedLink}</span>
            </Link>
          </li>
          <li>
            <Link href="/account/addresses" className="ticket flex min-h-24 flex-col justify-between gap-2 p-5 transition-colors hover:bg-linen/60">
              <span className="font-heading text-h3">{dict.account.nav.addresses}</span>
              <span className="text-small text-muted-foreground">{t.addressesHint}</span>
            </Link>
          </li>
        </ul>
      </section>

      <section aria-labelledby="history-title">
        <h2 id="history-title" className="font-heading text-h1 font-light">
          {t.history}
        </h2>
        {orders.length === 0 ? (
          <div className="mt-6 flex flex-col items-start gap-6">
            <div>
              <p className="font-heading text-3xl">{t.empty}</p>
              <p className="mt-2 text-muted-foreground">{t.emptyBody}</p>
            </div>
            <Link href="/collection" className={statusAction.primary}>
              {t.shop}
            </Link>
          </div>
        ) : (
          <ul className="mt-6 divide-y divide-border/60 border-y border-border/60">
            {orders.map((order) => {
              const status = customerStatus(order.status)!;
              const pieces = (order.lines ?? []).reduce((n, l) => n + l.quantity, 0);
              return (
                <li key={order.id}>
                  <Link
                    href={`/account/orders/${order.number}`}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-1 py-5 transition-colors hover:bg-linen/60 md:px-3"
                  >
                    <p className="flex flex-wrap items-baseline gap-x-3">
                      <span dir="ltr" className="font-heading text-2xl">
                        {order.number}
                      </span>
                      <span className="text-sm text-muted-foreground">{t.placed.replace("{date}", date.format(new Date(order.createdAt)))}</span>
                    </p>
                    <p className="text-end">
                      <bdi>{formatMoney(order.total, (order.currency as Currency) || "usd")}</bdi>
                    </p>
                    <p className="truncate text-sm text-muted-foreground">
                      {pieces === 1 ? t.piecesOne : t.pieces.replace("{count}", pieces.toLocaleString(locale))} — {(order.lines ?? []).map(name).join(" · ")}
                    </p>
                    <p className="text-end">
                      <StatusBadge status={status} label={t.status[status]} />
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </section>
  );
}
