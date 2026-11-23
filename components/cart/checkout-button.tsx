"use client";

import { useState, useTransition } from "react";
import { checkout } from "@/app/(frontend)/cart/actions";
import { statusAction } from "@/components/status-page";
import { useI18n } from "@/components/providers/i18n-provider";

/** Starts Stripe Checkout; the action redirects there, so we only handle failure here. */
export function CheckoutButton({ disabled, onDark = false }: { disabled: boolean; onDark?: boolean }) {
  const t = useI18n().dict.cart;
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <div className="mt-7 flex flex-col gap-3">
      <button
        type="button"
        disabled={disabled || pending}
        onClick={() =>
          startTransition(async () => {
            setFailed(false);
            const result = await checkout();
            if (result) setFailed(true);
          })
        }
        className={
          onDark
            ? "min-h-13 w-full rounded-lg bg-ivory px-6 py-3 font-medium text-charcoal hover:bg-ivory/90 disabled:opacity-60"
            : `${statusAction.primary} w-full disabled:opacity-60`
        }
      >
        {pending ? t.checkingOut : t.checkoutSecure}
      </button>
      <p aria-live="polite" className={onDark ? "text-sm text-gold-soft" : "text-sm text-destructive"}>
        {failed ? t.checkoutError : ""}
      </p>
    </div>
  );
}
