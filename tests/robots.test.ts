import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import robots from "@/app/robots";

afterEach(() => vi.unstubAllEnvs());

describe("robots", () => {
  it("keeps private pages out in every language", () => {
    vi.stubEnv("SITE_USERNAME", "");
    vi.stubEnv("COMING_SOON", "");
    const rules = robots().rules as { disallow: string[] };
    expect(rules.disallow).toContain("/account");
    expect(rules.disallow).toContain("/ar/account");
    expect(rules.disallow).toContain("/de/cart");
    expect(rules.disallow).toContain("/en/styleguide");
  });
});
