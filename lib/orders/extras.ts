// The extra questions asked at Stripe Checkout (custom fields), and reading
// the answers back. Gift options are chosen there, not in the bag.

type Field = { key: string; dropdown?: { value?: string | null } | null; text?: { value?: string | null } | null };

export type CheckoutExtras = { gift: boolean; giftNote: string | null; whatsappUpdates: boolean };

export function checkoutExtras(fields: Field[] | null | undefined): CheckoutExtras {
  const get = (key: string) => fields?.find((f) => f.key === key);
  const note = get("giftnote")?.text?.value?.trim().slice(0, 255) || null;
  return {
    gift: get("gift")?.dropdown?.value === "yes",
    giftNote: note,
    whatsappUpdates: get("whatsapp")?.dropdown?.value === "yes",
  };
}
