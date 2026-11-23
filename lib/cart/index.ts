import "server-only";

import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import type { Cart, Design, Media } from "@/cms/payload-types";
import { mergeLines } from "@/lib/account";
import { describeConfig } from "@/lib/configurator/describe";
import type { Config } from "@/lib/configurator/options";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { parseMeasurements, type Measurements, type StoredMeasurements } from "@/lib/measurements";
import { mediaPath } from "@/lib/media";
import { getCountry } from "@/lib/country";
import { marketFor, type Country, type Currency, type Market } from "@/lib/markets";
import { getCustomer } from "@/lib/customers";
import { payloadClient } from "@/lib/payload";
import { deliveryFor, type Delivery } from "@/lib/shipping";
import { evaluateDiscount, normalizeCode, type DiscountRefusal } from "@/lib/discounts";
import { customerUsedCode, findDiscountRule } from "@/lib/discounts-server";
import { marketView } from "@/lib/markets";
import { unitPrice, type PricedDesign } from "./pricing";

// The bag lives in the database, found by a random token in an httpOnly
// cookie. Only Server Actions may set the cookie, so reads never create a bag.

export const CART_COOKIE = "dr_cart";
const TOKEN = /^[A-Za-z0-9_-]{32,64}$/;
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // matches how long untouched bags are kept

export type NewLine =
  | { kind: "design"; design: number; measurements: Measurements; notes: string; quantity: number; priceSeen?: { minor: number; currency: Currency } | null }
  | { kind: "custom"; config: Config; measurements: Measurements; notes: string; quantity: number };

async function cartToken(): Promise<string | null> {
  const value = (await cookies()).get(CART_COOKIE)?.value;
  return value && TOKEN.test(value) ? value : null;
}

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: COOKIE_MAX_AGE,
};

function ownerId(cart: Cart): number | null {
  return typeof cart.customer === "object" && cart.customer ? cart.customer.id : (cart.customer ?? null);
}

/**
 * The current visitor's bag, or null if they have none yet: the one in the
 * cookie, or for a signed-in customer on a new device, their account's bag.
 * A bag that belongs to someone else's account is never shown.
 */
export async function findCart(depth = 0): Promise<Cart | null> {
  const [token, customer] = await Promise.all([cartToken(), getCustomer().catch(() => null)]);
  const payload = await payloadClient();
  if (token) {
    const { docs } = await payload.find({ collection: "carts", where: { token: { equals: token } }, limit: 1, depth });
    const cart = docs[0];
    if (cart && (ownerId(cart) === null || ownerId(cart) === customer?.id)) return cart;
  }
  if (!customer) return null;
  const { docs } = await payload.find({ collection: "carts", where: { customer: { equals: customer.id } }, limit: 1, depth });
  return docs[0] ?? null;
}

/** For Server Actions: the visitor's bag, created (and its cookie set) on first use. */
export async function findOrCreateCart(): Promise<Cart> {
  const existing = await findCart();
  const store = await cookies();
  const token = existing?.token ?? randomBytes(24).toString("base64url");
  // Refresh the cookie on every change, so an active bag never expires.
  store.set(CART_COOKIE, token, cookieOptions);
  if (existing) return existing;
  const payload = await payloadClient();
  // New bags are a natural moment to clear out ones untouched for a month.
  // Account bags are kept: they follow the customer, however long she is away.
  const cutoff = new Date(Date.now() - COOKIE_MAX_AGE * 1000).toISOString();
  await payload
    .delete({ collection: "carts", where: { and: [{ updatedAt: { less_than: cutoff } }, { customer: { exists: false } }] } })
    .catch((error) => console.error("Pruning old bags failed", error));
  const customer = await getCustomer().catch(() => null);
  return payload.create({ collection: "carts", data: { token, lines: [], customer: customer?.id } });
}

/**
 * Right after signing in: this device's bag joins the account's. With no
 * account bag yet, the device's bag becomes it; with both, the device's lines
 * move into the account's bag and the device's is deleted. Either way the
 * cookie ends up pointing at the account's bag. For route handlers and
 * Server Actions only (it sets the cookie).
 */
export async function adoptBag(customerId: number): Promise<void> {
  const payload = await payloadClient();
  const store = await cookies();
  const token = await cartToken();
  const device = token
    ? (await payload.find({ collection: "carts", where: { token: { equals: token } }, limit: 1, depth: 0 })).docs[0]
    : undefined;
  const account = (await payload.find({ collection: "carts", where: { customer: { equals: customerId } }, limit: 1, depth: 0 })).docs[0];

  // Someone else's bag on this device stays theirs; this customer gets their own.
  const deviceIsMine = device && (ownerId(device) === null || ownerId(device) === customerId);

  if (account && deviceIsMine && device.id !== account.id) {
    const lines = mergeLines(plainLines(account), plainLines(device));
    await payload.update({ collection: "carts", id: account.id, data: { lines } });
    await payload.delete({ collection: "carts", id: device.id });
    store.set(CART_COOKIE, account.token, cookieOptions);
  } else if (account) {
    store.set(CART_COOKIE, account.token, cookieOptions);
  } else if (deviceIsMine) {
    if (ownerId(device) === null) await payload.update({ collection: "carts", id: device.id, data: { customer: customerId } });
  } else if (device) {
    store.delete(CART_COOKIE);
  }
}

/** On signing out, so the next person on this device starts with an empty bag. */
export async function forgetBag(): Promise<void> {
  (await cookies()).delete(CART_COOKIE);
}

type StoredLine = NonNullable<Cart["lines"]>[number];

function plainLines(cart: Cart): StoredLine[] {
  return (cart.lines ?? []).map((l) => ({
    ...l,
    design: typeof l.design === "object" && l.design ? l.design.id : l.design,
  }));
}

async function saveLines(cart: Cart, lines: StoredLine[]) {
  const payload = await payloadClient();
  await payload.update({ collection: "carts", id: cart.id, data: { lines } });
}

export async function addLine(line: NewLine) {
  const cart = await findOrCreateCart();
  const lines = plainLines(cart);
  if (lines.length >= 20) throw new Error("Bag is full");
  lines.push(
    line.kind === "design"
      ? {
          kind: "design",
          design: line.design,
          measurements: line.measurements,
          notes: line.notes,
          quantity: line.quantity,
          priceSeen: line.priceSeen?.minor ?? null,
          currencySeen: line.priceSeen?.currency ?? null,
        }
      : { kind: "custom", config: line.config, measurements: line.measurements, notes: line.notes, quantity: line.quantity },
  );
  await saveLines(cart, lines);
}

/** Set a line's quantity; 0 removes it. Unknown line ids are ignored. */
export async function setLineQuantity(lineId: string, quantity: number) {
  const cart = await findCart();
  if (!cart) return;
  const lines = plainLines(cart);
  const next =
    quantity === 0 ? lines.filter((l) => l.id !== lineId) : lines.map((l) => (l.id === lineId ? { ...l, quantity } : l));
  await saveLines(cart, next);
}

/** How many pieces are in the bag, for the header badge. Never throws: a broken badge must not break a page. */
export async function cartCount(): Promise<number> {
  try {
    const cart = await findCart();
    return Math.min((cart?.lines ?? []).reduce((n, l) => n + l.quantity, 0), 99);
  } catch (error) {
    console.error("Reading the bag count failed", error);
    return 0;
  }
}

export type BagLine = {
  id: string;
  kind: "design" | "custom";
  href: string;
  code: string | null;
  name: string;
  /** English name, for the order snapshot. */
  nameEn: string;
  nameAr: string | null;
  drawing: Design["drawing"] | null;
  image: { url: string; alt: string; width: number; height: number } | null;
  config: Config | null;
  choices: { label: string; value: string }[];
  measurements: StoredMeasurements;
  notes: string;
  quantity: number;
  /** Minor units of the bag's currency, or null when it can't be bought. */
  unitPrice: number | null;
  /** Its price when she added it, when that differs from today's (same currency). */
  priceWas: number | null;
  /** The design is on sale, just not priced in this market yet. */
  unavailableHere: boolean;
  /** Saved before the measurements changed (waist replaced height): measure again before checkout. */
  needsMeasurements: boolean;
  designId: number | null;
};

export type Bag = {
  cart: Cart;
  lines: BagLine[];
  count: number;
  /** Where it ships, which decides the market. Null until known. */
  country: Country | null;
  market: Market;
  currency: Currency;
  /** Minor units. */
  subtotal: number;
  /** Delivery zone and usual days; null until the country is known or while the bag is empty. Never a fee: it's in the price. */
  delivery: Delivery | null;
  /** The code she entered and what it takes off (minor units), when it applies. */
  discount: { code: string; amount: number } | null;
  /** The code she entered and why it doesn't apply right now. */
  discountError: { code: string; reason: DiscountRefusal } | null;
  /** What she pays, minor units: the subtotal less any discount, everything included. */
  total: number;
  /** Every line can be bought, has today's measurements, and the country is known. */
  ready: boolean;
};

/**
 * The bag with names, pictures and prices filled in for the given language.
 * Prices come from the designs and store settings as they are now.
 */
export async function loadBag(locale: Locale, dict: Dictionary): Promise<Bag | null> {
  const cart = await findCart();
  if (!cart) return null;
  return priceCart(cart, locale, dict);
}

export async function priceCart(cart: Cart, locale: Locale, dict: Dictionary, dictEn?: Dictionary): Promise<Bag> {
  const payload = await payloadClient();
  const country = await getCountry();
  const market = marketFor(country);
  const stored = plainLines(cart);
  const ids = [...new Set(stored.map((l) => l.design).filter((id): id is number => typeof id === "number"))];

  const [local, english, ar, settings, shippingSettings] = await Promise.all([
    ids.length
      ? payload.find({ collection: "designs", where: { id: { in: ids } }, locale, depth: 1, limit: ids.length })
      : null,
    ids.length ? payload.find({ collection: "designs", where: { id: { in: ids } }, locale: "en", depth: 0, limit: ids.length }) : null,
    ids.length ? payload.find({ collection: "designs", where: { id: { in: ids } }, locale: "ar", depth: 0, limit: ids.length }) : null,
    payload.findGlobal({ slug: "store-settings" }),
    country && stored.length ? payload.findGlobal({ slug: "shipping" }) : null,
  ]);

  const designs = new Map<number, Design>((local?.docs ?? []).map((d) => [d.id, d]));
  const namesEn = new Map((english?.docs ?? []).map((d) => [d.id, d.name]));
  const namesAr = new Map((ar?.docs ?? []).map((d) => [d.id, d.name]));
  const priced = new Map<number, PricedDesign>([...designs].map(([id, d]) => [id, d]));

  const lines: BagLine[] = stored.map((l) => {
    const price = unitPrice(
      { kind: l.kind, design: l.design as number | null, quantity: l.quantity },
      priced,
      { usd: settings.customAbayaPrice, aed: settings.customAbayaPriceAed },
      market,
    );
    const onSale = l.kind === "custom" || (typeof l.design === "number" && designs.get(l.design)?.active !== false && designs.has(l.design));
    const base = {
      id: l.id ?? "",
      kind: l.kind,
      measurements: l.measurements,
      notes: l.notes ?? "",
      quantity: l.quantity,
      unitPrice: price,
      priceWas:
        price !== null && typeof l.priceSeen === "number" && l.currencySeen === market.currency && l.priceSeen !== price ? l.priceSeen : null,
      unavailableHere: price === null && onSale,
      needsMeasurements: parseMeasurements(l.measurements) === null,
    };
    if (l.kind === "custom") {
      const choices = describeConfig(l.config, dict);
      return {
        ...base,
        href: "/collection",
        code: null,
        name: dict.cart.customName,
        nameEn: (dictEn ?? dict).cart.customName,
        nameAr: null,
        drawing: null,
        image: null,
        config: (l.config as Config) ?? null,
        choices,
        designId: null,
      };
    }
    const design = typeof l.design === "number" ? designs.get(l.design) : undefined;
    const photo = design?.images?.find((m): m is Media => typeof m === "object" && m !== null);
    return {
      ...base,
      href: design ? `/collection/${design.slug}` : "/collection",
      code: design?.code ?? null,
      name: design?.name ?? dict.cart.unavailable,
      nameEn: (design && namesEn.get(design.id)) || design?.name || "Unavailable design",
      nameAr: (design && namesAr.get(design.id)) || null,
      drawing: design?.drawing ?? null,
      image:
        photo?.url && photo.width && photo.height
          ? { url: mediaPath(photo.url), alt: photo.alt ?? design?.name ?? "", width: photo.width, height: photo.height }
          : null,
      config: null,
      choices: [],
      designId: design?.id ?? null,
    };
  });

  const subtotal = lines.reduce((sum, l) => sum + (l.unitPrice ?? 0) * l.quantity, 0);
  const delivery = country && shippingSettings ? deliveryFor(country, shippingSettings) : null;

  // The code is checked again every time: the bag, the market or the date may have changed.
  let discount: Bag["discount"] = null;
  let discountError: Bag["discountError"] = null;
  const code = normalizeCode(cart.discountCode);
  if (code && lines.length) {
    const customer = await getCustomer().catch(() => null);
    const rule = await findDiscountRule(code);
    const result = evaluateDiscount(rule, {
      market: marketView(country),
      currency: market.currency,
      lines: lines.filter((l) => l.unitPrice !== null).map((l) => ({ designId: l.designId, total: l.unitPrice! * l.quantity })),
      now: new Date(),
      customerId: customer?.id ?? null,
      customerUsedIt: customer && rule?.oncePerCustomer ? await customerUsedCode(customer.id, code) : false,
    });
    if (result.ok) discount = { code, amount: result.amount };
    else discountError = { code, reason: result.reason };
  }
  return {
    cart,
    lines,
    count: lines.reduce((n, l) => n + l.quantity, 0),
    country,
    market,
    currency: market.currency,
    subtotal,
    delivery,
    discount,
    discountError,
    total: subtotal - (discount?.amount ?? 0),
    ready: lines.length > 0 && delivery !== null && lines.every((l) => l.unitPrice !== null && !l.needsMeasurements),
  };
}

/** Empty the bag with this token (after its order is paid). */
export async function emptyCartByToken(token: string) {
  const payload = await payloadClient();
  await payload.update({
    collection: "carts",
    where: { token: { equals: token } },
    data: { lines: [], pendingOrder: null, discountCode: null },
  });
}
