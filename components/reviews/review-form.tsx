"use client";

import { useActionState, useId, useState } from "react";
import { Star } from "lucide-react";
import { submitReview, type ReviewState } from "@/app/(frontend)/review/actions";
import { useI18n } from "@/components/providers/i18n-provider";
import { REVIEW_BODY_MAX } from "@/lib/reviews/logic";
import { cn } from "@/lib/utils";

/** One design's review: stars as radios (keyboard: arrows), the text, an optional photo. */
export function ReviewForm({ number, k, designId, designName }: { number: string; k: string; designId: number; designName: string }) {
  const { dict, locale } = useI18n();
  const t = dict.reviews.page;
  const [state, action, pending] = useActionState<ReviewState, FormData>(submitReview, { status: "idle" });
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const id = useId();
  const err = state.status === "error" ? state.field : null;

  if (state.status === "sent") {
    return (
      <p role="status" className="ticket p-5 text-small text-success">
        {t.sent}
      </p>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="number" value={number} />
      <input type="hidden" name="k" value={k} />
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="designId" value={designId} />

      <fieldset>
        <legend className="mb-2 text-small font-medium">
          {t.rating}
          <span className="sr-only"> · {designName}</span>
        </legend>
        <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => {
            const on = n <= (hover || rating);
            return (
              <label key={n} className="cursor-pointer" onMouseEnter={() => setHover(n)}>
                <input type="radio" name="rating" value={n} required checked={rating === n} onChange={() => setRating(n)} className="peer sr-only" />
                <span className="inline-flex size-11 items-center justify-center rounded-full text-gold peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring">
                  <Star aria-hidden="true" className={cn("size-7", on && "fill-current")} strokeWidth={1.25} />
                </span>
                <span className="sr-only">{n === 1 ? t.ratingStarOne : t.ratingStar.replace("{count}", String(n))}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-body`} className="text-small font-medium">
          {t.body}
        </label>
        <p id={`${id}-hint`} className="text-small text-muted-foreground">
          {t.bodyHint}
        </p>
        <textarea
          id={`${id}-body`}
          name="body"
          required
          minLength={10}
          maxLength={REVIEW_BODY_MAX}
          rows={5}
          aria-describedby={`${id}-hint`}
          aria-invalid={err === "body" || undefined}
          className="rounded-lg border border-input bg-background p-3 text-base"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-photo`} className="text-small font-medium">
          {t.photo}
        </label>
        <input
          id={`${id}-photo`}
          name="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-describedby={`${id}-photo-hint`}
          aria-invalid={err === "photo" || undefined}
          className="text-small file:me-3 file:min-h-11 file:rounded-lg file:border file:border-border file:bg-background file:px-4"
        />
        <p id={`${id}-photo-hint`} className="text-small text-muted-foreground">
          {t.photoHint}
        </p>
      </div>

      <p aria-live="polite" className="text-small text-destructive">
        {err ? t.errors[err] : ""}
      </p>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-12 items-center self-start rounded-lg bg-primary px-6 font-medium text-primary-foreground disabled:opacity-60"
      >
        {pending ? t.sending : t.submit}
      </button>
    </form>
  );
}
