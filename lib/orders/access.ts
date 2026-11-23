// Who may see and change an order. Signed in: her own orders (lib/customers).
// Guests: Track order checks the number against the email used to pay, then
// leaves a signed grant for that order in a cookie.

import { createHmac, timingSafeEqual } from "node:crypto";

export const ORDER_ACCESS_COOKIE = "dr_orders";
const NUMBER = /^DR-\d{1,10}$/;
const MAX_GRANTS = 5;

function sign(number: string): string {
  const secret = process.env.PAYLOAD_SECRET;
  if (!secret) throw new Error("PAYLOAD_SECRET is not set");
  return createHmac("sha256", secret).update(`order-access:${number}`).digest("base64url").slice(0, 32);
}

/** "DR-1043.<signature>" */
export function signOrderGrant(number: string): string {
  return `${number}.${sign(number)}`;
}

export function verifyOrderGrant(grant: string, number: string): boolean {
  const [n, sig] = grant.split(".");
  if (n !== number || !NUMBER.test(n) || !sig) return false;
  const expected = Buffer.from(sign(n));
  const given = Buffer.from(sig);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/** The grants in the cookie that look like grants (verification happens per order). */
export function parseGrants(cookie: string | null | undefined): string[] {
  return (cookie ?? "")
    .split(",")
    .filter((g) => /^DR-\d{1,10}\.[A-Za-z0-9_-]{32}$/.test(g))
    .slice(0, MAX_GRANTS);
}

/** The cookie value with this grant added in front, keeping the most recent five. */
export function grantsFor(cookie: string | null | undefined, grant: string): string {
  const number = grant.split(".")[0];
  return [grant, ...parseGrants(cookie).filter((g) => g.split(".")[0] !== number)].slice(0, MAX_GRANTS).join(",");
}

/** Measurements can change after paying, until the order is moved to In production (blueprint F3). */
export function canEditMeasurements(status: string | null | undefined): boolean {
  return status === "paid";
}
