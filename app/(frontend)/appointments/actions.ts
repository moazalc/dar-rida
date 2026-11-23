"use server";

import { appointmentTypes, parseAppointment, type AppointmentField } from "@/lib/appointments";
import { getCountry } from "@/lib/country";
import { getHouse } from "@/lib/house";
import { isLocale } from "@/lib/i18n/config";
import { marketView } from "@/lib/markets";
import { appointmentEmail } from "@/lib/orders/emails";
import { payloadClient } from "@/lib/payload";
import { siteUrl } from "@/lib/stripe";

export type AppointmentState = { status: "idle" | "sent" } | { status: "error"; field: AppointmentField | "error" };

/** Saves the request in the admin and emails the house. She hears back by hand. */
export async function requestAppointment(_prev: AppointmentState, form: FormData): Promise<AppointmentState> {
  // A field only bots fill in: pretend it went through.
  if (String(form.get("website") ?? "")) return { status: "sent" };
  const locale = String(form.get("locale") ?? "en");
  if (!isLocale(locale)) return { status: "error", field: "error" };
  const [country, house] = await Promise.all([getCountry(), getHouse(locale)]);
  const parsed = parseAppointment(Object.fromEntries(form), appointmentTypes(marketView(country), Boolean(house.whatsapp)));
  if (!parsed.ok) return { status: "error", field: parsed.field };

  const payload = await payloadClient();
  try {
    const doc = await payload.create({
      collection: "appointments",
      data: { status: "new", ...parsed.value, phone: parsed.value.phone || null, city: parsed.value.city || null, note: parsed.value.note || null, country, locale },
      overrideAccess: true,
    });
    const settings = await payload.findGlobal({ slug: "store-settings" });
    const to = (settings.orderNotificationEmails ?? []).map((r) => r.email).filter(Boolean);
    if (to.length) {
      const email = appointmentEmail(parsed.value, country, `${siteUrl()}${payload.config.routes.admin}/collections/appointments/${doc.id}`);
      await payload
        .sendEmail({ to, subject: email.subject, html: email.html, text: email.text, replyTo: parsed.value.email })
        .catch((error: unknown) => payload.logger.error({ err: error }, "Emailing an appointment request failed"));
    } else {
      payload.logger.warn("No new-order email addresses in Store settings, so an appointment request was not emailed");
    }
    return { status: "sent" };
  } catch (error) {
    payload.logger.error({ err: error }, "Saving an appointment request failed");
    return { status: "error", field: "error" };
  }
}
