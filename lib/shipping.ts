import type { Country } from "@/lib/markets";

/**
 * The Shipping settings as the admin stores them. Since the one-price rule
 * (blueprint §4) shipping and duties are inside every design's price: the old
 * fee fields are kept in the database but never charged.
 */
type Zone = { fee?: number | null; freeOver?: number | null; deliveryDays?: number | null };
export type ShippingSettings = {
  uae?: Zone | null;
  zones?: ({ name: string; countries?: string[] | null } & Zone)[] | null;
  restOfWorld?: Zone | null;
};

export type Delivery = {
  /** For the order and the workshop: "UAE", the zone's name, or "Rest of world". */
  zone: string;
  /** Usual days from shipping to her door, or null when the owner hasn't set them. */
  days: number | null;
};

const days = (z: Zone | null | undefined) => (typeof z?.deliveryDays === "number" && z.deliveryDays > 0 ? z.deliveryDays : null);

/** Where an order to this country ships from the settings' point of view, and how long delivery usually takes. */
export function deliveryFor(country: Country, settings: ShippingSettings): Delivery {
  if (country === "AE") return { zone: "UAE", days: days(settings.uae) };
  const zone = settings.zones?.find((z) => z.countries?.includes(country));
  return zone ? { zone: zone.name, days: days(zone) } : { zone: "Rest of world", days: days(settings.restOfWorld) };
}
