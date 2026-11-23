// Reviews: verified buyers only (a signed link from the "how was it" email),
// nothing shows until the owner approves it. Pure helpers, tested in tests/reviews.test.ts.

export const REVIEW_BODY_MIN = 10;
export const REVIEW_BODY_MAX = 1500;
export const REVIEW_PHOTO_MAX_BYTES = 5 * 1024 * 1024;
export const REVIEW_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export type ReviewInput = { designId: number; rating: number; body: string };
export type ReviewParse = { ok: true; value: ReviewInput } | { ok: false; field: "design" | "rating" | "body" };

/** Checks one submitted review. The body is trimmed and its inner whitespace kept to single spaces and line breaks. */
export function parseReviewInput(raw: { designId?: unknown; rating?: unknown; body?: unknown }, allowed: number[]): ReviewParse {
  const designId = Number(raw.designId);
  if (!Number.isInteger(designId) || !allowed.includes(designId)) return { ok: false, field: "design" };
  const rating = Number(raw.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { ok: false, field: "rating" };
  const body = String(raw.body ?? "")
    .replace(/\r\n?/g, "\n")
    .replace(/[^\S\n]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  if (body.length < REVIEW_BODY_MIN || body.length > REVIEW_BODY_MAX) return { ok: false, field: "body" };
  return { ok: true, value: { designId, rating, body } };
}

/** "Rida Khalil" → "Rida K." The full name never shows on the site. */
export function reviewerName(fullName: string | null | undefined): string {
  const parts = (fullName ?? "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "";
  const [first, ...rest] = parts;
  const last = rest.at(-1);
  return last ? `${first} ${Array.from(last)[0]!.toUpperCase()}.` : first!;
}

/** The designs in an order she can still review: each catalogue design once, minus those already reviewed. */
export function reviewableDesigns(lines: { kind?: string | null; design?: unknown }[] | null | undefined, reviewed: number[]): number[] {
  const ids = (lines ?? []).flatMap((l) => {
    if (l.kind !== "design") return [];
    const id = typeof l.design === "object" && l.design ? (l.design as { id: number }).id : l.design;
    return typeof id === "number" ? [id] : [];
  });
  return [...new Set(ids)].filter((id) => !reviewed.includes(id));
}

/** Average to one decimal, and the count. Null when there are none. */
export function summarize(ratings: number[]): { average: number; count: number } | null {
  if (!ratings.length) return null;
  const sum = ratings.reduce((a, b) => a + b, 0);
  return { average: Math.round((sum / ratings.length) * 10) / 10, count: ratings.length };
}

/** A review can be left once the order is delivered (status "completed"). */
export const canReview = (status: string | null | undefined) => status === "completed";

/** The photo's real type from its first bytes (the browser's label is not trusted). */
export function sniffImage(bytes: Uint8Array): (typeof REVIEW_PHOTO_TYPES)[number] | null {
  const at = (i: number, ...b: number[]) => b.every((v, j) => bytes[i + j] === v);
  if (at(0, 0xff, 0xd8, 0xff)) return "image/jpeg";
  if (at(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return "image/png";
  if (at(0, 0x52, 0x49, 0x46, 0x46) && at(8, 0x57, 0x45, 0x42, 0x50)) return "image/webp";
  return null;
}
