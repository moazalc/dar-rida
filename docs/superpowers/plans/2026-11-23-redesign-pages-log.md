# Redesign pages: build log

Branch `redesign-pages` (off `redesign-foundation`). Spec: `docs/superpowers/specs/2026-11-23-redesign-blueprint-design.md`.
Mock-ups: the design canvas artifact (claude.ai/artifact/QHKxrFcSoGp3jJFH9Ez5ZD). The owner asked to implement directly, without a written plan.

## Rules carried from the owner
- Never build Docker/Next images on the Hetzner server. Build locally, `docker save | gzip | ssh hetzner 'gunzip | docker load'`.
- Staging first; production only with the owner's OK. Ask before pushing.
- No invented facts: unknown owner values show only when set in the admin, or as [brackets] in copy.
- Gift is chosen at Stripe checkout. Book a fitting (needle icon) is UAE only; elsewhere "Ask about fit" goes to Contact.
- Tailor's-ticket style (`.ticket` in globals.css), dotted leaders (`.leader`), espresso bag summary, connected timeline dots.

## Done
- Phase 1 leftovers (72d8de6). Not done: `adminRoute()` in client code still assumes `/atelier` when ADMIN_PATH is custom (harmless: the shop never links to the admin).
- One price (a5e78c6): `deliveryFor()` replaces `shippingFor()`; no shipping line at Stripe; admin fee fields hidden.
- Header, phone menu, search panel, first-visit note, market sheet, footer (f33ec81).
- Collection with tags + side filters (daf57ec). Product page A + signature drawing (2c18e51).
- Bag, discount codes, gift/WhatsApp at Stripe, order confirmed + timeline (8534bba). LYD display for Libya.
- Track order + order view + measurement edits (548cdc7).
- Wishlist started: lib/saved.ts, SavedProvider in layout, SaveButton, saved actions, customers.saved. NOT DONE: hearts on cards/product page, the /saved page.
- Not verified locally: a real Stripe checkout (no Stripe keys locally). Test on staging: coupon, custom fields, webhook saving gift fields.

## Schema changes waiting for one migration (run `pnpm payload migrate:create redesign_pages` before staging)
- store-settings: `house` group (whatsapp, email, replyTime, hours), `appointments` group (videoMinutes, homeFee, homeCities), `showLyd`.
- New collections: `tags`, `discount-codes`. designs: `tagline`, `tags`, `priceLyd`. carts: `discountCode`, lines `priceSeen`/`currencySeen`.
- customers: `saved`.
- orders: `discount`, `discountCode`, `gift`, `giftNote`, `whatsappUpdates`.

## Next
- Collection (banner + side filters, tags), product (layout A, measure ticket, fitting/ask-about-fit), signature drawing.
- Bag (espresso summary, states), discount codes, checkout (gift custom fields, WhatsApp consent), order confirmed.
- Phase 3: account restyle + sign-in, order page edits, track order, wishlist, reviews.
- Phase 4: help pages incl. How it works, Appointments (request form), care, gifts, 404/error/coming soon.
- Phase 5: Home. Phase 6: translations.
