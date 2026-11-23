import type { Metadata } from "next";
import { pageFrame } from "@/components/page-intro";
import { SavedGrid } from "@/components/saved/saved-grid";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = (await getDictionary(await getLocale())).saved;
  return { title: t.metaTitle, robots: { index: false } };
}

/** Saved designs: her account's list when signed in, this device's list as a guest. */
export default async function SavedPage() {
  const t = (await getDictionary(await getLocale())).saved;
  return (
    <div className={pageFrame}>
      <h1 className="font-heading text-5xl font-light md:text-7xl">{t.title}</h1>
      <SavedGrid />
    </div>
  );
}
