import { describe, expect, it } from "vitest";
import { marketView } from "@/lib/markets";
import { whatsappLink } from "@/lib/house-format";

describe("market views", () => {
  it("gives Libya its own view and everyone else UAE or global", () => {
    expect(marketView("AE")).toBe("uae");
    expect(marketView("LY")).toBe("libya");
    expect(marketView("FR")).toBe("global");
    expect(marketView(null)).toBe("global");
  });
});

describe("whatsappLink", () => {
  it("builds a wa.me link from an international number", () => {
    expect(whatsappLink("+971 50 123 4567")).toBe("https://wa.me/971501234567");
    expect(whatsappLink("00971501234567")).toBe("https://wa.me/971501234567");
  });

  it("adds a prefilled message", () => {
    expect(whatsappLink("971501234567", "Hi, order DR-1001")).toBe("https://wa.me/971501234567?text=Hi%2C%20order%20DR-1001");
  });

  it("is null without a usable number", () => {
    expect(whatsappLink(null)).toBeNull();
    expect(whatsappLink("")).toBeNull();
    expect(whatsappLink("12345")).toBeNull();
  });
});
