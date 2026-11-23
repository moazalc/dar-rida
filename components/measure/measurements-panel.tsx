"use client";

import Link from "@/components/locale-link";
import { useId, useState } from "react";
import { MeasureFigures } from "@/components/measure/figure";
import { Tape } from "@/components/measure/tape";
import { UnitSwitch } from "@/components/measure/unit-switch";
import { useI18n } from "@/components/providers/i18n-provider";
import { useUnit } from "@/components/providers/unit-provider";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { SignatureDrawing } from "@/components/measure/signature-drawing";
import { plausibility } from "@/lib/signature";
import {
  convertToGrid,
  formatMeasurement,
  isComplete,
  measurementGrid,
  measurementKeys,
  otherUnit,
  type Measurement,
  type Measurements,
  type MeasurementsDraft,
  type Unit,
} from "@/lib/measurements";
import { cn } from "@/lib/utils";

const ctaClass =
  "inline-flex h-12 items-center justify-center bg-primary px-7 text-sm tracking-[0.16em] text-primary-foreground uppercase transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45";
const linkClass = "text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground";

/** A set saved to her account. */
export type SavedProfile = { id: string; name: string; measurements: Measurements };

const same = (a: MeasurementsDraft, b: Measurements) => a.unit === b.unit && measurementKeys.every((m) => a[m] === b[m]);

/**
 * "Your measurements" on the product page: a compact card that opens a guided
 * panel, one measurement per step with the figure lighting up where to measure,
 * then a review. The card then lists the six values. Values are kept exactly as
 * picked, in the unit picked (see lib/measurements for why nothing drifts).
 *
 * Signed in, she can start from a saved set (`profiles`) and, when `saveAs` is
 * given, save what she confirms to her account under a name; `onChange` then
 * gets that name too.
 */
export function MeasurementsPanel({
  value,
  onChange,
  title,
  profiles = [],
  saveAs,
}: {
  value: Measurements | null;
  onChange: (m: Measurements, saveAs?: string | null) => void;
  title?: string;
  profiles?: SavedProfile[];
  saveAs?: { defaultName: string } | null;
}) {
  const { dict, locale, dir } = useI18n();
  const t = dict.measure;
  const ta = dict.account.profiles;
  const [saveChecked, setSaveChecked] = useState(profiles.length === 0);
  const [saveName, setSaveName] = useState(saveAs?.defaultName ?? "");
  const { unit: preferred, setUnit, locked } = useUnit();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<MeasurementsDraft>(() => value ?? { unit: preferred });
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState<"steps" | "review" | "all">("steps");
  const [pendingUnit, setPendingUnit] = useState<Unit | null>(null);
  // Whose measurements these are, when they come from (or are saved as) a named set.
  const [owner, setOwner] = useState<string | null>(null);

  const unit = draft.unit;
  // Centimetre-only countries see no switch, unless an older set in inches needs converting.
  const showSwitch = !locked || unit !== "cm";
  const entered = measurementKeys.filter((m) => draft[m] !== undefined);
  const fmt = (m: Measurement, v: number, u: Unit = unit) => formatMeasurement(m, v, u, locale, t.units);
  const labels = Object.fromEntries(entered.map((m) => [m, fmt(m, draft[m]!)]));

  function requestUnit(next: Unit) {
    if (next === unit) return setPendingUnit(null);
    if (entered.length === 0) {
      setDraft({ unit: next });
      setUnit(next);
      return;
    }
    setPendingUnit(next);
  }

  function convert() {
    if (!pendingUnit) return;
    const next: MeasurementsDraft = { unit: pendingUnit };
    for (const m of entered) next[m] = convertToGrid(m, draft[m]!, unit, pendingUnit);
    setDraft(next);
    setUnit(pendingUnit);
    setPendingUnit(null);
    // Converted values are rounded once, here, so the customer checks them before saving.
    if (isComplete(next)) {
      setMode("review");
      setOpen(true);
    }
  }

  function openPanel() {
    setMode(isComplete(draft) ? "review" : "steps");
    setOpen(true);
  }

  // Offered only for measurements that aren't already one of her saved sets.
  const offerSave = Boolean(saveAs) && isComplete(draft) && !profiles.some((p) => same(draft, p.measurements));
  const chosenName = saveName.trim().slice(0, 40);

  function save() {
    if (!isComplete(draft)) return;
    const savedAs = offerSave && saveChecked && chosenName ? chosenName : null;
    if (savedAs) setOwner(savedAs);
    else if (!profiles.some((p) => p.name === owner && same(draft, p.measurements))) setOwner(null);
    onChange({ ...draft }, savedAs);
    setOpen(false);
  }

  function pickProfile(p: SavedProfile) {
    setDraft({ ...p.measurements });
    setOwner(p.name);
    setUnit(p.measurements.unit);
    setPendingUnit(null);
    setMode("review");
    setOpen(true);
  }

  const saveField = offerSave && (
    <div className="flex flex-col gap-2 border border-border/70 p-4">
      <label className="flex items-center gap-2.5 text-sm">
        <input type="checkbox" checked={saveChecked} onChange={(e) => setSaveChecked(e.target.checked)} className="size-4 accent-foreground" />
        {ta.saveAs}
      </label>
      {saveChecked && (
        <input
          value={saveName}
          maxLength={40}
          onChange={(e) => setSaveName(e.target.value)}
          placeholder={ta.namePlaceholder}
          aria-label={ta.name}
          className="h-10 border border-border bg-card px-3 text-sm outline-none focus:border-foreground"
        />
      )}
    </div>
  );

  const savedChips = profiles.length > 0 && (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className="text-muted-foreground">{ta.useSaved}:</span>
      {profiles.map((p) => (
        <button
          key={p.id}
          type="button"
          onClick={() => pickProfile(p)}
          aria-pressed={value ? same(value, p.measurements) : false}
          className="border border-border/80 px-3 py-1.5 transition-colors hover:border-foreground aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"
        >
          {p.name}
        </button>
      ))}
    </div>
  );

  const notice = pendingUnit && (
    <div className="flex flex-col gap-3 border border-gold p-4 text-sm" role="status">
      <p>
        {t.convert.replace("{unit}", t.unitNames[pendingUnit].toLocaleLowerCase(locale)).replace("{step}", t.convertSteps[pendingUnit])}
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={convert} className="h-9 bg-primary px-4 text-xs tracking-[0.12em] text-primary-foreground uppercase">
          {t.convertConfirm}
        </button>
        <button type="button" onClick={() => setPendingUnit(null)} className="h-9 border border-foreground/60 px-4 text-xs tracking-[0.12em] uppercase">
          {t.convertKeep.replace("{unit}", t.unitNames[unit])}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <section aria-labelledby="measurements-title" className="ticket flex flex-col gap-4 p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            {value && (
              <p className="text-caption tracking-[0.24em] text-gold-ink uppercase">{owner ? t.ticketFor : t.ticketYou}</p>
            )}
            <h2 id="measurements-title" className="font-heading text-h2">
              {value ? owner ?? title ?? t.title : title ?? t.title}
            </h2>
          </div>
          <div className="flex items-center gap-4">{showSwitch && <UnitSwitch value={pendingUnit ?? unit} onChange={requestUnit} />}</div>
        </div>
        {savedChips}
        {value ? (
          <>
            <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-center gap-5">
              <SignatureDrawing measurements={value} label={t.drawingLabel} className="max-h-64" />
              <dl className="flex flex-col gap-2">
                {measurementKeys.map((m) => (
                  <div key={m} className="flex items-baseline gap-2">
                    <dt className="text-caption tracking-[0.14em] whitespace-nowrap text-muted-foreground uppercase">{t.fields[m].label}</dt>
                    <span aria-hidden="true" className="leader" />
                    <dd className="font-heading text-lg tabular-nums">
                      <bdi>{fmt(m, value[m], value.unit)}</bdi>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            {plausibility(value).map((w) => (
              <p key={w} role="note" className="border-s-2 border-gold bg-muted px-4 py-3 text-small">
                {t.warnings[w]}
              </p>
            ))}
            <button
              type="button"
              onClick={openPanel}
              className="min-h-11 self-start rounded-lg border border-line-strong px-5 text-small hover:bg-muted"
            >
              {t.change}
            </button>
          </>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">{t.intro}</p>
            <p role="note" className="border-s-2 border-foreground bg-muted px-4 py-3 text-sm leading-relaxed">
              <strong className="font-medium">{t.accuracyTitle}</strong> {t.accuracy}
            </p>
            <button
              type="button"
              onClick={openPanel}
              className="min-h-12 self-start rounded-lg bg-primary px-6 text-small font-medium text-primary-foreground"
            >
              {entered.length ? t.edit : t.add}
            </button>
          </>
        )}
        {!open && notice}
        <Link href="/size-guide" className={cn(linkClass, "self-start")}>
          {t.howToMeasure}
        </Link>
      </section>

      <Sheet
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          // Closed without saving: drop the unsaved edits (a unit conversion
          // included), so the summary, the switch and the bag agree again.
          if (!next && value) {
            setDraft({ ...value });
            setUnit(value.unit);
            setPendingUnit(null);
          }
        }}
      >
        <SheetContent
          side={dir === "rtl" ? "left" : "right"}
          showCloseButton={false}
          className="gap-0 bg-background p-0 data-[side=left]:w-full data-[side=right]:w-full data-[side=left]:sm:max-w-[45rem] data-[side=right]:sm:max-w-[45rem]"
        >
          <div className="flex items-center justify-between gap-3 border-b border-border/60 px-4 py-3 sm:px-7">
            <SheetTitle className="text-xs font-normal tracking-[0.22em] text-muted-foreground uppercase">{t.title}</SheetTitle>
            <div className="flex items-center gap-3">
              {showSwitch && <UnitSwitch value={pendingUnit ?? unit} onChange={requestUnit} />}
              <SheetClose className="inline-flex size-10 items-center justify-center text-2xl leading-none hover:opacity-70">
                <span aria-hidden>×</span>
                <span className="sr-only">{t.close}</span>
              </SheetClose>
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-7 overflow-y-auto px-4 pt-6 pb-8 sm:px-7">
            {!notice && mode !== "review" && (
              <p role="note" className="border-s-2 border-foreground bg-muted px-4 py-3 text-sm leading-relaxed">
                <strong className="font-medium">{t.accuracyTitle}</strong> {t.accuracy}
              </p>
            )}
            <div>
              {notice ? (
                notice
              ) : mode === "review" ? (
                <Review draft={draft} fmt={fmt} onEdit={(i) => (setStep(i), setMode("steps"))} onSave={save} extra={saveField} />
              ) : mode === "all" ? (
                <AllAtOnce draft={draft} setDraft={setDraft} fmt={fmt} onSave={save} onGuided={() => (setStep(0), setMode("steps"))} extra={saveField} />
              ) : (
                <Step
                  step={step}
                  draft={draft}
                  fmt={fmt}
                  onPick={(m, v) => setDraft((d) => ({ ...d, [m]: v }))}
                  onBack={() => setStep((s) => Math.max(0, s - 1))}
                  onNext={() => (step < measurementKeys.length - 1 ? setStep(step + 1) : setMode("review"))}
                  onAll={() => setMode("all")}
                />
              )}
            </div>
            <MeasureFigures
              active={mode === "steps" && !notice ? measurementKeys[step] : null}
              labels={labels}
              views={t.views}
              label={t.figureLabel}
              className="border-t border-border/60 pt-6"
              figureClassName="h-[min(440px,62vw)] w-auto max-w-[46%] max-sm:h-[min(360px,80vw)]"
            />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

type Fmt = (m: Measurement, v: number, u?: Unit) => string;

function Step({
  step,
  draft,
  fmt,
  onPick,
  onBack,
  onNext,
  onAll,
}: {
  step: number;
  draft: MeasurementsDraft;
  fmt: Fmt;
  onPick: (m: Measurement, v: number) => void;
  onBack: () => void;
  onNext: () => void;
  onAll: () => void;
}) {
  const t = useI18n().dict.measure;
  const m = measurementKeys[step];
  const value = draft[m];
  const last = step === measurementKeys.length - 1;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-1" aria-hidden>
        {measurementKeys.map((k, i) => (
          <span key={k} className={cn("h-0.5 flex-1 transition-colors duration-300", i <= step ? "bg-foreground" : "bg-border/70")} />
        ))}
      </div>
      <p className="text-xs tracking-[0.22em] text-muted-foreground uppercase">
        {t.stepOf.replace("{current}", String(step + 1)).replace("{total}", String(measurementKeys.length))}
      </p>
      <div>
        <h3 className="font-heading text-4xl leading-tight">{t.fields[m].label}</h3>
        <p className="mt-1 text-muted-foreground">{t.fields[m].hint}</p>
      </div>
      <Tape
        values={measurementGrid[draft.unit][m]}
        value={value}
        format={(v) => fmt(m, v)}
        onChange={(v) => onPick(m, v)}
        label={t.fields[m].label}
      />
      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={onBack} className={cn(linkClass, step === 0 && "invisible")}>
          {t.back}
        </button>
        <button type="button" onClick={onNext} disabled={value === undefined} className={ctaClass}>
          {last ? t.review : t.next}
        </button>
      </div>
      <button type="button" onClick={onAll} className={cn(linkClass, "self-start")}>
        {t.allAtOnce}
      </button>
    </div>
  );
}

function Review({
  draft,
  fmt,
  onEdit,
  onSave,
  extra,
}: {
  draft: MeasurementsDraft;
  fmt: Fmt;
  onEdit: (step: number) => void;
  onSave: () => void;
  extra?: React.ReactNode;
}) {
  const { dict, locale } = useI18n();
  const t = dict.measure;
  return (
    <div className="flex flex-col gap-5">
      <h3 className="font-heading text-4xl leading-tight">{t.reviewTitle}</h3>
      <dl className="grid gap-x-8 sm:grid-cols-2">
        {measurementKeys.map((m, i) => (
          <div key={m} className="flex items-baseline justify-between gap-3 border-b border-border/60 py-2.5">
            <dt className="text-muted-foreground">{t.fields[m].label}</dt>
            <dd className="flex items-baseline gap-3 text-end tabular-nums">
              {draft[m] !== undefined && (
                <span className="flex flex-col">
                  <bdi>{fmt(m, draft[m]!)}</bdi>
                  <bdi className="text-[0.6875rem] text-muted-foreground">{otherUnit(m, draft[m]!, draft.unit, locale, t.units)}</bdi>
                </span>
              )}
              <button type="button" onClick={() => onEdit(i)} className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground">
                {t.edit}
              </button>
            </dd>
          </div>
        ))}
      </dl>
      {extra}
      <button type="button" onClick={onSave} disabled={!isComplete(draft)} className={cn(ctaClass, "w-full")}>
        {t.save}
      </button>
    </div>
  );
}

function AllAtOnce({
  draft,
  setDraft,
  fmt,
  onSave,
  onGuided,
  extra,
}: {
  draft: MeasurementsDraft;
  setDraft: (d: MeasurementsDraft) => void;
  fmt: Fmt;
  onSave: () => void;
  onGuided: () => void;
  extra?: React.ReactNode;
}) {
  const t = useI18n().dict.measure;
  const id = useId();
  return (
    <div className="flex flex-col gap-5">
      <h3 className="font-heading text-4xl leading-tight">{t.allAtOnceTitle}</h3>
      <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
        {measurementKeys.map((m) => (
          <div key={m} className="flex flex-col gap-1.5">
            <label htmlFor={`${id}-${m}`} className="text-sm">
              {t.fields[m].label}
            </label>
            <select
              id={`${id}-${m}`}
              value={draft[m] ?? ""}
              onChange={(e) => setDraft({ ...draft, [m]: e.target.value === "" ? undefined : Number(e.target.value) })}
              className="h-12 w-full border border-border/70 bg-background px-3 text-base"
            >
              <option value="" disabled>
                {t.choose}
              </option>
              {measurementGrid[draft.unit][m].map((v) => (
                <option key={v} value={v}>
                  {fmt(m, v)}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
      {extra}
      <button type="button" onClick={onSave} disabled={!isComplete(draft)} className={cn(ctaClass, "w-full")}>
        {t.save}
      </button>
      <button type="button" onClick={onGuided} className={cn(linkClass, "self-start")}>
        {t.guided}
      </button>
    </div>
  );
}
