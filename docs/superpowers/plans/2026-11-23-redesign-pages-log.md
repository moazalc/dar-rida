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
- Saved designs: hearts on cards and the product page, /saved page (992f5bf).
- Reviews (6b31487): `reviews` collection, request email on "mark delivered" with an HMAC link (/review/DR-xxxx?k=), verified-buyer form with optional photo (bytes checked, 5 MB; server action body limit raised to 6 MB), owner approves; stars + section on the product page and Home.
- Account overview + sign-in restyle (68b0bf8).
- Help pages (c2d60ec): Appointments request form (`appointments` collection, emailed to the new-order addresses), How it works, Care, Gifts; Contact reads the admin's house details and ?topic= / ?order=; shipping shows "Included"; returns/FAQ placeholders replaced.
- Home (c097ec3): hero film with pause, promise, trust line, making story (GSAP, reduced-motion safe), reviews, appointment ticket. Paths/Invitation/Detail removed.
- Translations: fr, de, es, ru, tr complete (tests/translations.test.ts checks every key and {placeholder}). Orders keep the shopping language and emails go out in it. Not yet reviewed by native speakers; product content (design descriptions, cuts, fabrics in the admin) is still English for these languages.
- Migration `20261123_170344_redesign_pages` (also lets orders store all seven languages) covers every schema change above; ran clean on an empty database after all earlier migrations.
- Not verified locally: a real Stripe checkout (no Stripe keys locally); emails (no email adapter locally). Test on staging: coupon, custom fields, webhook saving gift fields, review and appointment emails. If the server's reverse proxy limits request size, allow 6 MB for review photos.

## Next
- Before publishing fr/ru/tr/de/es: native-speaker review, and the owner fills each design's text per language in the admin. Publish by adding them to `publishedLocales` in lib/i18n/config.ts. Locally, `dev-all-languages` in .claude/launch.json runs with ALL_LOCALES=1.
- Not restyled: 404, error and coming-soon pages; legal pages (text unchanged).
