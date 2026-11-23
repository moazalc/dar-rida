"use server";

import { isLocale } from "@/lib/i18n/config";
import { searchDesigns } from "@/lib/designs";

export type SearchHit = {
  slug: string;
  code: string;
  name: string;
  cut: string | null;
  drawing: string;
  image: { url: string; alt: string } | null;
};

/** For the search panel: up to eight designs on sale in her market that match. */
export async function findDesigns(query: string, locale: string): Promise<SearchHit[]> {
  if (typeof query !== "string" || !isLocale(locale)) return [];
  const q = query.trim().slice(0, 100);
  if (q.length < 2) return [];
  const found = await searchDesigns(q, locale);
  return found.slice(0, 8).map((d) => ({
    slug: d.slug,
    code: d.code,
    name: d.name,
    cut: d.cut,
    drawing: d.drawing,
    image: d.images[0] ? { url: d.images[0].url, alt: d.images[0].alt } : null,
  }));
}
