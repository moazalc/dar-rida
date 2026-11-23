import { afterEach, describe, expect, it, vi } from "vitest";
import { isRoutableLocale, locales, publishedLocales } from "@/lib/i18n/config";
import { pickLocale } from "@/lib/i18n/negotiate";

afterEach(() => vi.unstubAllEnvs());

describe("locales", () => {
  it("lists the seven, all published", () => {
    expect(locales).toEqual(["en", "ar", "fr", "ru", "tr", "de", "es"]);
    expect(publishedLocales).toEqual(locales);
  });
  it("every locale is routable", () => {
    for (const l of locales) expect(isRoutableLocale(l)).toBe(true);

  });
});

describe("pickLocale", () => {
  it("the cookie wins", () => {
    expect(pickLocale({ cookie: "ar", acceptLanguage: "en" })).toBe("ar");
  });
  it("then the best Accept-Language match", () => {
    expect(pickLocale({ acceptLanguage: "de;q=0.4, ar;q=0.9" })).toBe("ar");
    expect(pickLocale({ acceptLanguage: "ar-LY,ar;q=0.9" })).toBe("ar");
  });
  it("matches the new languages by region too", () => {
    expect(pickLocale({ acceptLanguage: "fr-CA, fr;q=0.9" })).toBe("fr");
    expect(pickLocale({ acceptLanguage: "tr-TR" })).toBe("tr");
  });
  it("Libya defaults to Arabic", () => {
    expect(pickLocale({ country: "LY" })).toBe("ar");
  });
  it("falls back to English and ignores junk", () => {
    expect(pickLocale({})).toBe("en");
    expect(pickLocale({ cookie: "xx", acceptLanguage: "*" })).toBe("en");
  });
});
