import { afterEach, describe, expect, it, vi } from "vitest";
import { canEditMeasurements, grantsFor, parseGrants, signOrderGrant, verifyOrderGrant } from "@/lib/orders/access";

afterEach(() => vi.unstubAllEnvs());

describe("guest order access", () => {
  it("signs a grant that only verifies for the same order", () => {
    vi.stubEnv("PAYLOAD_SECRET", "test-secret-123");
    const grant = signOrderGrant("DR-1043");
    expect(verifyOrderGrant(grant, "DR-1043")).toBe(true);
    expect(verifyOrderGrant(grant, "DR-1044")).toBe(false);
    expect(verifyOrderGrant(grant.replace(/.$/, (c) => (c === "a" ? "b" : "a")), "DR-1043")).toBe(false);
  });

  it("refuses grants signed with another secret", () => {
    vi.stubEnv("PAYLOAD_SECRET", "one");
    const grant = signOrderGrant("DR-1043");
    vi.stubEnv("PAYLOAD_SECRET", "two");
    expect(verifyOrderGrant(grant, "DR-1043")).toBe(false);
  });

  it("keeps the five most recent grants in the cookie, newest first, no duplicates", () => {
    vi.stubEnv("PAYLOAD_SECRET", "s");
    let cookie = "";
    for (const n of ["DR-1", "DR-2", "DR-3", "DR-4", "DR-5", "DR-6", "DR-2"]) cookie = grantsFor(cookie, signOrderGrant(n));
    const grants = parseGrants(cookie);
    expect(grants).toHaveLength(5);
    expect(grants[0].startsWith("DR-2.")).toBe(true);
    expect(grants.filter((g) => g.startsWith("DR-2.")).length).toBe(1);
  });

  it("ignores garbage in the cookie", () => {
    expect(parseGrants("nonsense;;<script>")).toEqual([]);
  });
});

describe("canEditMeasurements", () => {
  it("only until production starts", () => {
    expect(canEditMeasurements("paid")).toBe(true);
    for (const s of ["pending_payment", "in_production", "shipped", "completed", "cancelled", null]) expect(canEditMeasurements(s)).toBe(false);
  });
});
