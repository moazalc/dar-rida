// An order's way to her door, for the confirmed page, the order page and
// Track order: four steps joined by a line. Dates are real where they exist,
// estimates (ready-by, expected delivery) where they don't yet.

export type TimelineKey = "paid" | "making" | "shipped" | "delivered";
export type TimelineStep = { key: TimelineKey; state: "done" | "current" | "upcoming"; date: string | null; estimate: boolean };

export type TimelineOrder = {
  status?: string | null;
  paidAt?: string | null;
  readyBy?: string | null;
  productionStartedAt?: string | null;
  shippedAt?: string | null;
  expectedDelivery?: string | null;
  deliveredAt?: string | null;
};

const reached: Record<string, number> = { paid: 1, in_production: 2, shipped: 3, completed: 4 };

export function timelineSteps(order: TimelineOrder): TimelineStep[] {
  const level = reached[order.status ?? ""];
  if (!level) return [];
  // Steps done: paid (1), making once shipped (3+), shipped (3+), delivered (4).
  const done = [level >= 1, level >= 3, level >= 3, level >= 4];
  const current = done.indexOf(false);
  const state = (i: number): TimelineStep["state"] => (done[i] ? "done" : i === current ? "current" : "upcoming");
  const real = (d: string | null | undefined) => ({ date: d ?? null, estimate: false });
  const guess = (d: string | null | undefined) => (d ? { date: d, estimate: true } : { date: null, estimate: false });

  return [
    { key: "paid", state: state(0), ...real(order.paidAt) },
    { key: "making", state: state(1), ...(order.productionStartedAt ? real(order.productionStartedAt) : guess(order.readyBy)) },
    { key: "shipped", state: state(2), ...real(order.shippedAt) },
    { key: "delivered", state: state(3), ...(order.deliveredAt ? real(order.deliveredAt) : done[2] ? guess(order.expectedDelivery) : real(null)) },
  ];
}
