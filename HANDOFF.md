# Rustic Leaf website — HANDOFF

Start here, next AI session.

## What this is
Website for **Rustic Leaf Gentlemen's Spa & Cigar Lounge**, 2100 E. Griffin Pkwy, Mission, TX 78572
(Facebook: https://www.facebook.com/rusticleafspacigarlounge). Built for Steve (Stemo / client work).

## How Steve works
- Terse, voice-dictated messages. Give concise, practical answers with reasoning.
- End replies with links (site, Render, repo) and the Dev Billing link https://dev-billing.onrender.com
- Numbered to-do lists with links and step-by-step instructions.
- Render env vars: give exact variable names (e.g. DATABASE_URL), clickable Render links.
- Don't stop work when he interjects unless he says "stop".
- Update this file in the same commit as every change.

## How it's built / shipped
- Front: `index.html` + `admin.html` (static site rustic-leaf.onrender.com). `config.js` points them at the API.
- API: `server.js` (Node, only dep `pg`) on Render web service rustic-leaf-api — bookings, inquiries, editable content (defaults.json seeds it), PIN admin. Env: DATABASE_URL, ADMIN_PIN (0000 for now), SESSION_SECRET, ALLOWED_ORIGINS.
- Render static site, publish path `./`, no build. Auto-deploys on push to `main`.
- Hero: corrected lounge photo (hero.jpg) + black-marble/gold SVG surround (#mantel, 2016x1512 coords) + real fire video (#firevid, Pexels #35042279) served by the API at /fire.mp4 with Pexels as backup source. No drawn/shader fire anymore — removed entirely.
  (opening at left 37.9% / top 35.85% / 25% x 22.15% of the corrected photo; #mantel SVG uses 2016x1512 coords).

## Brand (from their Facebook graphics)
Black backgrounds, gold-foil serif (Cinzel), gold script (Great Vibes), Montserrat body,
gold RL leaf monogram, cognac leather, whiskey, cigars on dark wood.
Tagline: "A refined take on the gentlemen's spa & cigar lounge." / "Becoming your new favorite spot."
Veteran-Owned • Premium Cigars • Crafted Cocktails • Private Atmosphere.

## Decisions (date — decision — reason)
- 2026-11-27 — Use the client's own photos/videos from their official site — Steve asked to use rusticleafllc.com, add what's missing and improve it (incl. their smoke drink).
- 2026-11-27 — One fire only: real video, no code-drawn fallback — Steve saw the old fire flash before the video; don't layer new code over old code.
- 2026-11-27 — Real fireplace video instead of generated flames — Steve: code-drawn logs and fire don't look real.
- 2026-11-27 — Brand look follows the Facebook renderings, not the room photo — Steve said FB renderings are the basis.
- 2026-11-27 — Live fire in the hero fireplace — Steve asked for a real fireplace burning.
- 2026-11-27 — Hours: Barber & Spa 11–7; Lounge Mon–Thu 11 AM–12 AM, Sat–Sun 11 AM–2 AM (Friday not listed; shown with weekend) — from their Facebook.
- 2026-11-27 — Static site on Render first.
- 2026-11-27 — Steve asked for Admin: PIN login (0000 for now, env ADMIN_PIN), real bookings + inquiries in Postgres, all menu/packages/staff/membership/events/hours editable from Admin. Front stays on the static site (keeps rustic-leaf.onrender.com); API is a separate web service.

## Open items
- House pairings are Claude's suggestions from their menu; owner should confirm or edit in Admin → Pairings.
- Durations per service are estimates (site says cut ~30 min, cut+beard ~1 hr); confirm in Admin.
- Their official site lives at rusticleafllc.com (Veritas One). Decide which site the domain points to.
1. Real spa menu, member prices, membership tiers, events (current ones are labeled samples).
2. Their Facebook images (leather barber chair, whiskey glass, cigars on wood) to replace drawn stand-ins.
3. Confirm Friday lounge hours, phone, email, Instagram.
4. Text (SMS) confirmations to guests and new-booking alerts to staff (needs Twilio or similar). Change ADMIN_PIN from 0000.
5. Custom domain.
6. Steve's note "Owner dosea also" was cut off — ask what else the owner offers.

## Change log
- 2026-11-27 — Uses Rustic Leaf's own media from rusticleafllc.com/assets (served and cached by the API at /media/<file>, whitelist in server.js): gold monogram in nav, lounge photo in About, barber-chair video in Spa, shoe-shine video behind Shoe Shine, smoked Old Fashioned loop behind the Lounge, humidor photo behind Cigars, private-room photo in Events, handshake behind Membership, real product photos in Shop, storefront at dusk in Visit, og-share image. Drink Menu is a "smoke stage": their smoked Old Fashioned cloche video fixed behind the menu, dimming as you scroll; Cigar List sits on the humidor photo. Section rail with scroll-spy (desktop) / section dropdown (phone); search kept. Section videos lazy-load and pause off-screen.
- 2026-11-27 — Rebuilt on the official site's real content (rusticleafllc.com, by Veritas One): spa menu (cash prices, card +4%), shoe shine ladder (ShoeShineUS / The Dapper Chaplain), 211-item drink menu and 66-cigar list as searchable full-screen sheets (#drinks, #cigars), real hours/phone/email/Instagram, house rules, private hire (20 seated / 60 buyout) with inquiry form, membership founding list, shop with reserve-for-pickup, map, FAQ, newsletter, LocalBusiness schema. Admin: editors for Spa & Shine, Drink Menu, Cigar List, Pairings, Events, Membership, Shop, Staff, Hours & Contact (+card fee). defaults.json version 2 reseeds the DB content once on deploy.
- 2026-11-27 — Photo re-graded: blue cast removed (warm white balance, more in shadows), gentler local contrast and sharpening (no HDR halos), same perspective fix. Hero taller and photo shifted so the Rustic Leaf sign sits below the nav; hero paragraph removed to keep the fireplace clear.
- 2026-11-27 — Fire loads instantly: /fire.jpg poster (same clip's still) shows as the firebox background before any video bytes; clip switched to 960x540 (15 MB vs 22 MB); until the API's memory cache is warm, /fire.mp4 Range requests are proxied straight to Pexels. Removed the fade-in step.
- 2026-11-27 — Removed all drawn/WebGL fire code (it flashed before the video). Fire is now only real footage: Pexels #35042279 (dark firebox, logs laid across, tall even flames) chosen as the fancier fire; ember glow shows for the half-second before it plays.
- 2026-11-27 — Fancy fireplace: Nero Marquina black-marble surround with gold fluted pilasters, corbels, keystone and RL cartouche (SVG #mantel in photo coordinates). Hero photo perspective-corrected (chimney squared), denoised, CLAHE local contrast, sharpened, upscaled to 3024px; lighter overlay so the sign reads.
- 2026-11-27 — Fire now real footage: Mixkit clip #2707 (Mixkit Stock Video Free License, commercial use OK) cropped into the hearth (#firevid). API caches it and serves /fire.mp4 (Range support); falls back to assets.mixkit.co, then to the shader fire.
- 2026-11-27 — Admin back office (dashboard tiles drill down, bookings with status actions, inquiries/email list, editors for menu, packages, staff, membership, events, hours, booking times, sample-notes toggle). Site loads content from the API; bookings, private-room inquiries and email sign-ups save to Postgres.
- 2026-11-27 — Fire rebuilt as a WebGL noise-shader flame (logs + coals drawn in front, firebox brick behind) for realism.
- 2026-11-27 — First build: hero with fireplace, lounge, spa menu (guest/member), packages, booking, membership, events, private room, visit/hours.
