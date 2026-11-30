import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { APPOINTMENTS_OPEN } from "@/lib/features";
import { AppointmentForm, type TypeCard } from "@/components/appointments/appointment-form";
import { PageIntro, pageFrame } from "@/components/page-intro";
import { APPOINTMENT_TYPES, appointmentTypes, type AppointmentType } from "@/lib/appointments";
import { getCountry } from "@/lib/country";
import { getHouse } from "@/lib/house";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/locale";
import { marketView } from "@/lib/markets";

export async function generateMetadata(): Promise<Metadata> {
  if (!APPOINTMENTS_OPEN) return {};
  const t = (await getDictionary(await getLocale())).info.appointments;
  return { title: t.metaTitle, description: t.intro };
}

/**
 * Request help with measuring. The fitting is offered in the UAE only, the
 * WhatsApp check once the house's number is set; times and fees show only
 * once the owner has filled them in.
 */
export default async function AppointmentsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (!APPOINTMENTS_OPEN) notFound();
  const raw = (await searchParams).type;
  const wanted = (Array.isArray(raw) ? raw[0] : raw) as AppointmentType | undefined;
  const locale = await getLocale();
  const [dict, country, house] = await Promise.all([getDictionary(locale), getCountry(), getHouse(locale)]);
  const t = dict.info.appointments;
  const offered = appointmentTypes(marketView(country), Boolean(house.whatsapp));

  const cards: TypeCard[] = offered.map((type) => {
    const facts: string[] = [];
    if (type === "video" && house.videoMinutes) facts.push(t.minutes.replace("{n}", house.videoMinutes.toLocaleString(locale)));
    if (type === "fitting") {
      if (house.homeCities) facts.push(t.cities.replace("{cities}", house.homeCities));
      if (house.homeFee !== null) facts.push(house.homeFee === 0 ? t.free : t.fee.replace("{fee}", house.homeFee.toLocaleString(locale)));
    }
    return { type, ...t.types[type], facts };
  });

  return (
    <div className={pageFrame}>
      <PageIntro eyebrow={t.eyebrow} title={t.title} intro={t.intro} />
      {house.replyTime && <p className="mt-4 text-small text-muted-foreground">{t.replyIn.replace("{time}", house.replyTime)}</p>}
      <div className="relative mt-14 max-w-5xl">
        <AppointmentForm cards={cards} initial={wanted && APPOINTMENT_TYPES.includes(wanted) ? wanted : null} />
      </div>
    </div>
  );
}
