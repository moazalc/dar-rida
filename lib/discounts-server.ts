import "server-only";

import type { DiscountCode } from "@/cms/payload-types";
import type { DiscountRule } from "@/lib/discounts";
import type { MarketView } from "@/lib/markets";
import { payloadClient } from "@/lib/payload";

function toRule(d: DiscountCode): DiscountRule {
  return {
    code: d.code,
    active: d.active !== false,
    kind: d.kind,
    percent: d.percent ?? null,
    amountUsd: d.amountUsd ?? null,
    amountAed: d.amountAed ?? null,
    markets: (d.markets ?? []) as MarketView[],
    designs: (d.designs ?? []).map((x) => (typeof x === "object" ? x.id : x)),
    startsAt: d.startsAt ?? null,
    endsAt: d.endsAt ?? null,
    maxUses: d.maxUses ?? null,
    uses: d.uses ?? 0,
    oncePerCustomer: Boolean(d.oncePerCustomer),
  };
}

/** The code's rules as the owner set them, or null when there is no such code. */
export async function findDiscountRule(code: string): Promise<DiscountRule | null> {
  const payload = await payloadClient();
  const { docs } = await payload.find({ collection: "discount-codes", where: { code: { equals: code } }, limit: 1, depth: 0 });
  return docs[0] ? toRule(docs[0]) : null;
}

/** Whether this customer already has a paid order with this code. */
export async function customerUsedCode(customerId: number, code: string): Promise<boolean> {
  const payload = await payloadClient();
  const { totalDocs } = await payload.count({
    collection: "orders",
    where: {
      and: [
        { customer: { equals: customerId } },
        { discountCode: { equals: code } },
        { status: { not_in: ["pending_payment", "cancelled"] } },
      ],
    },
  });
  return totalDocs > 0;
}

/** After an order with a code is paid: one more use. */
export async function countCodeUse(code: string): Promise<void> {
  const payload = await payloadClient();
  const { docs } = await payload.find({ collection: "discount-codes", where: { code: { equals: code } }, limit: 1, depth: 0 });
  const doc = docs[0];
  if (doc) await payload.update({ collection: "discount-codes", id: doc.id, data: { uses: (doc.uses ?? 0) + 1 }, depth: 0 });
}
