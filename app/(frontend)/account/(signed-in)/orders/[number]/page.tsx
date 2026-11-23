import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/locale-link";
import { OrderView } from "@/components/orders/order-view";
import { customerOrder, requireCustomer } from "@/lib/customers";
import { getHouse } from "@/lib/house";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/locale";

type Params = { params: Promise<{ number: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { number } = await params;
  const t = (await getDictionary(await getLocale())).account.order;
  return { title: t.metaTitle.replace("{number}", decodeURIComponent(number)), robots: { index: false } };
}

export default async function OrderPage({ params }: Params) {
  const number = decodeURIComponent((await params).number);
  const customer = await requireCustomer(`/account/orders/${number}`);
  const order = await customerOrder(customer, number);
  if (!order) notFound();

  const locale = await getLocale();
  const [dict, house] = await Promise.all([getDictionary(locale), getHouse(locale)]);

  return (
    <div className="flex flex-col gap-6">
      <Link href="/account" className="inline-flex min-h-11 items-center self-start text-small text-muted-foreground underline underline-offset-4 hover:text-foreground">
        {dict.account.order.back}
      </Link>
      <OrderView
        order={order}
        as="customer"
        dict={dict}
        locale={locale}
        house={house}
        profileDefaultName={(customer.profiles ?? []).length === 0 ? dict.account.profiles.defaultName : ""}
      />
    </div>
  );
}
