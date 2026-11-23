"use server";

import { revalidatePath } from "next/cache";
import type { StoredMeasurements } from "@/lib/measurements";
import { parseMeasurements } from "@/lib/measurements";
import { canEditMeasurements } from "@/lib/orders/access";
import { measurementsChangedEmail } from "@/lib/orders/emails";
import { findViewableOrder } from "@/lib/orders/viewer";
import { payloadClient } from "@/lib/payload";
import { siteUrl } from "@/lib/stripe";

export type ChangeResult = { status: "saved" } | { status: "locked" } | { status: "invalid" } | { status: "error" };

/**
 * Change one piece's measurements after paying (blueprint F3): only on an
 * order she may see, only until it moves to In production. The house is
 * emailed with what changed.
 */
export async function changeOrderMeasurements(input: { number: unknown; lineId: unknown; measurements: unknown }): Promise<ChangeResult> {
  const measurements = parseMeasurements(input?.measurements);
  if (typeof input?.number !== "string" || typeof input?.lineId !== "string" || !/^[a-f0-9]{24}$/.test(input.lineId) || !measurements) {
    return { status: "invalid" };
  }
  try {
    const found = await findViewableOrder(input.number);
    if (!found) return { status: "invalid" };
    const { order } = found;
    if (!canEditMeasurements(order.status)) return { status: "locked" };
    const line = (order.lines ?? []).find((l) => l.id === input.lineId);
    if (!line) return { status: "invalid" };

    const payload = await payloadClient();
    const before = line.measurements as StoredMeasurements;
    const lines = (order.lines ?? []).map((l) => (l.id === line.id ? { ...l, measurements } : l));
    await payload.update({ collection: "orders", id: order.id, data: { lines } });

    const settings = await payload.findGlobal({ slug: "store-settings" });
    const to = (settings.orderNotificationEmails ?? []).map((r) => r.email).filter(Boolean);
    if (to.length) {
      const email = measurementsChangedEmail(order, line.name, before, measurements, `${siteUrl()}${payload.config.routes.admin}/collections/orders/${order.id}`);
      await payload
        .sendEmail({ to, subject: email.subject, html: email.html, text: email.text, replyTo: order.customerEmail ?? undefined })
        .catch((error: unknown) => payload.logger.error({ err: error, order: order.number }, "Emailing a measurements change failed"));
    }
  } catch (error) {
    console.error("Changing an order's measurements failed", error);
    return { status: "error" };
  }
  revalidatePath("/", "layout");
  return { status: "saved" };
}
