"use client";

import { useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { applyDiscountCode, removeDiscountCode, type CodeResult } from "@/app/(frontend)/cart/actions";
import { useI18n } from "@/components/providers/i18n-provider";

/** One code per order: enter it, or remove the one that is on. On espresso. */
export function DiscountField({ applied }: { applied: string | null }) {
  const { dict } = useI18n();
  const t = dict.cart;
  const router = useRouter();
  const id = useId();
  const [value, setValue] = useState("");
  const [result, setResult] = useState<CodeResult | null>(null);
  const [pending, startTransition] = useTransition();

  const message =
    result?.status === "refused" ? t.codeErrors[result.reason] : result?.status === "error" ? t.checkoutError : null;

  if (applied) {
    return (
      <div className="flex items-center justify-between gap-3 text-small">
        <span>{t.codeLine.replace("{code}", applied)}</span>
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              await removeDiscountCode();
              router.refresh();
            })
          }
          className="min-h-11 text-gold-soft underline underline-offset-4 hover:text-ivory"
        >
          {t.remove}
        </button>
      </div>
    );
  }

  return (
    <form
      className="flex flex-col gap-1.5"
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          const r = await applyDiscountCode(value);
          setResult(r);
          if (r.status === "applied") {
            setValue("");
            router.refresh();
          }
        });
      }}
    >
      <label htmlFor={id} className="text-small text-ivory/80">
        {t.discountLabel}
      </label>
      <div className="flex gap-2">
        <input
          id={id}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoCapitalize="characters"
          autoComplete="off"
          aria-invalid={message ? true : undefined}
          aria-describedby={message ? `${id}-error` : undefined}
          className="min-h-11 min-w-0 flex-1 rounded-lg border border-ivory/40 bg-transparent px-3 text-ivory uppercase"
        />
        <button
          type="submit"
          disabled={pending || !value.trim()}
          className="min-h-11 rounded-lg border border-ivory/60 px-4 text-small hover:border-ivory disabled:opacity-50"
        >
          {t.apply}
        </button>
      </div>
      <p id={`${id}-error`} aria-live="polite" className="text-small text-gold-soft">
        {message}
      </p>
    </form>
  );
}
