# PRD v2: TCG Dane

**Date:** 2026-12-19
**Status:** Draft for the owner's review. Until approved, `planning/tcgdane-prd.md` stays the source of truth.
**Reference product:** hobbyai.com (seen 2026-12-19, see `planning/hobbyai-gap-analysis.md`)
**Delivery plan:** `planning/rails-rebuild-plan.md`

Claims about the reference product are tagged **[Observed]** or **[Inferred]**.

## Decisions

**Confirmed** by the owner; **Proposed** still needs a yes.

| # | Topic | Decision | State |
|---|---|---|---|
| N1 | Reference | Business and design follow hobbyai.com, built with our own code, name and assets | Confirmed |
| N2 | Build | Start again with a new app | Confirmed |
| N3 | Stack | Ruby on Rails, Turbo, Stimulus, Vite, Tailwind, PostgreSQL; Cloudflare in front for DNS, TLS and caching | Confirmed |
| N4 | Launch date | Live by 2026-12-24, starting 2026-12-20 | Confirmed |
| N5 | Sign-in | Google, Apple, or email. Replaces D16. Launch with Google and email; Apple is added later | Confirmed |
| N6 | Hosting | MatBao Cloud Server (Linux VPS with root access) runs Rails and PostgreSQL together on one server, plus the daily jobs. Plan at least CS3 (2 GB, 2 cores), CS4 (4 GB, 2 cores) preferred. Cloudflare sits in front for DNS, TLS and caching; images in Cloudflare R2 | Proposed |
| N7 | Budget | A monthly hosting fee: MatBao Cloud Server about 529,000 to 809,000 VND for CS3 to CS4 (check current price and VAT on matbao.net). Apple's yearly membership is decided when Apple sign-in is built. Replaces D12 | Proposed |
| N8 | Launch games | Pokémon English only (keeps D2) | Confirmed |
| N9 | Email sign-up | Email and password, with verification | Confirmed |
| N10 | Existing user data | Not moved | Confirmed |

**Kept from v1:** markets US and Vietnam in USD and VND (D1), web only (D3), English UI (D13), manual price override for Vietnam (D15), TCGCSV prices and TCGdex catalog (D18), money rules (D19).

## 1. Product

**Purpose:** collectors see what their Pokémon cards are worth now, what they paid, and how the value changes.

**Value:**
- Browse the whole catalog with prices, without an account.
- Track collections with cost and profit/loss, in USD or VND.
- Record local Vietnamese prices by hand.

**Business model:** free for collectors, no paid plan at launch. hobbyai says its collector features are free forever [Observed]. Affiliate buy links are a possible later income [Inferred]. The user profile keeps a `plan` field.

**Users**

| User | Needs |
|---|---|
| Guest | Search, browse sets and cards, see prices |
| Collector (signed in, verified) | All of the above, plus collections and holdings |
| Owner | Run imports and price jobs, handle takedown requests |

## 2. Launch scope

| ID | Feature | Done when |
|---|---|---|
| L1 | App shell | Sidebar, breadcrumb, search, currency menu; works on a phone |
| L2 | Home | Search, popular picks, the collector's totals, recommended cards |
| L3 | Explore | All cards in a grid; filter by name or number, set, rarity, has price; sort; pages |
| L4 | Card tile | Image, name, number, set, rarity, price, change, add button; same everywhere |
| L5 | Sets | Sets with logos, newest first; a set page with its cards and prices |
| L6 | Card page | Image, printings with prices, price box, add button, chart 1W/1M/3M/All |
| L7 | Search | By name, set, code and number; results under 1 second |
| L8 | Accounts | Google, Apple or email; password reset; one account per verified email |
| L9 | Collections | Create, rename, delete; a default "Main" cannot be deleted |
| L10 | Holdings | Add, edit, remove: printing, quantity, condition, purchase date, cost, manual price |
| L11 | Dashboard | Total value, profit/loss, value chart |
| L12 | Currency | USD or VND everywhere, saved to the account |
| L13 | Compliance | Terms, privacy, takedown contact, account deletion |

The sign-in screens follow the owner's mock UI (to be provided).

**Rules**
- Guests who try to add are asked to sign in, then return to the same card.
- Only the owner of a collection can read or change it.
- VND is shown rounded to the nearest 1,000.
- Cost and manual price are stored in USD and VND with the entered currency, converted at the purchase date's rate (manual price: the day it is set), or the nearest earlier rate, else the nearest later one. Later rate changes do not alter them.
- Holdings merge only when printing, condition, purchase date and cost all match.
- A missing price shows as a dash and is left out of profit/loss, with a note.

## 3. After launch

In this order: watchlist, quick add from search, trending, sealed products, price alerts, Japanese catalog, email reports, public showcase, AI assistant connector, other games.

**Not planned:** graded prices and population, eBay sales data, figures, scanner, native apps.

## 4. Data

- Model stays game-agnostic: game, set, product, variant. Prices and holdings attach to the variant.
- Catalog from TCGdex, prices from TCGCSV once a day, FX rates daily. Every price keeps its source.
- Everything is stored in our database; pages never call outside sources.
- Card and set images are copied once to our own storage.
- Price history is filled from TCGCSV's daily archive (available from 2024-02-08), downloaded slowly and once.
- Images and card text belong to their owners. Check source terms before launch; remove content on a valid request.

## 5. Quality targets

| Area | Target |
|---|---|
| Page response | Under 1 second for catalog pages, from Vietnam |
| Screens | 360px phone to desktop |
| Security | HTTPS, hashed passwords, ownership checks with tests, secrets only on the server |
| Backups | Nightly, with one restore tested before launch |
| Errors | Reported to Sentry without personal data |
| Price age | Marked stale after 48 hours |

## 6. Success at launch

- A new user can sign up, add a card and see its value in under 2 minutes.
- Prices update daily without manual work.
- No collector can see another's data.

## 7. Risks

- Five days is very short; polish and mobile may be rough.
- Apple sign-in is not part of the first launch; it is added later, after the owner decides on the Apple membership.
- MatBao's shared Cloud Host does not suit Rails, so only the Cloud Server (VPS) is used. We run the server ourselves: OS updates, firewall, TLS, deploys. Nothing is backed up unless we set it up: nightly `pg_dump` is stored off the server (for example in R2).
- Before buying, confirm with MatBao: data center location (Vietnam is best for page speed from Vietnam, slower for US users), Ubuntu 22.04 or 24.04 available, no limits on outbound traffic to TCGCSV, TCGdex and the FX source.
- Verification emails need a separate sending service; do not rely on the VPS's own mail.
- A late server or email setup moves the date.
- Price and image sources may limit or refuse public use.

## 8. Open questions

1. **Hosting and budget:** the owner chose MatBao Cloud Server for N6. The plan (CS3 or CS4) and monthly amount need a yes. The Apple membership cost is decided when Apple sign-in is built. N6 and N7 stay Proposed until the plan is bought. Open: the data center location and the checks in section 7.
2. **N8, N9, N10:** accepted by the owner, now Confirmed.
3. **Current user data:** none needs to be kept, so nothing is moved (N10).
4. **Mock sign-in UI:** the owner will provide it before starting the ticket for that UI. Until then a plain layout is used.
