import type { CollectionConfig } from "payload";
import { isAdmin } from "../access";

const readOnly = { readOnly: true } as const;

/**
 * Appointment requests from the Appointments page. The house confirms each one
 * by hand (WhatsApp or email) and keeps the status here.
 */
export const Appointments: CollectionConfig = {
  slug: "appointments",
  labels: { singular: { en: "Appointment request", ar: "طلب موعد" }, plural: { en: "Appointments", ar: "المواعيد" } },
  admin: {
    group: { en: "Orders", ar: "الطلبات" },
    useAsTitle: "name",
    defaultColumns: ["name", "type", "status", "times", "createdAt"],
    description: "Requests from the Appointments page. Reply on WhatsApp or by email, then set the status.",
  },
  defaultSort: "-createdAt",
  access: { read: isAdmin, create: isAdmin, update: isAdmin, delete: isAdmin },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "status",
          type: "select",
          required: true,
          defaultValue: "new",
          index: true,
          options: [
            { label: { en: "New", ar: "جديد" }, value: "new" },
            { label: { en: "Confirmed", ar: "مؤكد" }, value: "confirmed" },
            { label: { en: "Done", ar: "تم" }, value: "done" },
            { label: { en: "Cancelled", ar: "ملغى" }, value: "cancelled" },
          ],
        },
        {
          name: "type",
          type: "select",
          required: true,
          admin: readOnly,
          options: [
            { label: { en: "WhatsApp measurement check", ar: "مراجعة المقاسات عبر واتساب" }, value: "whatsapp" },
            { label: { en: "Video fitting", ar: "قياس عبر الفيديو" }, value: "video" },
            { label: { en: "Home or hotel fitting", ar: "قياس في المنزل أو الفندق" }, value: "fitting" },
          ],
        },
      ],
    },
    {
      type: "row",
      fields: [
        { name: "name", type: "text", required: true, admin: readOnly },
        { name: "email", type: "email", required: true, admin: readOnly },
        { name: "phone", type: "text", admin: readOnly },
      ],
    },
    { name: "times", label: { en: "Times that suit her", ar: "الأوقات المناسبة" }, type: "textarea", required: true, admin: readOnly },
    { name: "city", label: { en: "Where (fitting)", ar: "المكان" }, type: "text", admin: readOnly },
    { name: "note", type: "textarea", admin: readOnly },
    {
      type: "row",
      fields: [
        { name: "country", type: "text", admin: readOnly },
        { name: "locale", type: "text", admin: readOnly },
      ],
    },
    { name: "houseNote", label: { en: "Your note", ar: "ملاحظتك" }, type: "textarea", admin: { description: "Only you see this." } },
  ],
};
