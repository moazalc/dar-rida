import Image from "next/image";
import { Rating } from "@/components/commerce/rating";
import Link from "@/components/locale-link";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { ShownReview } from "@/lib/reviews/server";

/** Approved reviews as tailor's tickets. `showDesign` names the design (on Home, where they are mixed). */
export function ReviewList({ reviews, dict, locale, showDesign = false }: { reviews: ShownReview[]; dict: Dictionary; locale: string; showDesign?: boolean }) {
  const t = dict.reviews;
  const date = new Intl.DateTimeFormat(locale === "ar" ? "ar-AE" : locale, { month: "long", year: "numeric" });
  return (
    <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {reviews.map((r) => (
        <li key={r.id} className="ticket flex flex-col gap-4 p-6">
          <Rating value={r.rating} label={t.stars.replace("{rating}", String(r.rating))} />
          <p className="whitespace-pre-line">{r.body}</p>
          {r.photo && (
            <div className="relative aspect-square w-28 overflow-hidden bg-muted">
              <Image src={r.photo.url} alt={t.photoAlt.replace("{name}", r.name)} fill sizes="7rem" className="object-cover" />
            </div>
          )}
          <div className="mt-auto flex flex-wrap items-baseline gap-x-2 border-t border-border/60 pt-3 text-small text-muted-foreground">
            <span className="text-foreground">{r.name}</span>
            <span aria-hidden="true">·</span>
            <span>{t.verified}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={r.createdAt}>{date.format(new Date(r.createdAt))}</time>
          </div>
          {showDesign && r.design && (
            <Link href={`/collection/${r.design.slug}`} className="text-small underline underline-offset-4">
              {r.design.name}
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}
