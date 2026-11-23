import type { GlobalConfig } from "payload";
import { DEFAULT_MAKING_DAYS } from "@/lib/orders/fulfilment";
import { whatsappLink } from "@/lib/house-format";
import { isAdmin } from "../access";

/** Shop-wide settings the owners edit. */
export const StoreSettings: GlobalConfig = {
  slug: "store-settings",
  label: { en: "Store settings", ar: "إعدادات المتجر" },
  admin: { group: { en: "Settings", ar: "الإعدادات" } },
  access: { read: isAdmin, update: isAdmin },
  fields: [
    {
      name: "customAbayaPrice",
      label: "Custom abaya price (USD)",
      type: "number",
      required: true,
      min: 0,
      defaultValue: 0,
      admin: { step: 1, description: "The price of an abaya from Design your own. Option extras come later." },
    },
    {
      name: "customAbayaPriceAed",
      label: "Custom abaya price (AED)",
      type: "number",
      min: 0,
      admin: { step: 1, description: "The same, for customers shipping to the UAE." },
    },
    {
      name: "showLyd",
      label: "Show LYD prices in Libya",
      type: "checkbox",
      defaultValue: false,
      admin: { description: "Libya then sees each design's LYD price (where entered), with the USD amount that is charged." },
    },
    {
      name: "orderNotificationEmails",
      label: "Send new-order emails to",
      type: "array",
      fields: [{ name: "email", type: "email", required: true }],
    },
    {
      name: "defaultMakingDays",
      label: "Default making time (days)",
      type: "number",
      min: 1,
      max: 120,
      defaultValue: DEFAULT_MAKING_DAYS,
      admin: { step: 1, description: "For designs without their own making time, and custom abayas." },
    },
    {
      name: "defaultLeadTime",
      label: "Default lead time",
      type: "text",
      localized: true,
      admin: { description: 'Shown when a design has none of its own, e.g. "Ready in 3–4 weeks"' },
    },
    {
      name: "house",
      label: "Contact details shown on the site",
      type: "group",
      admin: { description: "Each one shows on the site only once it is filled in. Nothing here is made up for you." },
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "whatsapp",
              label: "WhatsApp number",
              type: "text",
              admin: { description: "International format, e.g. +971 50 123 4567. Turns on every Help on WhatsApp button." },
              validate: (value: unknown) => (!value || whatsappLink(String(value)) ? true : "Use the international format, e.g. +971 50 123 4567"),
            },
            { name: "email", label: "Contact email", type: "email" },
          ],
        },
        {
          type: "row",
          fields: [
            { name: "replyTime", label: "We usually reply", type: "text", localized: true, admin: { description: 'e.g. "within a day"' } },
            { name: "hours", label: "Hours", type: "text", localized: true, admin: { description: 'e.g. "Sunday to Thursday, 10:00–19:00 (UAE time)"' } },
          ],
        },
      ],
    },
    {
      name: "appointments",
      label: "Appointments",
      type: "group",
      admin: { description: "Shown on the Appointments page. Empty fields are left out." },
      fields: [
        {
          type: "row",
          fields: [
            { name: "videoMinutes", label: "Video fitting length (minutes)", type: "number", min: 5, max: 180, admin: { step: 5 } },
            { name: "homeFee", label: "Home or hotel fitting fee (AED)", type: "number", min: 0, admin: { step: 1, description: "0 for free. Empty: not shown." } },
          ],
        },
        { name: "homeCities", label: "Home or hotel fitting: cities", type: "text", localized: true, admin: { description: 'e.g. "Dubai, Sharjah and Abu Dhabi"' } },
      ],
    },
  ],
};
