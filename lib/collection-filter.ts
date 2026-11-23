// The collection's side filters. Safe for client and server: works on plain
// data, and reads the choices from the address so filtering works without JS.

export const facetKeys = ["cut", "colour", "fabric", "detail", "occasion"] as const;
export type FacetKey = (typeof facetKeys)[number];
export type TagKind = Exclude<FacetKey, "cut">;

export const sorts = ["featured", "price-asc", "price-desc"] as const;
export type Sort = (typeof sorts)[number];

export type FilterTag = { id: number; kind: TagKind; name: string; swatch: string | null };
export type FilterableDesign = { id: number; cut: string | null; price: number | null; tags: FilterTag[] };

export type FacetOption = { value: string; label: string; count: number; swatch: string | null };
export type Facet = { key: FacetKey; options: FacetOption[] };
export type Selected = Partial<Record<FacetKey, string[]>>;

const MAX_VALUES = 20;

export function parseFilters(params: URLSearchParams): { selected: Selected; sort: Sort } {
  const selected: Selected = {};
  for (const key of facetKeys) {
    const values = [...new Set(params.getAll(key).map((v) => v.trim().slice(0, 80)).filter(Boolean))].slice(0, MAX_VALUES);
    if (values.length) selected[key] = values;
  }
  const raw = params.get("sort");
  const sort = (sorts as readonly string[]).includes(raw ?? "") ? (raw as Sort) : "featured";
  return { selected, sort };
}

function valuesOf(design: FilterableDesign, key: FacetKey): { value: string; label: string; swatch: string | null }[] {
  if (key === "cut") return design.cut ? [{ value: design.cut, label: design.cut, swatch: null }] : [];
  return design.tags.filter((t) => t.kind === key).map((t) => ({ value: String(t.id), label: t.name, swatch: t.swatch }));
}

/** Each facet's options with how many designs carry them, in first-seen order. Facets with fewer than two options are left out. */
export function buildFacets(designs: FilterableDesign[]): Facet[] {
  return facetKeys
    .map((key) => {
      const options = new Map<string, FacetOption>();
      for (const d of designs) {
        for (const v of valuesOf(d, key)) {
          const found = options.get(v.value);
          if (found) found.count += 1;
          else options.set(v.value, { ...v, count: 1 });
        }
      }
      return { key, options: [...options.values()] };
    })
    .filter((f) => f.options.length >= 2);
}

/** Designs matching every chosen facet (any of its values), sorted. The input order is the owners' order. */
export function applyFilters<T extends FilterableDesign>(designs: T[], selected: Selected, sort: Sort): T[] {
  const matching = designs.filter((d) =>
    facetKeys.every((key) => {
      const wanted = selected[key];
      if (!wanted?.length) return true;
      return valuesOf(d, key).some((v) => wanted.includes(v.value));
    }),
  );
  if (sort === "featured") return matching;
  const dir = sort === "price-asc" ? 1 : -1;
  return [...matching].sort((a, b) => dir * ((a.price ?? Infinity) - (b.price ?? Infinity)));
}
