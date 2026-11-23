import type { CollectionConfig } from "payload";
import { isAdmin } from "../access";

const readOnly = { readOnly: true } as const;

/**
 * Reviews from verified buyers (sent from the link in the delivered email).
 * Nothing shows on the site until the owner sets it to Approved.
 */
export const Reviews: CollectionConfig = {
  slug: "reviews",
  labels: { singular: { en: "Review", ar: "تقييم" }, plural: { en: "Reviews", ar: "التقييمات" } },
  admin: {
    group: { en: "Orders", ar: "الطلبات" },
    useAsTitle: "name",
    defaultColumns: ["name", "design", "rating", "status", "createdAt"],
    description: "Approve a review to show it on the design's page and on Home. Only buyers can leave one.",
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
          defaultValue: "pending",
          index: true,
          options: [
            { label: { en: "Waiting for you", ar: "بانتظار المراجعة" }, value: "pending" },
            { label: { en: "Approved", ar: "منشور" }, value: "approved" },
            { label: { en: "Hidden", ar: "مخفي" }, value: "hidden" },
          ],
        },
        { name: "rating", type: "number", required: true, min: 1, max: 5, admin: readOnly },
      ],
    },
    { name: "body", label: { en: "Review", ar: "التقييم" }, type: "textarea", required: true, admin: readOnly },
    {
      type: "row",
      fields: [
        { name: "name", label: { en: "Shown as", ar: "يظهر باسم" }, type: "text", required: true, admin: { description: "First name and last initial." } },
        { name: "country", type: "text", admin: readOnly },
        { name: "locale", type: "text", admin: readOnly },
      ],
    },
    { name: "photo", type: "upload", relationTo: "media", admin: readOnly },
    {
      type: "row",
      fields: [
        { name: "design", type: "relationship", relationTo: "designs", required: true, index: true, admin: readOnly },
        { name: "order", type: "relationship", relationTo: "orders", required: true, index: true, admin: readOnly },
      ],
    },
  ],
};
