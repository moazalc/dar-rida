// Appointment requests (blueprint F5): she picks a type, gives times that suit
// her and how to reach her; the house confirms by hand. Pure helpers, tested
// in tests/appointments.test.ts.

import type { MarketView } from "@/lib/markets";

export const APPOINTMENT_TYPES = ["whatsapp", "video", "fitting"] as const;
export type AppointmentType = (typeof APPOINTMENT_TYPES)[number];

/**
 * Which types to offer. A home or hotel fitting is UAE only; the WhatsApp check
 * needs the house's WhatsApp number to exist.
 */
export function appointmentTypes(view: MarketView, hasWhatsapp: boolean): AppointmentType[] {
  return APPOINTMENT_TYPES.filter((t) => (t === "whatsapp" ? hasWhatsapp : t === "fitting" ? view === "uae" : true));
}

export type AppointmentInput = {
  type: AppointmentType;
  name: string;
  email: string;
  phone: string;
  times: string;
  city: string;
  note: string;
};

export type AppointmentField = "type" | "name" | "email" | "phone" | "times" | "city" | "note";
export type AppointmentParse = { ok: true; value: AppointmentInput } | { ok: false; field: AppointmentField };

const line = (v: unknown, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max + 1);
const block = (v: unknown, max: number) =>
  String(v ?? "")
    .replace(/\r\n?/g, "\n")
    .replace(/[^\S\n]+/g, " ")
    .trim()
    .slice(0, max + 1);

/**
 * Checks a request against the types on offer. A phone is needed for WhatsApp
 * and the fitting (the house calls to confirm the address); a city for the fitting.
 */
export function parseAppointment(raw: Record<string, unknown>, offered: AppointmentType[]): AppointmentParse {
  const type = String(raw.type ?? "") as AppointmentType;
  if (!offered.includes(type)) return { ok: false, field: "type" };
  const name = line(raw.name, 120);
  if (name.length < 2 || name.length > 120) return { ok: false, field: "name" };
  const email = line(raw.email, 200).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 200) return { ok: false, field: "email" };
  const phone = line(raw.phone, 30);
  const digits = phone.replace(/\D/g, "");
  if (phone && (!/^\+?[\d\s().-]+$/.test(phone) || digits.length < 7 || digits.length > 15)) return { ok: false, field: "phone" };
  if (!phone && type !== "video") return { ok: false, field: "phone" };
  const times = block(raw.times, 500);
  if (times.length < 3 || times.length > 500) return { ok: false, field: "times" };
  const city = line(raw.city, 120);
  if (type === "fitting" && (city.length < 2 || city.length > 120)) return { ok: false, field: "city" };
  const note = block(raw.note, 1500);
  if (note.length > 1500) return { ok: false, field: "note" };
  return { ok: true, value: { type, name, email, phone, times, city: type === "fitting" ? city : "", note } };
}
