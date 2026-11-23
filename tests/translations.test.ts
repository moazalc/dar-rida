import { describe, expect, it } from "vitest";
import ar from "@/lib/i18n/dictionaries/ar";
import de from "@/lib/i18n/dictionaries/de";
import en from "@/lib/i18n/dictionaries/en";
import es from "@/lib/i18n/dictionaries/es";
import fr from "@/lib/i18n/dictionaries/fr";
import ru from "@/lib/i18n/dictionaries/ru";
import tr from "@/lib/i18n/dictionaries/tr";

/** Every string in a dictionary, by its path ("cart.codeErrors.expired", "home.making.chapters.0.title"). */
function strings(o: unknown, path = "", out = new Map<string, string>()) {
  if (typeof o === "string") out.set(path, o);
  else if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) strings(v, path ? `${path}.${k}` : k, out);
  return out;
}
const placeholders = (s: string) => [...s.matchAll(/\{[a-zA-Z]+\}/g)].map((m) => m[0]).sort();

const source = strings(en);

describe.each([
  ["ar", ar],
  ["fr", fr],
  ["ru", ru],
  ["tr", tr],
  ["de", de],
  ["es", es],
] as const)("%s dictionary", (_name, dict) => {
  const translated = strings(dict);

  it("has every English string and nothing extra", () => {
    expect([...source.keys()].filter((k) => !translated.has(k))).toEqual([]);
    expect([...translated.keys()].filter((k) => !source.has(k))).toEqual([]);
  });

  it("keeps every {placeholder} and leaves nothing blank that English fills", () => {
    const wrong = [...source].flatMap(([k, s]) => {
      const t = translated.get(k);
      if (t === undefined) return [];
      if (s !== "" && t.trim() === "") return [`${k}: blank`];
      return placeholders(s).join() === placeholders(t).join() ? [] : [`${k}: ${placeholders(t).join()} ≠ ${placeholders(s).join()}`];
    });
    expect(wrong).toEqual([]);
  });
});
