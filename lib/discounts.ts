// Discount codes (blueprint F8): the owner sets them up in the admin; the bag
// checks one on every change. Pure, so the rules are tested on their own.

import type { Currency, MarketView } from "@/lib/markets";

export type DiscountRule = {
  code: string;
  active: boolean;
  kind: "percent" | "fixed";
  percent: number | null;
  /** Whole currency units, as entered in the admin. */
  amountUsd: number | null;
  amountAed: number | null;
  /** Empty: every market. */
  markets: MarketView[];
  /** Design ids; empty: every design. */
  designs: number[];
  startsAt: string | null;
  endsAt: string | null;
  maxUses: number | null;
  uses: number;
  oncePerCustomer: boolean;
};

export type DiscountRefusal = "notFound" | "expired" | "notStarted" | "wrongMarket" | "wrongDesign" | "usedUp" | "signIn" | "onceOnly";
export type DiscountResult = { ok: true; amount: number } | { ok: false; reason: DiscountRefusal };

export type DiscountContext = {
  market: MarketView;
  currency: Currency;
  /** Each bag line's design (null for a custom piece) and its total in minor units. */
  lines: { designId: number | null; total: number }[];
  now: Date;
  customerId: number | null;
  /** Whether this customer has a paid order with this code already. */
  customerUsedIt: boolean;
};

/** "eid 10" → "EID10"; null when it can't be a code (so it is never looked up). */
export function normalizeCode(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const code = input.replace(/\s+/g, "").toUpperCase();
  return /^[A-Z0-9_-]{2,40}$/.test(code) ? code : null;
}

export function evaluateDiscount(rule: DiscountRule | null, ctx: DiscountContext): DiscountResult {
  if (!rule || !rule.active) return { ok: false, reason: "notFound" };
  if (rule.startsAt && ctx.now < new Date(rule.startsAt)) return { ok: false, reason: "notStarted" };
  if (rule.endsAt && ctx.now > new Date(rule.endsAt)) return { ok: false, reason: "expired" };
  if (rule.markets.length && !rule.markets.includes(ctx.market)) return { ok: false, reason: "wrongMarket" };
  if (rule.maxUses !== null && rule.uses >= rule.maxUses) return { ok: false, reason: "usedUp" };
  if (rule.oncePerCustomer) {
    if (ctx.customerId === null) return { ok: false, reason: "signIn" };
    if (ctx.customerUsedIt) return { ok: false, reason: "onceOnly" };
  }

  const eligible = ctx.lines
    .filter((l) => !rule.designs.length || (l.designId !== null && rule.designs.includes(l.designId)))
    .reduce((sum, l) => sum + l.total, 0);
  if (eligible <= 0) return { ok: false, reason: "wrongDesign" };

  if (rule.kind === "percent") {
    const pct = Math.min(100, Math.max(0, rule.percent ?? 0));
    return { ok: true, amount: Math.floor((eligible * pct) / 100) };
  }
  const whole = ctx.currency === "aed" ? rule.amountAed : rule.amountUsd;
  if (typeof whole !== "number" || whole <= 0) return { ok: false, reason: "wrongMarket" };
  return { ok: true, amount: Math.min(eligible, Math.round(whole * 100)) };
}
