"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { changeOrderMeasurements, type ChangeResult } from "@/app/(frontend)/track/order-actions";
import { MeasurementsPanel } from "@/components/measure/measurements-panel";
import { useI18n } from "@/components/providers/i18n-provider";
import type { Measurements } from "@/lib/measurements";

/** One paid piece's measurements, editable until cutting starts. */
export function EditPieceMeasurements({
  number,
  lineId,
  value,
  title,
}: {
  number: string;
  lineId: string;
  /** Null for an older piece missing a measurement: she adds them all again. */
  value: Measurements | null;
  title: string;
}) {
  const { dict } = useI18n();
  const t = dict.checkout.edit;
  const router = useRouter();
  const [current, setCurrent] = useState(value);
  const [result, setResult] = useState<ChangeResult | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-2" aria-busy={pending || undefined}>
      <MeasurementsPanel
        value={current}
        title={title}
        onChange={(m) =>
          startTransition(async () => {
            const r = await changeOrderMeasurements({ number, lineId, measurements: m });
            setResult(r);
            if (r.status === "saved") {
              setCurrent(m);
              router.refresh();
            }
          })
        }
      />
      <p aria-live="polite" className={result && result.status !== "saved" ? "text-small text-destructive" : "text-small text-success"}>
        {result?.status === "saved" ? t.saved : result?.status === "locked" ? t.locked : result ? t.error : ""}
      </p>
    </div>
  );
}
