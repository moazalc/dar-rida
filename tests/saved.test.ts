import { describe, expect, it } from "vitest";
import { MAX_SAVED, mergeSaved, parseSavedIds, toggleSaved } from "@/lib/saved";

describe("saved designs", () => {
  it("reads only positive whole ids from storage, without duplicates", () => {
    expect(parseSavedIds('[3, 3, "4", -1, 2.5, 7]')).toEqual([3, 7]);
    expect(parseSavedIds("not json")).toEqual([]);
    expect(parseSavedIds(null)).toEqual([]);
  });

  it("toggles an id, newest first", () => {
    expect(toggleSaved([1, 2], 3)).toEqual([3, 1, 2]);
    expect(toggleSaved([1, 2, 3], 2)).toEqual([1, 3]);
  });

  it("merges the device list into the account list without losing either", () => {
    expect(mergeSaved([5, 6], [6, 7])).toEqual([5, 6, 7]);
  });

  it("caps the list", () => {
    const many = Array.from({ length: MAX_SAVED + 10 }, (_, i) => i + 1);
    expect(mergeSaved(many, [999])).toHaveLength(MAX_SAVED);
    expect(toggleSaved(many.slice(0, MAX_SAVED), 999)).toHaveLength(MAX_SAVED);
  });
});
