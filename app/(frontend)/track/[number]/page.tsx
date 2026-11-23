import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "@/components/locale-link";
import { OrderView } from "@/components/orders/order-view";
import { getHouse } from "@/lib/house";
import { localePath } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/locale";
import { findViewableOrder } from "@/lib/orders/viewer";

type Params = { params: Promise<{ number: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = (await getDictionary(await getLocale())).account.order;
  return { title: t.metaTitle.replace("{number}", decodeURIComponent((await params).number)), robots: { index: false } };
}

/** An order opened with Track order on this device (or her own, signed in). Anyone else is sent to the form. */
export default async function TrackedOrderPage({ params }: Params) {
  const number = decodeURIComponent((await params).number);
  const locale = await getLocale();
  const found = await findViewableOrder(number);
  if (!found) redirect(localePath(locale, `/track?number=${encodeURIComponent(number)}`));
  const [dict, house] = await Promise.all([getDictionary(locale), getHouse(locale)]);

  return (
    <div className="mx-auto flex max-w-[90rem] flex-col gap-6 px-4 pt-8 pb-24 md:px-12 md:pb-32">
      <Link href="/track" className="inline-flex min-h-11 items-center self-start text-small text-muted-foreground underline underline-offset-4 hover:text-foreground">
        {dict.checkout.track.title}
      </Link>
      <OrderView order={found.order} as={found.as} dict={dict} locale={locale} house={house} profileDefaultName={dict.account.profiles.defaultName} />
    </div>
  );
}
