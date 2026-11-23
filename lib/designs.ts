import "server-only";

import type { Design, Media, Tag } from "@/cms/payload-types";
import type { FilterTag } from "@/lib/collection-filter";
import type { Locale } from "@/lib/i18n/config";
import { designPrice } from "@/lib/cart/pricing";
import { getCountry } from "@/lib/country";
import { marketFor, marketView, toMinor, type Currency, type Market } from "@/lib/markets";
import { mediaPath } from "@/lib/media";
import { payloadClient } from "@/lib/payload";

export type ShopDesign = {
  id: number;
  code: string;
  slug: string;
  name: string;
  description: string;
  cut: string | null;
  tagline: string | null;
  /** Colour, fabric, details, occasion: the collection's filters. */
  tags: FilterTag[];
  /** In the visitor's market, in minor units; null when it has no price there yet. */
  price: number | null;
  currency: Currency;
  /** Libya, once the owner switches LYD on and enters one: her LYD price, shown only (the market price is charged). */
  localPrice: { minor: number; code: "LYD" } | null;
  leadTime: string | null;
  /** Team-set making time; null uses the store default. Server-side only, for the delivery estimate. */
  makingDays: number | null;
  composition: string | null;
  care: string | null;
  origin: string | null;
  /** The owners' "Complete your look" picks, in order. */
  lookIds: number[];
  drawing: Design["drawing"];
  images: { url: string; alt: string; width: number; height: number }[];
};

function toShop(d: Design, market: Market, lyd: boolean): ShopDesign {
  return {
    id: d.id,
    code: d.code,
    slug: d.slug,
    name: d.name,
    description: d.description,
    cut: d.cut?.trim() || null,
    tagline: d.tagline?.trim() || null,
    tags: (d.tags ?? [])
      .filter((t): t is Tag => typeof t === "object" && t !== null && Boolean(t.name))
      .map((t) => ({ id: t.id, kind: t.kind, name: t.name, swatch: t.swatch ?? null })),
    price: designPrice(d, market),
    currency: market.currency,
    localPrice: lyd && toMinor(d.priceLyd) !== null ? { minor: toMinor(d.priceLyd)!, code: "LYD" } : null,
    leadTime: d.leadTime ?? null,
    makingDays: d.makingDays ?? null,
    composition: d.composition?.trim() || null,
    care: d.care?.trim() || null,
    origin: d.origin?.trim() || null,
    lookIds: (d.completeTheLook ?? []).map((l) => (typeof l === "object" ? l.id : l)),
    drawing: d.drawing,
    images: (d.images ?? [])
      .filter((m): m is Media => typeof m === "object" && m !== null && Boolean(m.url))
      .map((m) => ({ url: mediaPath(m.url!), alt: m.alt ?? d.name, width: m.width ?? 1200, height: m.height ?? 1500 })),
  };
}

const shop = (view: { market: Market; lyd: boolean }) => (d: Design) => toShop(d, view.market, view.lyd);

/** The visitor's market, and whether she sees the owner's LYD prices (Libya, once switched on). */
async function shopView(): Promise<{ market: Market; lyd: boolean }> {
  const country = await getCountry();
  if (marketView(country) !== "libya") return { market: marketFor(country), lyd: false };
  const settings = await (await payloadClient()).findGlobal({ slug: "store-settings", depth: 0 });
  return { market: marketFor(country), lyd: Boolean(settings.showLyd) };
}

const active = { active: { equals: true } } as const;

/** The designs on sale, in the owners' order. */
export async function listDesigns(locale: Locale): Promise<ShopDesign[]> {
  const payload = await payloadClient();
  const { docs } = await payload.find({ collection: "designs", where: active, sort: "sortOrder", locale, depth: 1, limit: 100 });
  // A design with no price in her market is hidden; its own page says so if she has the link.
  return docs.map(shop(await shopView())).filter((d) => d.price !== null);
}

export async function getDesign(slug: string, locale: Locale): Promise<ShopDesign | null> {
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: "designs",
    where: { and: [active, { slug: { equals: slug } }] },
    locale,
    depth: 1,
    limit: 1,
  });
  return docs[0] ? shop(await shopView())(docs[0]) : null;
}

/**
 * Up to four pieces to show under a design: the owners' picks that are still on
 * sale, or else other pieces from the collection.
 */
export async function getLook(design: ShopDesign, locale: Locale): Promise<ShopDesign[]> {
  const payload = await payloadClient();
  const others = { id: { not_equals: design.id } };
  if (design.lookIds.length) {
    const { docs } = await payload.find({
      collection: "designs",
      where: { and: [active, others, { id: { in: design.lookIds } }] },
      locale,
      depth: 1,
      limit: 4,
    });
    const order = new Map(design.lookIds.map((id, i) => [id, i]));
    if (docs.length)
      return docs
        .sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0))
        .map(shop(await shopView()))
        .filter((d) => d.price !== null);
  }
  const { docs } = await payload.find({ collection: "designs", where: { and: [active, others] }, sort: "sortOrder", locale, depth: 1, limit: 4 });
  return docs.map(shop(await shopView())).filter((d) => d.price !== null);
}

/** Active designs whose code, name, description or cut match, in either language. */
export async function searchDesigns(query: string, locale: Locale): Promise<ShopDesign[]> {
  const q = query.trim().slice(0, 100);
  if (!q) return [];
  const payload = await payloadClient();
  const fields = ["code", "slug", "name", "description", "cut"] as const;
  const matches = await Promise.all(
    (["en", "ar"] as const).map((l) =>
      payload.find({
        collection: "designs",
        where: { and: [active, { or: fields.map((f) => ({ [f]: { like: q } })) }] },
        locale: l,
        depth: 0,
        limit: 100,
      }),
    ),
  );
  const ids = [...new Set(matches.flatMap((m) => m.docs.map((d) => d.id)))];
  if (!ids.length) return [];
  const { docs } = await payload.find({ collection: "designs", where: { id: { in: ids } }, sort: "sortOrder", locale, depth: 1, limit: 100 });
  return docs.map(shop(await shopView())).filter((d) => d.price !== null);
}

export type SavedCard = {
  id: number;
  slug: string;
  code: string;
  name: string;
  cut: string | null;
  price: number | null;
  currency: Currency;
  localPrice: ShopDesign["localPrice"];
  image: { url: string; alt: string } | null;
  drawing: Design["drawing"];
  /** "removed": switched off by the owner; "notHere": no price in her market. */
  state: "ok" | "removed" | "notHere";
};

/** Saved designs in the given order. Deleted ones drop out; switched-off or unpriced ones stay, marked. */
export async function listSavedDesigns(ids: number[], locale: Locale): Promise<SavedCard[]> {
  if (!ids.length) return [];
  const payload = await payloadClient();
  const { docs } = await payload.find({ collection: "designs", where: { id: { in: ids } }, locale, depth: 1, limit: ids.length });
  const view = await shopView();
  const byId = new Map(docs.map((d) => [d.id, d]));
  return ids.flatMap((id) => {
    const d = byId.get(id);
    if (!d) return [];
    const s = toShop(d, view.market, view.lyd);
    const state: SavedCard["state"] = d.active === false ? "removed" : s.price === null ? "notHere" : "ok";
    return [
      {
        id: s.id,
        slug: s.slug,
        code: s.code,
        name: s.name,
        cut: s.cut,
        price: s.price,
        currency: s.currency,
        localPrice: s.localPrice,
        image: s.images[0] ? { url: s.images[0].url, alt: s.images[0].alt } : null,
        drawing: s.drawing,
        state,
      },
    ];
  });
}
