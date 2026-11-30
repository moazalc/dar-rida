import { type RidaModel, ridaModels } from "@/components/drawings/rida-drawings";
import { AppointmentTicket } from "@/components/home/appointment-ticket";
import { CollectionReveal } from "@/components/home/collection-reveal";
import { Hero } from "@/components/home/hero";
import { HomeReviews } from "@/components/home/home-reviews";
import { RidaShow } from "@/components/home/rida-show";
import { getCountry } from "@/lib/country";
import { APPOINTMENTS_OPEN } from "@/lib/features";
import { getHouse } from "@/lib/house";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/locale";
import { marketView } from "@/lib/markets";
import { approvedReviews } from "@/lib/reviews/server";

/**
 * Home, staged like a show: the atelier film closing into a frame, a flight
 * through the arch into the collection, then each design in its own scene.
 * After that, reviews one at a time (only once the owner has approved some).
 */
export default async function Home() {
  const locale = await getLocale();
  const [dict, country, house, reviews] = await Promise.all([getDictionary(locale), getCountry(), getHouse(locale), approvedReviews(locale, undefined, 6)]);
  const view = marketView(country);
  const t = dict.home;
  const c = t.collectionRow;
  const month = new Intl.DateTimeFormat(locale === "ar" ? "ar-AE" : locale, { month: "long", year: "numeric" });

  return (
    <>
      <Hero t={t.hero} />
      <CollectionReveal t={{ wordStart: c.wordStart, wordEnd: c.wordEnd, eyebrow: c.eyebrow, title: c.title }} />
      {ridaModels.map((slug, i) => (
        <RidaShow key={slug} slug={slug} index={i} total={ridaModels.length} model={c.models[i]!} shots={c.shots} view={c.view} dark={i % 2 === 0} />
      ))}
      {reviews.length > 0 && (
        <HomeReviews
          reviews={reviews.map((r) => {
            const k = ridaModels.indexOf(r.design?.slug as RidaModel);
            return {
              id: r.id,
              body: r.body,
              name: r.name,
              rating: r.rating,
              meta: `${dict.reviews.verified} · ${month.format(new Date(r.createdAt))}`,
              design: r.design ? { ...r.design, code: k >= 0 ? (c.models[k]?.code ?? null) : null } : null,
              photo: r.photo ? { url: r.photo.url } : null,
            };
          })}
          t={{ ...t.reviews, stars: dict.reviews.stars }}
        />
      )}
      {APPOINTMENTS_OPEN && <AppointmentTicket dict={dict} view={view} whatsappUrl={house.whatsappUrl} />}
    </>
  );
}
