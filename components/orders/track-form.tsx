"use client";

import { useActionState, useId } from "react";
import { trackOrder, type TrackState } from "@/app/(frontend)/track/actions";
import { useI18n } from "@/components/providers/i18n-provider";

/** Order number and email. Works without JavaScript (a plain form post to the action). */
export function TrackForm({ initialNumber }: { initialNumber: string }) {
  const { dict } = useI18n();
  const t = dict.checkout.track;
  const id = useId();
  const [state, action, pending] = useActionState<TrackState, FormData>(trackOrder, { error: null, number: initialNumber, email: "" });
  const error = state.error ? t.errors[state.error] : null;

  return (
    <form action={action} className="ticket flex flex-col gap-5 p-6 md:p-8" aria-describedby={error ? `${id}-error` : undefined}>
      <label className="flex flex-col gap-1.5 text-small">
        {t.number}
        <input
          name="number"
          required
          defaultValue={state.number}
          autoComplete="off"
          autoCapitalize="characters"
          placeholder="DR-1043"
          aria-describedby={`${id}-hint`}
          className="min-h-12 rounded-lg border border-input bg-card px-3.5 text-body uppercase"
          dir="ltr"
        />
        <span id={`${id}-hint`} className="text-muted-foreground">
          {t.numberHint}
        </span>
      </label>
      <label className="flex flex-col gap-1.5 text-small">
        {t.email}
        <input name="email" type="email" required defaultValue={state.email} autoComplete="email" className="min-h-12 rounded-lg border border-input bg-card px-3.5 text-body" dir="ltr" />
      </label>
      <p id={`${id}-error`} role="alert" className="text-small text-destructive empty:hidden">
        {error}
      </p>
      <button type="submit" disabled={pending} className="min-h-13 rounded-lg bg-primary font-medium text-primary-foreground disabled:opacity-60">
        {t.submit}
      </button>
    </form>
  );
}
