"use client";

import Link from "@/components/locale-link";
import { usePathname, useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { addProfile } from "@/app/(frontend)/account/actions";
import { addDesignToBag, type AddToBagResult } from "@/app/(frontend)/cart/actions";
import { MeasurementsPanel, type SavedProfile } from "@/components/measure/measurements-panel";
import { useI18n } from "@/components/providers/i18n-provider";
import { NOTES_MAX, type Measurements } from "@/lib/measurements";

/**
 * Measurements, notes and Add to bag for one collection design. Signed in
 * (`profiles` is an array), her saved sets are offered and new ones can be saved.
 */
export function DesignForm({
  slug,
  available,
  profiles,
  priceLabel,
}: {
  slug: string;
  available: boolean;
  profiles: SavedProfile[] | null;
  /** "AED 1,450", shown on the button. */
  priceLabel: string | null;
}) {
  const { dict } = useI18n();
  const t = dict.product;
  const router = useRouter();
  const path = usePathname();
  const [measurements, setMeasurements] = useState<Measurements | null>(null);
  const [notes, setNotes] = useState("");
  const [result, setResult] = useState<AddToBagResult | null>(null);
  const [pending, startTransition] = useTransition();
  const notesId = useId();

  return (
    <form
      className="flex flex-col gap-7"
      onSubmit={(e) => {
        e.preventDefault();
        if (!measurements) return;
        startTransition(async () => {
          const r = await addDesignToBag({ slug, measurements, notes });
          setResult(r);
          // Measurements stay, ready for another piece; the notes were for this one.
          if (r.status === "added") setNotes("");
        });
      }}
    >
      <div className="flex flex-col gap-2">
        <MeasurementsPanel
          value={measurements}
          profiles={profiles ?? []}
          saveAs={profiles ? { defaultName: profiles.length === 0 ? dict.account.profiles.defaultName : "" } : null}
          onChange={(m, saveAs) => {
            setMeasurements(m);
            setResult(null);
            if (saveAs) {
              void addProfile({ name: saveAs, measurements: m }).then((r) => r.status === "ok" && router.refresh());
            }
          }}
        />
        {!profiles && (
          <p className="text-sm text-muted-foreground">
            <Link href={`/account/sign-in?next=${encodeURIComponent(path)}`} className="underline underline-offset-4 hover:text-foreground">
              {dict.account.prompt.action}
            </Link>{" "}
            · {dict.account.prompt.bag}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={notesId} className="text-sm">
          {t.notes}
        </label>
        <textarea
          id={notesId}
          rows={3}
          maxLength={NOTES_MAX}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={t.notesPlaceholder}
          className="rounded-lg border border-input bg-card px-3 py-2 text-base placeholder:text-muted-foreground/70"
        />
      </div>

      <div className="flex flex-col gap-3">
        <button
          type="submit"
          disabled={pending || !measurements || !available}
          className="inline-flex min-h-14 items-center justify-center rounded-lg bg-primary px-10 py-3 font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? t.adding : priceLabel ? t.addToBagPrice.replace("{price}", priceLabel) : t.addToBag}
        </button>
        {!result && (
          <p className="text-sm text-muted-foreground">{!available ? dict.market.notHere : measurements ? t.ready : t.incomplete}</p>
        )}
        <div aria-live="polite" className="text-sm">
          {result?.status === "added" && (
            <p>
              {t.added}{" "}
              <Link href="/cart" className="underline underline-offset-4">
                {t.checkout}
              </Link>
            </p>
          )}
          {(result?.status === "error" || result?.status === "invalid") && <p className="text-destructive">{t.error}</p>}
        </div>
      </div>
    </form>
  );
}
