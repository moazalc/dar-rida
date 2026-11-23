import { describe, expect, it } from "vitest";
import { evaluateDiscount, normalizeCode, type DiscountRule } from "@/lib/discounts";

const now = new Date("2026-12-01T12:00:00Z");
const rule = (over: Partial<DiscountRule> = {}): DiscountRule => ({
  code: "EID10",
  active: true,
  kind: "percent",
  percent: 10,
  amountUsd: null,
  amountAed: null,
  markets: [],
  designs: [],
  startsAt: null,
  endsAt: null,
  maxUses: null,
  uses: 0,
  oncePerCustomer: false,
  ...over,
});
const lines = [
  { designId: 1, total: 145000 },
  { designId: 2, total: 145000 },
];
const ctx = { market: "uae" as const, currency: "aed" as const, lines, now, customerId: null, customerUsedIt: false };

describe("normalizeCode", () => {
  it("trims, uppercases and drops spaces", () => {
    expect(normalizeCode("  eid 10 ")).toBe("EID10");
  });
  it("refuses anything that is not a plausible code", () => {
    expect(normalizeCode("")).toBeNull();
    expect(normalizeCode("<script>")).toBeNull();
    expect(normalizeCode("A".repeat(41))).toBeNull();
  });
});

describe("evaluateDiscount", () => {
  it("takes a percentage off the whole bag", () => {
    expect(evaluateDiscount(rule(), ctx)).toEqual({ ok: true, amount: 29000 });
  });

  it("takes a fixed amount in the bag's currency, never more than the bag", () => {
    expect(evaluateDiscount(rule({ kind: "fixed", percent: null, amountAed: 200 }), ctx)).toEqual({ ok: true, amount: 20000 });
    expect(evaluateDiscount(rule({ kind: "fixed", percent: null, amountAed: 99999 }), ctx)).toEqual({ ok: true, amount: 290000 });
  });

  it("has no fixed amount in a currency the owner left empty", () => {
    expect(evaluateDiscount(rule({ kind: "fixed", percent: null, amountUsd: 50 }), ctx)).toEqual({ ok: false, reason: "wrongMarket" });
  });

  it("only counts the designs it is for", () => {
    expect(evaluateDiscount(rule({ designs: [2] }), ctx)).toEqual({ ok: true, amount: 14500 });
    expect(evaluateDiscount(rule({ designs: [9] }), ctx)).toEqual({ ok: false, reason: "wrongDesign" });
  });

  it("gives a specific reason for each refusal", () => {
    expect(evaluateDiscount(null, ctx)).toEqual({ ok: false, reason: "notFound" });
    expect(evaluateDiscount(rule({ active: false }), ctx)).toEqual({ ok: false, reason: "notFound" });
    expect(evaluateDiscount(rule({ endsAt: "2026-11-30T00:00:00Z" }), ctx)).toEqual({ ok: false, reason: "expired" });
    expect(evaluateDiscount(rule({ startsAt: "2026-12-05T00:00:00Z" }), ctx)).toEqual({ ok: false, reason: "notStarted" });
    expect(evaluateDiscount(rule({ markets: ["global"] }), ctx)).toEqual({ ok: false, reason: "wrongMarket" });
    expect(evaluateDiscount(rule({ maxUses: 5, uses: 5 }), ctx)).toEqual({ ok: false, reason: "usedUp" });
  });

  it("needs a signed-in customer for a once-per-customer code, and refuses a second use", () => {
    expect(evaluateDiscount(rule({ oncePerCustomer: true }), ctx)).toEqual({ ok: false, reason: "signIn" });
    expect(evaluateDiscount(rule({ oncePerCustomer: true }), { ...ctx, customerId: 7 })).toEqual({ ok: true, amount: 29000 });
    expect(evaluateDiscount(rule({ oncePerCustomer: true }), { ...ctx, customerId: 7, customerUsedIt: true })).toEqual({ ok: false, reason: "onceOnly" });
  });

  it("rounds a percentage down to whole minor units", () => {
    expect(evaluateDiscount(rule({ percent: 15 }), { ...ctx, lines: [{ designId: 1, total: 99999 }] })).toEqual({ ok: true, amount: 14999 });
  });
});
