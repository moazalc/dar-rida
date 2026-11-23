import type { Metadata } from "next";
import { TrackForm } from "@/components/orders/track-form";
import Link from "@/components/locale-link";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = (await getDictionary(await getLocale())).checkout.track;
  return { title: t.metaTitle, robots: { index: false } };
}

/** Guests follow an order (and change its measurements before cutting) with its number and the email they paid with. */
export default async function TrackPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = (await searchParams).number;
  const number = typeof raw === "string" && /^DR-\d{1,10}$/.test(raw) ? raw : "";
  const dict = await getDictionary(await getLocale());
  const t = dict.checkout.track;

  return (
    <div className="mx-auto grid max-w-[90rem] gap-12 px-4 pt-14 pb-24 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:px-12 md:pt-20 md:pb-32">
      <div className="flex flex-col gap-4">
        <h1 className="font-heading text-display font-light">{t.title}</h1>
        <p className="max-w-md text-muted-foreground">{t.intro}</p>
        <p className="text-small text-muted-foreground">
          <Link href="/account/sign-in?next=/account" className="underline underline-offset-4 hover:text-foreground">
            {t.signIn}
          </Link>
        </p>
      </div>
      <TrackForm initialNumber={number} />
    </div>
  );
}
