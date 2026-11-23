import "server-only";

import type { Where } from "payload";
import type { Design, Media, Order, Review } from "@/cms/payload-types";
import type { Locale } from "@/lib/i18n/config";
import { payloadClient } from "@/lib/payload";
import { canReview, reviewableDesigns, summarize } from "./logic";
import { verifyReviewKey } from "./token";

export type ShownReview = {
  id: number;
  name: string;
  rating: number;
  body: string;
  photo: { url: string; width: number | null; height: number | null } | null;
  design: { name: string; slug: string } | null;
  createdAt: string;
};

const shown = (r: Review): ShownReview => {
  const photo = typeof r.photo === "object" && r.photo ? (r.photo as Media) : null;
  const design = typeof r.design === "object" && r.design ? (r.design as Design) : null;
  return {
    id: r.id,
    name: r.name,
    rating: r.rating,
    body: r.body,
    photo: photo?.url ? { url: photo.url, width: photo.width ?? null, height: photo.height ?? null } : null,
    design: design && design.active !== false ? { name: design.name, slug: design.slug } : null,
    createdAt: r.createdAt,
  };
};

/** Approved reviews, newest first: one design's, or across the house (Home). */
export async function approvedReviews(locale: Locale, designId?: number, limit = 12): Promise<ShownReview[]> {
  const payload = await payloadClient();
  const where: Where = designId
    ? { and: [{ status: { equals: "approved" } }, { design: { equals: designId } }] }
    : { status: { equals: "approved" } };
  const { docs } = await payload.find({ collection: "reviews", where, sort: "-createdAt", depth: 1, limit, locale, overrideAccess: true });
  return docs.map(shown);
}

/** The stars line for one design. Null until there is an approved review. */
export async function reviewSummary(designId: number) {
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: "reviews",
    where: { and: [{ status: { equals: "approved" } }, { design: { equals: designId } }] },
    depth: 0,
    limit: 500,
    select: { rating: true },
    pagination: false,
    overrideAccess: true,
  });
  return summarize(docs.map((d) => d.rating));
}

export type ReviewTarget = { id: number; name: string; drawing: Design["drawing"]; image: string | null };

export type ReviewContext =
  | { state: "invalid" }
  | { state: "notYet"; order: Order }
  | { state: "open"; order: Order; designs: ReviewTarget[]; reviewed: number[] };

/** What the link from the email opens: her delivered order and the designs she can still review. */
export async function reviewContext(number: string, key: string | null | undefined, locale: Locale): Promise<ReviewContext> {
  if (!verifyReviewKey(number, key)) return { state: "invalid" };
  const payload = await payloadClient();
  const { docs } = await payload.find({ collection: "orders", where: { number: { equals: number } }, depth: 0, limit: 1, overrideAccess: true });
  const order = docs[0];
  if (!order) return { state: "invalid" };
  if (!canReview(order.status)) return { state: "notYet", order };
  const reviewed = await reviewedDesigns(order.id);
  const all = reviewableDesigns(order.lines, []);
  const found = all.length
    ? await payload.find({ collection: "designs", where: { id: { in: all } }, depth: 1, limit: all.length, locale, overrideAccess: true })
    : { docs: [] as Design[] };
  const byId = new Map(found.docs.map((d) => [d.id, d]));
  const designs = all.flatMap((id) => {
    const d = byId.get(id);
    if (!d) return [];
    const first = (d.images ?? [])[0];
    const img = first && typeof first === "object" ? first.url ?? null : null;
    return [{ id, name: d.name, drawing: d.drawing, image: img }];
  });
  return { state: "open", order, designs, reviewed };
}

export async function reviewedDesigns(orderId: number): Promise<number[]> {
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: "reviews",
    where: { order: { equals: orderId } },
    depth: 0,
    limit: 100,
    select: { design: true },
    overrideAccess: true,
  });
  return docs.map((d) => (typeof d.design === "object" ? d.design.id : d.design));
}
