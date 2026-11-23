"use server";

import { getCustomer } from "@/lib/customers";
import { listSavedDesigns, type SavedCard } from "@/lib/designs";
import { isLocale } from "@/lib/i18n/config";
import { payloadClient } from "@/lib/payload";
import { cleanSavedIds, mergeSaved } from "@/lib/saved";

const idsOf = (saved: unknown) => cleanSavedIds((Array.isArray(saved) ? saved : []).map((d) => (typeof d === "object" && d ? (d as { id: number }).id : d)));

/** Signed in: replace her saved list. Returns the list as stored, or null for a guest (who keeps it in the browser). */
export async function storeSaved(input: unknown): Promise<number[] | null> {
  const customer = await getCustomer().catch(() => null);
  if (!customer) return null;
  const ids = cleanSavedIds(input);
  await (await payloadClient()).update({ collection: "customers", id: customer.id, data: { saved: ids }, depth: 0 });
  return ids;
}

/** Right after signing in: what this device saved joins her account's list. */
export async function mergeDeviceSaved(input: unknown): Promise<number[] | null> {
  const customer = await getCustomer().catch(() => null);
  if (!customer) return null;
  const ids = mergeSaved(idsOf(customer.saved), cleanSavedIds(input));
  await (await payloadClient()).update({ collection: "customers", id: customer.id, data: { saved: ids }, depth: 0 });
  return ids;
}

/** The cards for the Saved page, in her order, unavailable ones marked. */
export async function savedCards(input: unknown, locale: string): Promise<SavedCard[]> {
  if (!isLocale(locale)) return [];
  return listSavedDesigns(cleanSavedIds(input), locale);
}
