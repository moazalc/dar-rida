// "Made for you": the abaya line drawing redrawn to her proportions (blueprint
// §3.7), and the soft checks on a set of measurements. Pure, for client and server.

import { CM_PER_INCH, measurementGrid, type Measurement, type Measurements } from "@/lib/measurements";

type Point = [number, number];

export type AbayaShape = {
  /** Closed outline, clockwise from the left of the neck, in a 250×400 box. */
  outline: Point[];
  hem: { y: number; halfWidth: number };
  /** Where each measurement's gold line sits, for labels. */
  guides: { key: Measurement; from: Point; to: Point }[];
};

const CX = 125;
const cm = (m: Measurements, k: Measurement) => (m.unit === "in" ? m[k] * CM_PER_INCH : m[k]);
const span = (k: Measurement) => {
  const values = measurementGrid.cm[k];
  return [values[0], values[values.length - 1]] as const;
};
/** 0 at the smallest allowed value, 1 at the largest. */
const t = (m: Measurements, k: Measurement) => {
  const [lo, hi] = span(k);
  return Math.min(1, Math.max(0, (cm(m, k) - lo) / (hi - lo)));
};
const lerp = (a: number, b: number, x: number) => Math.round((a + (b - a) * x) * 10) / 10;

export function abayaShape(m: Measurements): AbayaShape {
  const neckY = 34;
  const shoulderHalf = lerp(30, 48, t(m, "shoulder"));
  const bustHalf = lerp(30, 52, t(m, "bust"));
  const waistHalf = lerp(26, 50, t(m, "waist"));
  const hemHalf = lerp(44, 82, t(m, "hips"));
  const hemY = lerp(330, 390, t(m, "length"));
  const sleeveLen = lerp(110, 150, t(m, "sleeve"));
  const bustY = neckY + 70;
  const waistY = neckY + 125;

  const sx = CX - shoulderHalf;
  const sy = neckY + 10;
  // The sleeve falls outward from the shoulder at a fixed angle; its length follows hers.
  const cuffOuter: Point = [Math.max(4, sx - sleeveLen * 0.36), sy + sleeveLen * 0.93];
  const cuffInner: Point = [cuffOuter[0] + 22, cuffOuter[1] + 6];
  const armpit: Point = [CX - bustHalf, bustY - 14];

  const left: Point[] = [
    [CX - 14, neckY],
    [sx, sy],
    cuffOuter,
    cuffInner,
    armpit,
    [CX - Math.max(waistHalf, bustHalf * 0.85), waistY],
    [CX - hemHalf, hemY],
  ];
  const mirror = ([x, y]: Point): Point => [Math.round((2 * CX - x) * 10) / 10, y];
  const outline: Point[] = [...left, ...left.slice().reverse().map(mirror)];

  return {
    outline,
    hem: { y: hemY, halfWidth: hemHalf },
    guides: [
      { key: "length", from: [CX + hemHalf + 14, neckY], to: [CX + hemHalf + 14, hemY] },
      { key: "shoulder", from: [sx, neckY - 14], to: [CX + shoulderHalf, neckY - 14] },
      { key: "bust", from: [CX - bustHalf, bustY], to: [CX + bustHalf, bustY] },
      { key: "waist", from: [CX - waistHalf, waistY], to: [CX + waistHalf, waistY] },
      { key: "hips", from: [CX - hemHalf * 0.72, waistY + 55], to: [CX + hemHalf * 0.72, waistY + 55] },
      { key: "sleeve", from: [sx, sy], to: cuffOuter },
    ],
  };
}

export type Warning = "waistOverHips" | "bustUnderWaist";

/**
 * Soft checks: combinations that are possible but rare enough to be worth a
 * second look (often a tape slipped or two numbers swapped). She can continue.
 */
export function plausibility(m: Measurements): Warning[] {
  const out: Warning[] = [];
  if (cm(m, "waist") - cm(m, "hips") > 10) out.push("waistOverHips");
  if (cm(m, "waist") - cm(m, "bust") > 12) out.push("bustUnderWaist");
  return out;
}
