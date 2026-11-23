import { describe, expect, it } from "vitest";
import { checkoutExtras } from "@/lib/orders/extras";

const field = (key: string, value: { dropdown?: string | null; text?: string | null }) => ({
  key,
  type: value.dropdown !== undefined ? "dropdown" : "text",
  dropdown: value.dropdown !== undefined ? { value: value.dropdown } : undefined,
  text: value.text !== undefined ? { value: value.text } : undefined,
});

describe("checkoutExtras", () => {
  it("reads the gift choice, the card note and the WhatsApp consent", () => {
    const extras = checkoutExtras([field("gift", { dropdown: "yes" }), field("giftnote", { text: "  Happy Eid, Mama  " }), field("whatsapp", { dropdown: "yes" })]);
    expect(extras).toEqual({ gift: true, giftNote: "Happy Eid, Mama", whatsappUpdates: true });
  });

  it("defaults to no gift and no WhatsApp", () => {
    expect(checkoutExtras(undefined)).toEqual({ gift: false, giftNote: null, whatsappUpdates: false });
    expect(checkoutExtras([field("gift", { dropdown: null }), field("giftnote", { text: "" })])).toEqual({ gift: false, giftNote: null, whatsappUpdates: false });
  });

  it("keeps a note even when the gift box was left at no", () => {
    expect(checkoutExtras([field("gift", { dropdown: "no" }), field("giftnote", { text: "For Huda" })]).giftNote).toBe("For Huda");
  });
});
