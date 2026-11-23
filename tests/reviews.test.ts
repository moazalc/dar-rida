import { describe, expect, it } from "vitest";
import { canReview, parseReviewInput, reviewableDesigns, reviewerName, summarize } from "@/lib/reviews/logic";

describe("parseReviewInput", () => {
  const ok = { designId: "3", rating: "5", body: "  Fits   perfectly,\r\n\n\n\nthank you.  " };
  it("accepts a good review and tidies the text", () => {
    expect(parseReviewInput(ok, [3])).toEqual({ ok: true, value: { designId: 3, rating: 5, body: "Fits perfectly,\n\nthank you." } });
  });
  it("rejects a design not in her order", () => {
    expect(parseReviewInput(ok, [4])).toEqual({ ok: false, field: "design" });
  });
  it("rejects stars outside 1 to 5 or fractional", () => {
    for (const rating of ["0", "6", "4.5", "", "x"]) expect(parseReviewInput({ ...ok, rating }, [3])).toEqual({ ok: false, field: "rating" });
  });
  it("rejects text that is too short or too long", () => {
    expect(parseReviewInput({ ...ok, body: "Nice" }, [3])).toEqual({ ok: false, field: "body" });
    expect(parseReviewInput({ ...ok, body: "a".repeat(1501) }, [3])).toEqual({ ok: false, field: "body" });
  });
});

describe("reviewerName", () => {
  it("shows the first name and last initial only", () => {
    expect(reviewerName("Rida  Khalil")).toBe("Rida K.");
    expect(reviewerName("Rida Al Khalil")).toBe("Rida K.");
    expect(reviewerName("Rida")).toBe("Rida");
    expect(reviewerName("  ")).toBe("");
    expect(reviewerName("ريدا خليل")).toBe("ريدا خ.");
  });
});

describe("reviewableDesigns", () => {
  const lines = [
    { kind: "design", design: 1 },
    { kind: "design", design: { id: 1 } },
    { kind: "design", design: 2 },
    { kind: "custom", design: null },
  ];
  it("lists each design once and skips custom pieces", () => {
    expect(reviewableDesigns(lines, [])).toEqual([1, 2]);
  });
  it("drops designs already reviewed", () => {
    expect(reviewableDesigns(lines, [1])).toEqual([2]);
    expect(reviewableDesigns(null, [])).toEqual([]);
  });
});

describe("summarize", () => {
  it("averages to one decimal", () => {
    expect(summarize([5, 4, 4])).toEqual({ average: 4.3, count: 3 });
    expect(summarize([])).toBeNull();
  });
});

describe("canReview", () => {
  it("only after delivery", () => {
    expect(canReview("completed")).toBe(true);
    expect(canReview("shipped")).toBe(false);
  });
});

describe("review link key", async () => {
  process.env.PAYLOAD_SECRET ||= "test-secret";
  const { reviewKey, verifyReviewKey } = await import("@/lib/reviews/token");
  it("verifies its own key for the same order only", () => {
    const k = reviewKey("DR-1043");
    expect(verifyReviewKey("DR-1043", k)).toBe(true);
    expect(verifyReviewKey("DR-1044", k)).toBe(false);
    expect(verifyReviewKey("DR-1043", k.slice(1))).toBe(false);
    expect(verifyReviewKey("DR-1043", null)).toBe(false);
    expect(verifyReviewKey("../x", k)).toBe(false);
  });
});

describe("sniffImage", async () => {
  const { sniffImage } = await import("@/lib/reviews/logic");
  it("knows JPG, PNG and WebP by their bytes and nothing else", () => {
    expect(sniffImage(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
    expect(sniffImage(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe("image/png");
    expect(sniffImage(new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]))).toBe("image/webp");
    expect(sniffImage(new TextEncoder().encode("<svg onload=alert(1)>"))).toBeNull();
    expect(sniffImage(new Uint8Array([]))).toBeNull();
  });
});
