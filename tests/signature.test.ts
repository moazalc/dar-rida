import { describe, expect, it } from "vitest";
import { abayaShape, plausibility } from "@/lib/signature";
import type { Measurements } from "@/lib/measurements";

const base: Measurements = { unit: "cm", length: 140, shoulder: 39, bust: 92, waist: 76, hips: 100, sleeve: 58 };

describe("abayaShape", () => {
  it("stays inside the drawing", () => {
    for (const m of [base, { ...base, length: 157, hips: 147, bust: 132, shoulder: 48, waist: 117 }, { ...base, length: 127, hips: 86, bust: 76, shoulder: 33, waist: 61 }]) {
      const s = abayaShape(m);
      for (const [x, y] of s.outline) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(250);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(400);
      }
    }
  });

  it("grows with her: wider hips widen the hem, a longer length drops it", () => {
    const wide = abayaShape({ ...base, hips: 130 });
    expect(wide.hem.halfWidth).toBeGreaterThan(abayaShape(base).hem.halfWidth);
    const long = abayaShape({ ...base, length: 155 });
    expect(long.hem.y).toBeGreaterThan(abayaShape(base).hem.y);
  });

  it("reads the same in inches as in centimetres", () => {
    const inches: Measurements = { unit: "in", length: 55, shoulder: 15.5, bust: 36, waist: 30, hips: 39, sleeve: 23 };
    const cm: Measurements = { unit: "cm", length: 140, shoulder: 39, bust: 91, waist: 76, hips: 99, sleeve: 58 };
    expect(Math.abs(abayaShape(inches).hem.y - abayaShape(cm).hem.y)).toBeLessThan(2);
  });

  it("puts a measuring line at each of the six measurements", () => {
    expect(abayaShape(base).guides.map((g) => g.key)).toEqual(["length", "shoulder", "bust", "waist", "hips", "sleeve"]);
  });
});

describe("plausibility", () => {
  it("is quiet for an ordinary set", () => {
    expect(plausibility(base)).toEqual([]);
  });

  it("warns softly when the waist is well above the hips", () => {
    expect(plausibility({ ...base, bust: 110, waist: 112, hips: 96 })).toEqual(["waistOverHips"]);
  });

  it("warns when the bust is well under the waist", () => {
    expect(plausibility({ ...base, bust: 78, waist: 100, hips: 110 })).toEqual(["bustUnderWaist"]);
  });

  it("works in inches", () => {
    expect(plausibility({ unit: "in", length: 55, shoulder: 15, bust: 44, waist: 44, hips: 38, sleeve: 23 })).toEqual(["waistOverHips"]);
  });
});
