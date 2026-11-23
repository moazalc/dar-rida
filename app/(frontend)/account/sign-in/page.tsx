import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignInForm } from "@/components/account/sign-in-form";
import { LeafPattern } from "@/components/drawings/leaf-pattern";
import Link from "@/components/locale-link";
import { safeNext } from "@/lib/account";
import { googleEnabled } from "@/lib/auth";
import { getSessionUser } from "@/lib/customers";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { localePath } from "@/lib/i18n/config";
import { getLocale } from "@/lib/i18n/locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = (await getDictionary(await getLocale())).account.signIn;
  return { title: t.metaTitle, robots: { index: false } };
}

/** Email code (or Google) on the left; on espresso, what an account keeps for her. */
export default async function SignInPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const next = safeNext(params.next);
  if (await getSessionUser()) redirect(localePath(await getLocale(), next));
  const t = (await getDictionary(await getLocale())).account.signIn;

  return (
    <div className="mx-auto grid max-w-[90rem] gap-12 px-4 pt-12 pb-24 md:px-10 md:pt-20 md:pb-36 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20 xl:px-18">
      <div className="max-w-md">
        <h1 className="font-heading text-5xl leading-tight font-light md:text-6xl">{t.title}</h1>
        <p className="mt-4 text-muted-foreground">{t.intro}</p>
        <div className="mt-10">
          <SignInForm next={next} google={googleEnabled()} initialError={params.error === "google" ? "google" : undefined} />
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-border/60 pt-6 text-sm text-muted-foreground">
          <p>{t.guestNote}</p>
          <Link href="/track" className="inline-flex min-h-11 items-center self-start text-foreground underline underline-offset-4">
            {t.trackGuest}
          </Link>
        </div>
      </div>

      <section data-ground="dark" aria-labelledby="benefits-title" className="relative overflow-hidden bg-espresso p-8 text-ivory md:p-12 lg:self-start">
        <LeafPattern id="sign-in-leaves" className="pointer-events-none absolute inset-0 text-gold-soft opacity-[0.07]" />
        <h2 id="benefits-title" className="relative text-caption tracking-[0.2em] text-gold-soft uppercase">
          {t.benefitsTitle}
        </h2>
        <ol className="relative mt-8 flex flex-col gap-7">
          {t.benefits.map((b, i) => (
            <li key={b.title} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4">
              <span aria-hidden="true" className="font-heading text-h2 leading-none text-gold-soft">
                {["I", "II", "III", "IV"][i]}
              </span>
              <div>
                <p className="font-heading text-h3">{b.title}</p>
                <p className="mt-1 text-small text-ivory/75">{b.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
