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
- Static site: `index.html` (all CSS/JS inline) + `hero.jpg` (their lounge photo).
- Render static site, publish path `./`, no build. Auto-deploys on push to `main`.
- Hero: their lounge photo with a WebGL shader fire (canvases #fire back, #flame shader, #logs front) drawn into the fireplace opening
  (`#fire` positioned at left 37.7% / top 36.2% / 24.8% x 21.1% of the 2016x1512 photo).

## Brand (from their Facebook graphics)
Black backgrounds, gold-foil serif (Cinzel), gold script (Great Vibes), Montserrat body,
gold RL leaf monogram, cognac leather, whiskey, cigars on dark wood.
Tagline: "A refined take on the gentlemen's spa & cigar lounge." / "Becoming your new favorite spot."
Veteran-Owned • Premium Cigars • Crafted Cocktails • Private Atmosphere.

## Decisions (date — decision — reason)
- 2026-11-27 — Brand look follows the Facebook renderings, not the room photo — Steve said FB renderings are the basis.
- 2026-11-27 — Live fire in the hero fireplace — Steve asked for a real fireplace burning.
- 2026-11-27 — Hours: Barber & Spa 11–7; Lounge Mon–Thu 11 AM–12 AM, Sat–Sun 11 AM–2 AM (Friday not listed; shown with weekend) — from their Facebook.
- 2026-11-27 — Static site on Render first; booking is front-end only for now.

## Open items
1. Real spa menu, member prices, membership tiers, events (current ones are labeled samples).
2. Their Facebook images (leather barber chair, whiskey glass, cigars on wood) to replace drawn stand-ins.
3. Confirm Friday lounge hours, phone, email, Instagram.
4. Live booking backend (Render web service + Postgres + text confirmations + staff/admin view with PIN).
5. Custom domain.
6. Steve's note "Owner dosea also" was cut off — ask what else the owner offers.

## Change log
- 2026-11-27 — Fire rebuilt as a WebGL noise-shader flame (logs + coals drawn in front, firebox brick behind) for realism.
- 2026-11-27 — First build: hero with fireplace, lounge, spa menu (guest/member), packages, booking, membership, events, private room, visit/hours.
