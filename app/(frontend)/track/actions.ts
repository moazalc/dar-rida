"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getLocale } from "@/lib/i18n/locale";
import { localePath } from "@/lib/i18n/config";
import { grantsFor, ORDER_ACCESS_COOKIE, signOrderGrant } from "@/lib/orders/access";
import { findOrderByEmail } from "@/lib/orders/viewer";

export type TrackState = { error: "notFound" | "invalid" | "failed" | null; number: string; email: string };

/** Find a guest's order by its number and the email she paid with; on a match, open it on this device. */
export async function trackOrder(_prev: TrackState, form: FormData): Promise<TrackState> {
  const number = String(form.get("number") ?? "").trim().toUpperCase().replace(/^DR(\d)/, "DR-$1");
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const state = { number, email };
  if (!/^DR-\d{1,10}$/.test(number) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ...state, error: "invalid" };

  let found = false;
  try {
    found = Boolean(await findOrderByEmail(number, email));
    if (found) {
      const store = await cookies();
      store.set(ORDER_ACCESS_COOKIE, grantsFor(store.get(ORDER_ACCESS_COOKIE)?.value, signOrderGrant(number)), {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 90,
      });
    }
  } catch (error) {
    console.error("Track order failed", error);
    return { ...state, error: "failed" };
  }
  if (!found) return { ...state, error: "notFound" };
  redirect(localePath(await getLocale(), `/track/${number}`));
}
