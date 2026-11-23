// Saved designs (the wishlist): ids of designs. Guests keep them in the
// browser; signed in, they live on the account and follow her across devices.

export const MAX_SAVED = 50;
export const SAVED_STORAGE_KEY = "dr_saved";

const isId = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v > 0;
const unique = (ids: number[]) => [...new Set(ids)].slice(0, MAX_SAVED);

export function parseSavedIds(raw: string | null | undefined): number[] {
  try {
    const value: unknown = JSON.parse(raw ?? "[]");
    return Array.isArray(value) ? unique(value.filter(isId)) : [];
  } catch {
    return [];
  }
}

export function cleanSavedIds(input: unknown): number[] {
  return Array.isArray(input) ? unique(input.filter(isId)) : [];
}

/** Add (in front) or remove one design. */
export function toggleSaved(ids: number[], id: number): number[] {
  return ids.includes(id) ? ids.filter((x) => x !== id) : unique([id, ...ids]);
}

/** The account's list, then anything new from this device. */
export function mergeSaved(account: number[], device: number[]): number[] {
  return unique([...account, ...device]);
}
