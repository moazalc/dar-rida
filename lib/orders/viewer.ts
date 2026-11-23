import "server-only";

import { cookies } from "next/headers";
import type { Order } from "@/cms/payload-types";
import { customerOrder, getCustomer } from "@/lib/customers";
import { payloadClient } from "@/lib/payload";
import { ORDER_ACCESS_COOKIE, parseGrants, verifyOrderGrant } from "./access";

/**
 * An order the current visitor may see: her own when signed in, or one she
 * opened with Track order on this device. Null otherwise (also while unpaid).
 */
export async function findViewableOrder(number: string): Promise<{ order: Order; as: "customer" | "guest" } | null> {
  if (!/^DR-\d{1,10}$/.test(number)) return null;
  const customer = await getCustomer().catch(() => null);
  if (customer) {
    const own = await customerOrder(customer, number);
    if (own) return { order: own, as: "customer" };
  }
  const grants = parseGrants((await cookies()).get(ORDER_ACCESS_COOKIE)?.value);
  if (!grants.some((g) => verifyOrderGrant(g, number))) return null;
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: "orders",
    where: { and: [{ number: { equals: number } }, { status: { not_equals: "pending_payment" } }] },
    limit: 1,
    depth: 0,
  });
  return docs[0] ? { order: docs[0], as: "guest" } : null;
}

/** Track order: the order with this number paid with this email, or null. */
export async function findOrderByEmail(number: string, email: string): Promise<Order | null> {
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: "orders",
    where: {
      and: [{ number: { equals: number } }, { customerEmail: { equals: email } }, { status: { not_equals: "pending_payment" } }],
    },
    limit: 1,
    depth: 0,
  });
  return docs[0] ?? null;
}
