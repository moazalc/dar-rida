import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DesignForm } from "@/components/collection/design-form";
import { DesignTile } from "@/components/collection/design-tile";
import { SaveButton } from "@/components/commerce/save-button";
import { ProductCard } from "@/components/collection/product-card";
import { ProductGallery } from "@/components/collection/product-gallery";
import { Price } from "@/components/commerce/price";
import { NeedleIcon, WhatsAppIcon } from "@/components/icons";
import Link from "@/components/locale-link";
import { getCountry } from "@/lib/country";
import { savedProfiles } from "@/lib/customers";
import { getDesign, getLook } from "@/lib/designs";
import { getHouse } from "@/lib/house";
import { whatsappLink } from "@/lib/house-format";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/locale";
import { countryName, formatMoney, marketView } from "@/lib/markets";
import { addDays, deliveryDays, makingDays } from "@/lib/orders/fulfilment";
import { payloadClient } from "@/lib/payload";
import { approvedReviews, reviewSummary } from "@/lib/reviews/server";
import { Rating } from "@/components/commerce/rating";
import { ReviewList } from "@/components/reviews/review-list";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await getLocale();
  const design = await getDesign((await params).slug, locale);
  if (!design) return {};
  const image = design.images[0];
  return {
    title: `${design.code} · ${design.name} — ${(await getDictionary(locale)).common.brandName}`,
    description: design.description.slice(0, 160),
    openGraph: image ? { images: [{ url: image.url, width: image.width, height: image.height }] } : undefined,
  };
}

const sectionClass = "group border-t border-border/70";
const summaryClass = "flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 font-heading text-h3 [&::-webkit-details-marker]:hidden";

export default async function DesignPage({ params }: Props) {
  const { slug } = await params;
  const locale = await getLocale();
  const [dict, design, country] = await Promise.all([getDictionary(locale), getDesign(slug, locale), getCountry()]);
  if (!design) notFound();
  const t = dict.product;
  const payload = await payloadClient();
  const [settings, shipping, look, house, profiles, reviews, stars] = await Promise.all([
    payload.findGlobal({ slug: "store-settings", locale }),
    payload.findGlobal({ slug: "shipping" }),
    getLook(design, locale),
    getHouse(locale),
    savedProfiles(),
    approvedReviews(locale, design.id),
    reviewSummary(design.id),
  ]);
  const view = marketView(country);
  const leadTime = design.leadTime ?? settings.defaultLeadTime;
  const courierDays = country ? deliveryDays(country, shipping) : null;
  // An honest estimate only when both making and delivery times are known.
  const arrives =
    courierDays !== null
      ? new Intl.DateTimeFormat(locale, { day: "numeric", month: "long" }).format(
          addDays(new Date(), makingDays([design.makingDays], settings.defaultMakingDays ?? 0) + courierDays),
        )
      : null;
  const priceLabel = design.price === null ? null : formatMoney(design.price, design.currency);
  const included = view === "global" ? dict.price.includedGlobal : dict.price.included;
  const askWhatsapp = whatsappLink(house.whatsapp, `${design.code} ${design.name}`);

  // Product structured data, so search results can show the price and photo.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${design.code} ${design.name}`,
    description: design.description,
    image: design.images.map((i) => i.url),
    offers:
      design.price === null
        ? undefined
        : {
            "@type": "Offer",
            price: (design.price / 100).toFixed(2),
            priceCurrency: design.currency.toUpperCase(),
            availability: "https://schema.org/PreOrder",
          },
  };

  const fabricCare = [design.composition, design.care].filter(Boolean).join("\n\n");

  return (
    <div className="mx-auto max-w-[90rem] pb-24 md:px-12 md:pb-32">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <nav aria-label="Breadcrumb" className="px-4 py-5 text-small text-muted-foreground md:px-0">
        <Link href="/collection" className="hover:text-foreground">
          {dict.collection.eyebrow}
        </Link>
        {design.cut && (
          <>
            <span aria-hidden="true"> / </span>
            <Link href={`/collection?cut=${encodeURIComponent(design.cut)}`} className="hover:text-foreground">
              {design.cut}
            </Link>
          </>
        )}
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{design.name}</span>
      </nav>

      <div className="grid gap-10 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-12 lg:gap-16">
        <div>
          <ProductGallery
            images={design.images}
            title={design.name}
            fallback={<DesignTile drawing={design.drawing} label={design.name} id="design-leaves" className="aspect-[4/5] w-full" />}
          />
        </div>

        {/* The buy column stays on screen while the photos scroll. */}
        <div className="flex flex-col gap-7 px-4 md:sticky md:top-24 md:self-start md:px-0">
          <div className="flex flex-col gap-2">
            <p className="text-caption tracking-[0.2em] text-muted-foreground uppercase">
              <bdi dir="ltr">{design.code}</bdi>
              {design.cut && <> · {design.cut}</>} · {t.madeToOrder}
            </p>
            <div className="flex items-start justify-between gap-4">
              <h1 className="font-heading text-display font-light">{design.name}</h1>
              <SaveButton designId={design.id} name={design.name} className="-me-2 mt-1 shrink-0 border border-border/70 hover:bg-muted" />
            </div>
            {stars && (
              <a href="#reviews-title" className="inline-flex min-h-11 items-center gap-2 self-start text-small text-muted-foreground hover:text-foreground">
                <Rating value={stars.average} label={dict.reviews.stars.replace("{rating}", stars.average.toLocaleString(locale))} />
                <span className="underline underline-offset-4">
                  {(stars.count === 1 ? dict.reviews.summaryOne : dict.reviews.summary)
                    .replace("{average}", stars.average.toLocaleString(locale))
                    .replace("{count}", stars.count.toLocaleString(locale))}
                </span>
              </a>
            )}
          </div>

          {design.price === null ? (
            <div className="ticket flex flex-col gap-3 p-5">
              <p className="font-heading text-h3">{t.notHereTitle}</p>
              <p className="text-small text-muted-foreground">
                {t.notHereBody.replace("{country}", country ? countryName(country, locale) : "—")}
              </p>
            </div>
          ) : (
            <Price minor={design.price} currency={design.currency} market={view} labels={dict.price} local={design.localPrice} />
          )}

          <p className="text-body leading-relaxed text-foreground/85">{design.description}</p>

          <p className="flex items-start gap-3 border-y border-border/70 py-4 text-small">
            <NeedleIcon className="mt-0.5 shrink-0 text-gold" />
            <span>
              {leadTime ? t.madeFor.replace("{leadTime}", leadTime) : t.leadTimeFallback}
              {arrives && <> {t.arrives.replace("{date}", arrives)}</>}
            </span>
          </p>

          <DesignForm slug={design.slug} available={design.price !== null} profiles={profiles} priceLabel={priceLabel} />

          {/* Help with fit: a fitting in the UAE, a question everywhere else. */}
          <div className="flex flex-col gap-3">
            <p className="text-small text-muted-foreground">{t.fitHelp}</p>
            <div className="flex flex-wrap gap-2.5">
              {view === "uae" ? (
                <Link href="/appointments" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line-strong px-4 text-small hover:bg-muted">
                  <NeedleIcon className="size-[18px] text-gold" />
                  {t.bookFitting}
                </Link>
              ) : (
                <Link href="/contact?topic=fit" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line-strong px-4 text-small hover:bg-muted">
                  {t.askFit}
                </Link>
              )}
              {askWhatsapp && (
                <a
                  href={askWhatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line-strong px-4 text-small hover:bg-muted"
                >
                  <WhatsAppIcon className="size-[18px]" />
                  {t.askWhatsapp}
                </a>
              )}
            </div>
          </div>

          <div className="border-b border-border/70">
            {fabricCare && (
              <details className={sectionClass} open>
                <summary className={summaryClass}>
                  {t.sections.fabricCare}
                  <span aria-hidden="true" className="text-gold group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="pb-5 whitespace-pre-line text-small text-foreground/85">{fabricCare}</p>
              </details>
            )}
            {design.origin && (
              <details className={sectionClass}>
                <summary className={summaryClass}>
                  {t.sections.howMade}
                  <span aria-hidden="true" className="text-gold group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="pb-5 whitespace-pre-line text-small text-foreground/85">{design.origin}</p>
              </details>
            )}
            <details className={sectionClass}>
              <summary className={summaryClass}>
                {t.sections.delivery}
                <span aria-hidden="true" className="text-gold group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="pb-5 text-small text-foreground/85">
                {included}.{courierDays !== null && <> {t.deliveryDays.replace("{days}", courierDays.toLocaleString(locale))}</>}{" "}
                <Link href="/shipping" className="underline underline-offset-4">
                  {dict.footer.links.shipping}
                </Link>
              </p>
            </details>
            <details className={sectionClass}>
              <summary className={summaryClass}>
                {t.sections.changes}
                <span aria-hidden="true" className="text-gold group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="pb-5 text-small text-foreground/85">
                {t.changesBody}{" "}
                <Link href="/returns" className="underline underline-offset-4">
                  {t.changesLink}
                </Link>
              </p>
            </details>
          </div>
        </div>
      </div>

      {reviews.length > 0 && (
        <section aria-labelledby="reviews-title" className="mt-20 border-t border-border/70 px-4 pt-12 md:mt-28 md:px-0 md:pt-16">
          <h2 id="reviews-title" className="scroll-mt-28 font-heading text-h1 font-light">
            {dict.reviews.title}
          </h2>
          <div className="mt-8 md:mt-10">
            <ReviewList reviews={reviews} dict={dict} locale={locale} />
          </div>
        </section>
      )}

      {look.length > 0 && (
        <section aria-labelledby="look-title" className="mt-20 border-t border-border/70 px-4 pt-12 md:mt-28 md:px-0 md:pt-16">
          <h2 id="look-title" className="font-heading text-h1 font-light">
            {t.completeTheLook}
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:mt-10 md:gap-x-6 lg:grid-cols-4">
            {look.map((d) => (
              <li key={d.id}>
                <ProductCard design={d} dict={dict} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
