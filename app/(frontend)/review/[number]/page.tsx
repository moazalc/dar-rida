import type { Metadata } from "next";
import Image from "next/image";
import { DesignTile } from "@/components/collection/design-tile";
import Link from "@/components/locale-link";
import { pageFrame } from "@/components/page-intro";
import { ReviewForm } from "@/components/reviews/review-form";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/locale";
import { reviewContext } from "@/lib/reviews/server";

type Props = { params: Promise<{ number: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata(): Promise<Metadata> {
  const t = (await getDictionary(await getLocale())).reviews.page;
  return { title: t.metaTitle, robots: { index: false, follow: false }, referrer: "no-referrer" };
}

/** Opened from the "how was it?" email. The signed key in the link is the only way in. */
export default async function ReviewPage({ params, searchParams }: Props) {
  const number = decodeURIComponent((await params).number);
  const rawKey = (await searchParams).k;
  const key = (Array.isArray(rawKey) ? rawKey[0] : rawKey) ?? "";
  const locale = await getLocale();
  const dict = await getDictionary(locale);
  const t = dict.reviews.page;
  const ctx = await reviewContext(number, key, locale);

  const message = (text: string) => (
    <div className="ticket mt-10 flex max-w-xl flex-col gap-4 p-8">
      <p>{text}</p>
      <Link href="/contact" className="self-start underline underline-offset-4">
        {dict.footer.links.contact}
      </Link>
    </div>
  );

  return (
    <div className={pageFrame}>
      <p className="text-caption tracking-[0.16em] text-muted-foreground uppercase">
        <bdi dir="ltr">{t.eyebrow.replace("{number}", number)}</bdi>
      </p>
      <h1 className="mt-2 font-heading text-5xl font-light md:text-7xl">{t.title}</h1>

      {ctx.state === "invalid" && message(t.invalid)}
      {ctx.state === "notYet" && message(t.notYet)}
      {ctx.state === "open" && (
        <>
          <p className="mt-4 max-w-2xl text-muted-foreground">{t.intro}</p>
          {ctx.designs.every((d) => ctx.reviewed.includes(d.id)) ? (
            <p className="ticket mt-10 max-w-xl p-8">{t.done}</p>
          ) : (
            <ul className="mt-12 flex flex-col gap-14">
              {ctx.designs
                .filter((d) => !ctx.reviewed.includes(d.id))
                .map((d) => (
                  <li key={d.id} className="grid gap-8 border-t border-border/70 pt-8 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-12">
                    <div className="relative aspect-[4/5] w-40 overflow-hidden bg-muted md:w-auto">
                      {d.image ? (
                        <Image src={d.image} alt="" fill sizes="12rem" className="object-cover" />
                      ) : (
                        <DesignTile drawing={d.drawing} label={d.name} id={`review-leaves-${d.id}`} className="absolute inset-0" />
                      )}
                    </div>
                    <div className="flex max-w-xl flex-col gap-6">
                      <h2 className="font-heading text-h1 font-light">{d.name}</h2>
                      <ReviewForm number={number} k={key} designId={d.id} designName={d.name} />
                    </div>
                  </li>
                ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
