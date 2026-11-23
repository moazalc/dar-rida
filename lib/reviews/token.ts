// The link in the "how was it" email: /review/DR-1043?k=<signature>. Only the
// person holding that email can review, and only for that order's designs.

import { createHmac, timingSafeEqual } from "node:crypto";

function sign(number: string): string {
  const secret = process.env.PAYLOAD_SECRET;
  if (!secret) throw new Error("PAYLOAD_SECRET is not set");
  return createHmac("sha256", secret).update(`review:${number}`).digest("base64url").slice(0, 32);
}

export const reviewKey = (number: string) => sign(number);

export function verifyReviewKey(number: string, key: string | null | undefined): boolean {
  if (!/^DR-\d{1,10}$/.test(number) || !key) return false;
  const expected = Buffer.from(sign(number));
  const given = Buffer.from(key);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
