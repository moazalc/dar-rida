"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "@/components/locale-link";
import { DesignTile } from "@/components/collection/design-tile";
import { useI18n } from "@/components/providers/i18n-provider";
import { useSaved } from "@/components/providers/saved-provider";
import { savedCards } from "@/app/(frontend)/saved/actions";
import type { SavedCard } from "@/lib/designs";
import { formatLocalMoney, formatMoney } from "@/lib/markets";

/** Her saved designs, newest first, each removable; ones she can no longer order stay, marked, until she removes them. */
export function SavedGrid() {
  const { dict, locale } = useI18n();
  const t = dict.saved;
  const { ids, ready, toggle, signedIn } = useSaved();
  const key = ids.join(",");
  const [loaded, setLoaded] = useState<{ key: string; cards: SavedCard[] } | null>(null);

  useEffect(() => {
    if (!ready) return;
    let live = true;
    const list = key ? key.split(",").map(Number) : [];
    void savedCards(list, locale).then((cards) => live && setLoaded({ key, cards }));
    return () => {
      live = false;
    };
  }, [key, locale, ready]);

  // While a removal round-trips, hide the removed card straight away.
  const cards = (loaded?.cards ?? []).filter((c) => ids.includes(c.id));
  const loading = !loaded;

  if (!loading && cards.length === 0) {
    return (
      <div className="ticket mt-10 flex max-w-xl flex-col gap-3 p-8">
        <p className="font-heading text-h2">{t.empty}</p>
        <p className="text-small text-muted-foreground">{t.emptyBody}</p>
        <Link href="/collection" className="mt-2 inline-flex min-h-12 items-center self-start rounded-lg bg-primary px-6 font-medium text-primary-foreground">
          {dict.nav.collection}
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-10 flex flex-col gap-8" aria-busy={loading || undefined}>
      {!signedIn && cards.length > 0 && (
        <p className="text-small text-muted-foreground">
          {t.guestNote}{" "}
          <Link href="/account/sign-in?next=/saved" className="underline underline-offset-4">
            {dict.account.signInLink}
          </Link>
        </p>
      )}
      <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
        {cards.map((c) => {
          const off = c.state !== "ok";
          const tile = c.image ? (
            <Image src={c.image.url} alt={c.image.alt} fill sizes="(min-width: 1024px) 22vw, 45vw" className="object-cover" />
          ) : (
            <DesignTile drawing={c.drawing} label={c.name} id={`saved-leaves-${c.id}`} className="absolute inset-0" />
          );
          return (
            <li key={c.id} className="flex flex-col gap-3">
              <div className={off ? "relative aspect-[4/5] overflow-hidden bg-muted opacity-60 grayscale" : "relative aspect-[4/5] overflow-hidden bg-muted"}>
                {off ? tile : <Link href={`/collection/${c.slug}`} aria-label={c.name} className="absolute inset-0">{tile}</Link>}
              </div>
              <div className="flex flex-col gap-1">
                <p className="text-caption tracking-[0.16em] text-muted-foreground uppercase">
                  <bdi dir="ltr">{c.code}</bdi>
                  {c.cut && <> · {c.cut}</>}
                </p>
                <p className="font-heading text-h3 font-medium">
                  {off ? c.name : <Link href={`/collection/${c.slug}`}>{c.name}</Link>}
                </p>
                <p className="text-small">
                  {c.state === "removed" ? (
                    <span className="text-muted-foreground">{t.removed}</span>
                  ) : c.state === "notHere" || c.price === null ? (
                    <span className="text-muted-foreground">{dict.market.notHere}</span>
                  ) : (
                    <bdi>{c.localPrice ? formatLocalMoney(c.localPrice.minor, c.localPrice.code) : formatMoney(c.price, c.currency)}</bdi>
                  )}
                </p>
              </div>
              <button type="button" onClick={() => toggle(c.id)} className="inline-flex min-h-11 items-center self-start text-small text-muted-foreground underline underline-offset-4 hover:text-foreground">
                {t.remove}
                <span className="sr-only"> {c.name}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
