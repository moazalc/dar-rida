import { describe, expect, it } from "vitest";
import { timelineSteps } from "@/lib/orders/timeline";

const base = { paidAt: "2026-11-20T10:00:00Z", readyBy: "2026-12-04T00:00:00Z", expectedDelivery: null, productionStartedAt: null, shippedAt: null, deliveredAt: null };

describe("timelineSteps", () => {
  it("just paid: paid done, making next with its ready-by estimate", () => {
    expect(timelineSteps({ ...base, status: "paid" })).toEqual([
      { key: "paid", state: "done", date: "2026-11-20T10:00:00Z", estimate: false },
      { key: "making", state: "current", date: "2026-12-04T00:00:00Z", estimate: true },
      { key: "shipped", state: "upcoming", date: null, estimate: false },
      { key: "delivered", state: "upcoming", date: null, estimate: false },
    ]);
  });

  it("shipped: delivery shows the expected date as an estimate", () => {
    const steps = timelineSteps({ ...base, status: "shipped", productionStartedAt: "2026-11-22T00:00:00Z", shippedAt: "2026-12-03T00:00:00Z", expectedDelivery: "2026-12-07T00:00:00Z" });
    expect(steps.map((s) => s.state)).toEqual(["done", "done", "done", "current"]);
    expect(steps[1]).toEqual({ key: "making", state: "done", date: "2026-11-22T00:00:00Z", estimate: false });
    expect(steps[3]).toEqual({ key: "delivered", state: "current", date: "2026-12-07T00:00:00Z", estimate: true });
  });

  it("completed: everything done with real dates", () => {
    const steps = timelineSteps({ ...base, status: "completed", deliveredAt: "2026-12-06T00:00:00Z", shippedAt: "2026-12-03T00:00:00Z" });
    expect(steps.every((s) => s.state === "done")).toBe(true);
    expect(steps[3].date).toBe("2026-12-06T00:00:00Z");
  });

  it("has no timeline while awaiting payment or once cancelled", () => {
    expect(timelineSteps({ ...base, status: "pending_payment" })).toEqual([]);
    expect(timelineSteps({ ...base, status: "cancelled" })).toEqual([]);
  });
});
