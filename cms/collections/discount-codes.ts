import type { CollectionConfig } from "payload";
import { normalizeCode } from "@/lib/discounts";
import { isAdmin } from "../access";

/**
 * Discount codes. A customer enters one in the bag; it is checked again on
 * every change and at checkout. One code per order.
 */
export const DiscountCodes: CollectionConfig = {
  slug: "discount-codes",
  labels: { singular: { en: "Discount code", ar: "رمز خصم" }, plural: { en: "Discount codes", ar: "رموز الخصم" } },
  admin: {
    group: { en: "Shop", ar: "المتجر" },
    useAsTitle: "code",
    defaultColumns: ["code", "kind", "active", "uses", "maxUses", "endsAt"],
    description: "Codes customers can enter in the bag. Leave a limit empty for none.",
  },
  access: { read: isAdmin, create: isAdmin, update: isAdmin, delete: isAdmin },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data && typeof data.code === "string") data.code = normalizeCode(data.code) ?? data.code;
        return data;
      },
    ],
  },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "code",
          type: "text",
          required: true,
          unique: true,
          index: true,
          admin: { description: "Letters and numbers, e.g. EID10. Saved in capitals." },
          validate: (value: unknown) => (normalizeCode(value) ? true : "2 to 40 letters, numbers, - or _"),
        },
        { name: "active", type: "checkbox", defaultValue: true, admin: { description: "Untick to stop it at once" } },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "kind",
          type: "select",
          required: true,
          defaultValue: "percent",
          options: [
            { label: "Percent off", value: "percent" },
            { label: "Fixed amount off", value: "fixed" },
          ],
        },
        { name: "percent", type: "number", min: 1, max: 100, admin: { condition: (d) => d?.kind === "percent", step: 1 } },
        { name: "amountAed", label: "Amount (AED)", type: "number", min: 1, admin: { condition: (d) => d?.kind === "fixed", step: 1, description: "For the UAE. Empty: not valid there." } },
        { name: "amountUsd", label: "Amount (USD)", type: "number", min: 1, admin: { condition: (d) => d?.kind === "fixed", step: 1, description: "For everywhere else. Empty: not valid there." } },
      ],
    },
    {
      name: "markets",
      type: "select",
      hasMany: true,
      options: [
        { label: "UAE", value: "uae" },
        { label: "Libya", value: "libya" },
        { label: "Rest of the world", value: "global" },
      ],
      admin: { description: "Empty: every market." },
    },
    {
      name: "designs",
      type: "relationship",
      relationTo: "designs",
      hasMany: true,
      admin: { description: "Empty: every design. Otherwise only these designs are discounted." },
    },
    {
      type: "row",
      fields: [
        { name: "startsAt", label: "Starts", type: "date", admin: { date: { pickerAppearance: "dayAndTime" } } },
        { name: "endsAt", label: "Ends", type: "date", admin: { date: { pickerAppearance: "dayAndTime" } } },
      ],
    },
    {
      type: "row",
      fields: [
        { name: "maxUses", label: "Total uses allowed", type: "number", min: 1, admin: { step: 1 } },
        {
          name: "oncePerCustomer",
          type: "checkbox",
          defaultValue: false,
          admin: { description: "Once per customer. Customers must be signed in to use it." },
        },
        { name: "uses", label: "Used so far", type: "number", defaultValue: 0, admin: { readOnly: true, description: "Paid orders only" } },
      ],
    },
  ],
};
