import "server-only";

import { cache } from "react";
import type { Locale } from "@/lib/i18n/config";
import { whatsappLink } from "@/lib/house-format";
import { payloadClient } from "@/lib/payload";

/** The house's contact details, as the owner entered them. Anything empty is null and its channel stays hidden. */
export type House = {
  whatsapp: string | null;
  whatsappUrl: string | null;
  email: string | null;
  replyTime: string | null;
  hours: string | null;
  videoMinutes: number | null;
  homeCities: string | null;
  /** AED, whole units; 0 is free. */
  homeFee: number | null;
};

const text = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);

export const getHouse = cache(async (locale: Locale): Promise<House> => {
  try {
    const payload = await payloadClient();
    const s = await payload.findGlobal({ slug: "store-settings", locale, depth: 0 });
    const whatsapp = text(s.house?.whatsapp);
    return {
      whatsapp,
      whatsappUrl: whatsappLink(whatsapp),
      email: text(s.house?.email),
      replyTime: text(s.house?.replyTime),
      hours: text(s.house?.hours),
      videoMinutes: num(s.appointments?.videoMinutes),
      homeCities: text(s.appointments?.homeCities),
      homeFee: num(s.appointments?.homeFee),
    };
  } catch (error) {
    console.error("Reading the house's contact details failed", error);
    return { whatsapp: null, whatsappUrl: null, email: null, replyTime: null, hours: null, videoMinutes: null, homeCities: null, homeFee: null };
  }
});
