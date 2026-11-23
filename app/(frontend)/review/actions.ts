"use server";

import { isLocale } from "@/lib/i18n/config";
import { payloadClient } from "@/lib/payload";
import { parseReviewInput, REVIEW_PHOTO_MAX_BYTES, reviewerName, sniffImage } from "@/lib/reviews/logic";
import { reviewContext } from "@/lib/reviews/server";

export type ReviewState = { status: "idle" | "sent" } | { status: "error"; field: "rating" | "body" | "photo" | "design" | "done" | "error" };

/** One review from the link in the delivered email. Saved as "waiting for you" until the owner approves it. */
export async function submitReview(_prev: ReviewState, form: FormData): Promise<ReviewState> {
  const number = String(form.get("number") ?? "");
  const key = String(form.get("k") ?? "");
  const locale = String(form.get("locale") ?? "en");
  if (!isLocale(locale)) return { status: "error", field: "error" };
  const ctx = await reviewContext(number, key, locale);
  if (ctx.state !== "open") return { status: "error", field: "error" };

  const allowed = ctx.designs.map((d) => d.id);
  const parsed = parseReviewInput({ designId: form.get("designId"), rating: form.get("rating"), body: form.get("body") }, allowed);
  if (!parsed.ok) return { status: "error", field: parsed.field };
  if (ctx.reviewed.includes(parsed.value.designId)) return { status: "error", field: "done" };

  const file = form.get("photo");
  let photo: { data: Buffer; mimetype: string; name: string; size: number } | null = null;
  if (file instanceof File && file.size > 0) {
    if (file.size > REVIEW_PHOTO_MAX_BYTES) return { status: "error", field: "photo" };
    const data = Buffer.from(await file.arrayBuffer());
    const type = sniffImage(data);
    if (!type) return { status: "error", field: "photo" };
    const ext = type.split("/")[1] === "jpeg" ? "jpg" : type.split("/")[1];
    photo = { data, mimetype: type, name: `review-${ctx.order.number}-${parsed.value.designId}.${ext}`, size: data.length };
  }

  const payload = await payloadClient();
  try {
    const name = reviewerName(ctx.order.customerName) || "—";
    const media = photo
      ? await payload.create({ collection: "media", data: { alt: `Photo from ${name}` }, file: photo, overrideAccess: true })
      : null;
    await payload.create({
      collection: "reviews",
      data: {
        status: "pending",
        rating: parsed.value.rating,
        body: parsed.value.body,
        name,
        country: ctx.order.shippingCountry ?? null,
        locale,
        photo: media?.id ?? null,
        design: parsed.value.designId,
        order: ctx.order.id,
      },
      overrideAccess: true,
    });
    return { status: "sent" };
  } catch (error) {
    payload.logger.error({ err: error, order: ctx.order.number }, "Saving a review failed");
    return { status: "error", field: "error" };
  }
}
