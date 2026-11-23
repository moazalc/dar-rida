import { TrustBar, trustItems } from "@/components/commerce/trust-bar";
import { AppointmentTicket } from "@/components/home/appointment-ticket";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { MakingStory } from "@/components/home/making-story";
import { RidaCollection } from "@/components/home/rida-collection";
import { section } from "@/components/home/section";
import { ReviewList } from "@/components/reviews/review-list";
import { getCountry } from "@/lib/country";
import { getHouse } from "@/lib/house";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/locale";
import { marketView } from "@/lib/markets";
import { approvedReviews } from "@/lib/reviews/server";

/**
 * Home, in the blueprint's order: the film and the promise, what each market
 * can count on, the collection, how it works, the making, reviews (only once
 * the owner has approved some), and help with measuring.
 */
export default async function Home() {
  const locale = await getLocale();
  const [dict, country, house, reviews] = await Promise.all([getDictionary(locale), getCountry(), getHouse(locale), approvedReviews(locale, undefined, 3)]);
  const view = marketView(country);
  // WhatsApp help is only promised once there is a number to write to.
  const trust = trustItems(view, dict).filter((item) => house.whatsapp || item !== dict.trust.whatsappHelp);
  const t = dict.home;

  return (
    <>
      <Hero dict={dict} />
      <TrustBar items={trust} className="border-t border-ivory/10" />
      <RidaCollection dict={dict} />
      <HowItWorks dict={dict} />
      <MakingStory eyebrow={t.making.eyebrow} title={t.making.title} chapters={t.making.chapters} cta={t.making.cta} />
      {reviews.length > 0 && (
        <section aria-labelledby="home-reviews-title" className="mx-auto max-w-[90rem] px-4 pt-20 md:px-10 md:pt-28 xl:px-18">
          <p className={section.eyebrow}>{t.reviews.eyebrow}</p>
          <h2 id="home-reviews-title" className={`mt-4 ${section.title}`}>
            {t.reviews.title}
          </h2>
          <div className="mt-10">
            <ReviewList reviews={reviews} dict={dict} locale={locale} showDesign />
          </div>
        </section>
      )}
      <AppointmentTicket dict={dict} view={view} whatsappUrl={house.whatsappUrl} />
    </>
  );
}
