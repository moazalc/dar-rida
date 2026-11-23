import { describe, expect, it } from "vitest";
import { applyFilters, buildFacets, parseFilters, type FilterableDesign } from "@/lib/collection-filter";

const black = { id: 1, kind: "colour" as const, name: "Black", swatch: "#1d1a19" };
const sand = { id: 2, kind: "colour" as const, name: "Sand", swatch: "#cdbb9f" };
const crepe = { id: 3, kind: "fabric" as const, name: "Crepe", swatch: null };
const crystals = { id: 4, kind: "detail" as const, name: "Crystals", swatch: null };

const designs: FilterableDesign[] = [
  { id: 10, cut: "A-line", price: 40000, tags: [black, crepe, crystals] },
  { id: 11, cut: "Straight", price: 50000, tags: [black, crepe] },
  { id: 12, cut: "Wrap", price: 30000, tags: [sand, crystals] },
  { id: 13, cut: "A-line", price: 45000, tags: [sand] },
];

describe("parseFilters", () => {
  it("reads repeated keys and a known sort", () => {
    const params = new URLSearchParams("cut=A-line&colour=1&colour=2&sort=price-asc");
    expect(parseFilters(params)).toEqual({ selected: { cut: ["A-line"], colour: ["1", "2"] }, sort: "price-asc" });
  });

  it("ignores unknown keys and sorts", () => {
    expect(parseFilters(new URLSearchParams("evil=1&sort=random"))).toEqual({ selected: {}, sort: "featured" });
  });

  it("caps how many values one key can carry", () => {
    const many = new URLSearchParams(Array.from({ length: 50 }, (_, i) => `colour=${i}`).join("&"));
    expect(parseFilters(many).selected.colour).toHaveLength(20);
  });
});

describe("buildFacets", () => {
  it("lists each facet's options with counts, cuts first", () => {
    const facets = buildFacets(designs);
    expect(facets.map((f) => f.key)).toEqual(["cut", "colour"]);
    expect(facets[0].options).toEqual([
      { value: "A-line", label: "A-line", count: 2, swatch: null },
      { value: "Straight", label: "Straight", count: 1, swatch: null },
      { value: "Wrap", label: "Wrap", count: 1, swatch: null },
    ]);
    expect(facets[1].options[0]).toEqual({ value: "1", label: "Black", count: 2, swatch: "#1d1a19" });
  });

  it("leaves out a facet with fewer than two options (nothing to choose)", () => {
    // Every design is crepe or untagged: one fabric only.
    expect(buildFacets(designs).find((f) => f.key === "fabric")).toBeUndefined();
  });
});

describe("applyFilters", () => {
  it("ORs within a facet and ANDs across facets", () => {
    expect(applyFilters(designs, { cut: ["A-line", "Wrap"] }, "featured").map((d) => d.id)).toEqual([10, 12, 13]);
    expect(applyFilters(designs, { cut: ["A-line"], colour: ["2"] }, "featured").map((d) => d.id)).toEqual([13]);
  });

  it("sorts by price, keeping the owners' order otherwise", () => {
    expect(applyFilters(designs, {}, "price-asc").map((d) => d.id)).toEqual([12, 10, 13, 11]);
    expect(applyFilters(designs, {}, "price-desc").map((d) => d.id)).toEqual([11, 13, 10, 12]);
    expect(applyFilters(designs, {}, "featured").map((d) => d.id)).toEqual([10, 11, 12, 13]);
  });

  it("returns nothing when no design matches", () => {
    expect(applyFilters(designs, { colour: ["999"] }, "featured")).toEqual([]);
  });
});
