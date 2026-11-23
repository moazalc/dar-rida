import type { CollectionConfig } from "payload";
import { isAdmin } from "../access";

/**
 * The collection page's filters: colours, fabrics, details and occasions. The
 * owner creates them and ticks them on each design; a filter only shows once
 * two or more of its tags are in use. (Cut comes from each design's cut line.)
 */
export const Tags: CollectionConfig = {
  slug: "tags",
  labels: { singular: { en: "Tag", ar: "وسم" }, plural: { en: "Tags", ar: "الوسوم" } },
  admin: {
    group: { en: "Shop", ar: "المتجر" },
    useAsTitle: "name",
    defaultColumns: ["name", "kind", "sortOrder"],
    description: "Filters on the collection page. Tick them on each design.",
  },
  defaultSort: "sortOrder",
  access: { read: () => true, create: isAdmin, update: isAdmin, delete: isAdmin },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "kind",
          type: "select",
          required: true,
          options: [
            { label: { en: "Colour", ar: "اللون" }, value: "colour" },
            { label: { en: "Fabric", ar: "القماش" }, value: "fabric" },
            { label: { en: "Details", ar: "التفاصيل" }, value: "detail" },
            { label: { en: "Occasion", ar: "المناسبة" }, value: "occasion" },
          ],
        },
        { name: "name", type: "text", required: true, localized: true },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "swatch",
          type: "text",
          admin: {
            description: "Colours only: the swatch, as a hex code like #1d1a19",
            condition: (data) => data?.kind === "colour",
          },
          validate: (value: unknown) => (!value || /^#[0-9a-f]{6}$/i.test(String(value)) ? true : "A hex code like #1d1a19"),
        },
        { name: "sortOrder", type: "number", defaultValue: 0 },
      ],
    },
  ],
};
