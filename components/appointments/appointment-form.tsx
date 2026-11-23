"use client";

import { useActionState, useId, useState } from "react";
import { requestAppointment, type AppointmentState } from "@/app/(frontend)/appointments/actions";
import { WhatsAppIcon, NeedleIcon } from "@/components/icons";
import { useI18n } from "@/components/providers/i18n-provider";
import type { AppointmentType } from "@/lib/appointments";
import { cn } from "@/lib/utils";
import { Video } from "lucide-react";

export type TypeCard = { type: AppointmentType; title: string; body: string; facts: string[] };

const field = "min-h-12 w-full rounded-lg border border-input bg-background px-3 text-base";
const ICON = { whatsapp: WhatsAppIcon, video: Video, fitting: NeedleIcon } as const;

/** Type cards as radios, then her details. The phone and place appear only when the chosen type needs them. */
export function AppointmentForm({ cards, initial }: { cards: TypeCard[]; initial: AppointmentType | null }) {
  const { dict, locale } = useI18n();
  const t = dict.info.appointments.form;
  const [state, action, pending] = useActionState<AppointmentState, FormData>(requestAppointment, { status: "idle" });
  const [type, setType] = useState<AppointmentType | null>(initial && cards.some((c) => c.type === initial) ? initial : cards.length === 1 ? cards[0]!.type : null);
  const id = useId();
  const err = state.status === "error" ? state.field : null;
  const invalid = (f: string) => (err === f ? true : undefined);

  if (state.status === "sent") {
    return (
      <div role="status" className="ticket flex flex-col gap-2 p-8">
        <p className="font-heading text-h1 font-light">{t.sentTitle}</p>
        <p className="text-muted-foreground">{t.sentBody}</p>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-8">
      <input type="hidden" name="locale" value={locale} />
      {/* Left empty by people; bots fill it in. */}
      <div aria-hidden="true" className="absolute -start-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <fieldset>
        <legend className="mb-4 font-heading text-h2">{t.type}</legend>
        <div className="grid gap-4 md:grid-cols-3">
          {cards.map((c) => {
            const Icon = ICON[c.type];
            return (
              <label
                key={c.type}
                className={cn(
                  "ticket flex cursor-pointer flex-col gap-3 p-5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring",
                  type === c.type ? "ticket-raised bg-card" : "hover:bg-linen/60",
                )}
              >
                <input type="radio" name="type" value={c.type} checked={type === c.type} onChange={() => setType(c.type)} required className="sr-only" />
                <span className="flex items-center justify-between gap-3">
                  <Icon className="size-5 text-gold-ink" aria-hidden="true" />
                  <span
                    aria-hidden="true"
                    className={cn("size-4 rounded-full border border-line-strong", type === c.type && "border-[5px] border-foreground")}
                  />
                </span>
                <span className="font-heading text-h3">{c.title}</span>
                <span className="text-small text-muted-foreground">{c.body}</span>
                {c.facts.length > 0 && <span className="text-small text-foreground/80">{c.facts.join(" · ")}</span>}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label htmlFor={`${id}-name`} className="text-small font-medium">
            {t.name}
          </label>
          <input id={`${id}-name`} name="name" required minLength={2} maxLength={120} autoComplete="name" aria-invalid={invalid("name")} className={field} />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor={`${id}-email`} className="text-small font-medium">
            {t.email}
          </label>
          <input id={`${id}-email`} name="email" type="email" required autoComplete="email" aria-invalid={invalid("email")} className={field} />
        </div>
        <div className="flex flex-col gap-2 sm:col-span-2">
          <label htmlFor={`${id}-phone`} className="text-small font-medium">
            {t.phone}
          </label>
          <input
            id={`${id}-phone`}
            name="phone"
            type="tel"
            dir="ltr"
            autoComplete="tel"
            required={type === "whatsapp" || type === "fitting"}
            aria-describedby={`${id}-phone-hint`}
            aria-invalid={invalid("phone")}
            className={cn(field, "rtl:text-end")}
          />
          <p id={`${id}-phone-hint`} className="text-small text-muted-foreground">
            {t.phoneHint}
          </p>
        </div>
        {type === "fitting" && (
          <div className="flex flex-col gap-2 sm:col-span-2">
            <label htmlFor={`${id}-city`} className="text-small font-medium">
              {t.city}
            </label>
            <input id={`${id}-city`} name="city" required maxLength={120} autoComplete="address-level2" aria-describedby={`${id}-city-hint`} aria-invalid={invalid("city")} className={field} />
            <p id={`${id}-city-hint`} className="text-small text-muted-foreground">
              {t.cityHint}
            </p>
          </div>
        )}
        <div className="flex flex-col gap-2 sm:col-span-2">
          <label htmlFor={`${id}-times`} className="text-small font-medium">
            {t.times}
          </label>
          <textarea
            id={`${id}-times`}
            name="times"
            required
            rows={3}
            maxLength={500}
            aria-describedby={`${id}-times-hint`}
            aria-invalid={invalid("times")}
            className="rounded-lg border border-input bg-background p-3 text-base"
          />
          <p id={`${id}-times-hint`} className="text-small text-muted-foreground">
            {t.timesHint}
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:col-span-2">
          <label htmlFor={`${id}-note`} className="text-small font-medium">
            {t.note}
          </label>
          <textarea id={`${id}-note`} name="note" rows={3} maxLength={1500} aria-invalid={invalid("note")} className="rounded-lg border border-input bg-background p-3 text-base" />
        </div>
      </div>

      <p aria-live="polite" className="text-small text-destructive">
        {err ? t.errors[err] : ""}
      </p>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-12 items-center self-start rounded-lg bg-primary px-8 font-medium text-primary-foreground disabled:opacity-60"
      >
        {pending ? t.sending : t.submit}
      </button>
    </form>
  );
}
