import type { Metadata } from "next";
import { InfoSections } from "@/components/info-sections";
import Link from "@/components/locale-link";
import { PageIntro, pageFrame } from "@/components/page-intro";
import { APPOINTMENTS_OPEN } from "@/lib/features";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = (await getDictionary(await getLocale())).info.gifts;
  return { title: t.metaTitle, description: t.intro };
}

export default async function GiftsPage() {
  const t = (await getDictionary(await getLocale())).info.gifts;
  return (
    <div className={pageFrame}>
      <PageIntro eyebrow={t.eyebrow} title={t.title} intro={t.intro} />
      <div className="mt-16">
        <InfoSections sections={t.sections} />
      </div>
      <div className="mt-10 flex flex-wrap gap-3">
        {APPOINTMENTS_OPEN && (
          <Link href="/appointments" className="inline-flex min-h-12 items-center rounded-lg border border-line-strong px-5 hover:bg-muted">
            {t.appointments}
          </Link>
        )}
        <Link href="/contact?topic=other" className="inline-flex min-h-12 items-center rounded-lg border border-line-strong px-5 hover:bg-muted">
          {t.contact}
        </Link>
      </div>
    </div>
  );
}
