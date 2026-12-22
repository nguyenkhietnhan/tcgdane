# PRD v3: TCG Dane

**Date:** 2026-12-21
**Superseded for sequencing (2026-12-23):** `planning/tcgdane-prd-v4.md` keeps this document's product scope and money rules but builds locally first and deploys to the host last. Where the two differ, v4 wins once the owner approves it.
**Status:** Draft for the owner's review. Until approved, `planning/tcgdane-prd.md` stays the source of truth for the current app.
**Replaces:** PRD v2 (Rails rebuild, dropped on 2026-12-21). Its product decisions are kept; its stack, hosting and dates are replaced.
**Reference products:** hobbyai.com and app.getcollectr.com (seen 2026-12-19 and 2026-12-20; see `planning/hobbyai-gap-analysis.md` and `planning/design/hobbyai-reference.md`)
**Delivery plan:** `planning/vibehost-migration-plan.md`

Claims about the reference products are tagged **[Observed]** or **[Inferred]**.

## Decisions

**Confirmed** by the owner; **Proposed** still needs a yes. Numbers N1-N10 are kept from v2 so that other documents still point to the right row.

| # | Topic | Decision | State |
|---|---|---|---|
| N1 | Reference | Business and design follow hobbyai.com and Collectr, built with our own code, name and assets | Confirmed |
| N2 | Build | Keep the current Next.js app and change its foundations (v2 said: start again) | Confirmed |
| N3 | Stack | Next.js with Tailwind, PostgreSQL, Cloudflare in front for DNS, TLS and caching, R2 for images, GitHub Actions for daily jobs, Sentry, web analytics. Replaces Rails | Confirmed |
| N4 | Launch date | No fixed date. Set after the migration tests pass (v2 said 2026-12-24) | Confirmed |
| N5 | Sign-in | Google, Apple, or email. Replaces D16. Launch with Google and email; Apple is added later | Confirmed |
| N6 | Hosting | MatBao Vibe Host, Basic plan (5 apps or databases at once, 2 cores, 4 GB, 10 GB shared storage). Promo 119,200 VND a month excluding VAT until 2026-12-31 for 3 months or more; renewal price not stated on the page. 7-day free trial first. Replaces the MatBao Cloud Server of v2 | Proposed |
| N7 | Budget | A monthly hosting fee as in N6, plus a sending service for emails if the host has none. Apple's yearly membership is decided when Apple sign-in is built. Replaces D12 | Proposed |
| N8 | Launch games | Pokémon English only (keeps D2) | Confirmed |
| N9 | Email sign-up | Email and password, with verification | Confirmed |
| N10 | Existing user data | Not moved. Supabase passwords cannot be carried over | Confirmed |
| N11 | Database and sign-in | Both move from Supabase onto the host (option B in the migration plan). If the host does not allow database roles and row-level security, or outside access for the daily jobs, fall back to option A: keep Supabase and move only the web app | Proposed |

**Kept from v1:** markets US and Vietnam in USD and VND (D1), web only (D3), English UI (D13), manual price override for Vietnam (D15), TCGCSV prices and TCGdex catalog (D18), money rules (D19).

## 1. Product

**Purpose:** collectors see what their Pokémon cards are worth now, what they paid, and how the value changes.

**Value:**
- Browse the whole catalog with prices, without an account.
- Track collections with cost and profit/loss, in USD or VND.
- Record local Vietnamese prices by hand.

**Business model:** free for collectors, no paid plan at launch. hobbyai says its collector features are free forever [Observed]; Collectr has a paid PRO plan [Observed]. Affiliate buy links are a possible later income [Inferred]. The user profile keeps a `plan` field.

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
| L8 | Accounts | Google or email and password with verification; password reset; one account per verified email. Apple later |
| L9 | Collections | Create, rename, delete; a default "Main" cannot be deleted |
| L10 | Holdings | Add, edit, remove: printing, quantity, condition, purchase date, cost, manual price |
| L11 | Dashboard | Total value, profit/loss, value chart |
| L12 | Currency | USD or VND everywhere, saved to the account |
| L13 | Compliance | Terms, privacy, takedown contact, account deletion |
| L14 | Analytics | Page views and key actions are measured (both reference products have analytics [Observed]) |

The sign-in screens follow the owner's mock UI (to be provided).

**Rules**
- Guests who try to add are asked to sign in, then return to the same card.
- Only the owner of a collection can read or change it.
- VND is shown rounded to the nearest 1,000.
- Cost and manual price are stored in USD and VND with the entered currency, converted at the purchase date's rate (manual price: the day it is set), or the nearest earlier rate, else the nearest later one. Later rate changes do not alter them.
- Holdings merge only when printing, condition, purchase date and cost all match.
- A missing price shows as a dash and is left out of profit/loss, with a note.

## 3. After launch

In this order: watchlist, quick add from search, trending, sealed products, price alerts, Japanese catalog, email reports, public showcase, AI assistant connector, other games. Caching with Redis (the host offers it) when pages need it.

**Not planned:** graded prices and population, eBay sales data, figures, scanner, native apps. Both reference products show graded and sealed data [Observed]; they are left out on purpose.

## 4. Data

- Model stays game-agnostic: game, set, product, variant. Prices and holdings attach to the variant.
- Catalog from TCGdex, prices from TCGCSV once a day, FX rates daily. Every price keeps its source.
- Everything is stored in our database; pages never call outside sources.
- Card and set images are copied once to our own storage (R2). The host's disk is small and files the app writes at run time are not backed up.
- Price history is filled from TCGCSV's daily archive (available from 2024-02-08), downloaded slowly and once.
- Images and card text belong to their owners. Check source terms before launch; remove content on a valid request.

## 5. Quality targets

| Area | Target |
|---|---|
| Page response | Under 1 second for catalog pages, from Vietnam |
| Screens | 360px phone to desktop |
| Security | HTTPS, hashed passwords, ownership checks with tests, secrets only in the host's secret settings |
| Backups | Scheduled by the host and downloaded; a copy kept off the host; one restore tested before the domain is switched |
| Errors | Reported to Sentry without personal data |
| Price age | Marked stale after 48 hours |
| Tests | At least sign-in, data ownership and money calculations |

## 6. Success at launch

- A new user can sign up, add a card and see its value in under 2 minutes.
- Prices update daily without manual work.
- No collector can see another's data.
- The app runs on the host with the database backup restored once, and the old app stays ready as the fallback until then.

## 7. Risks

- **The host may not allow what the schema needs.** Database roles, row-level security, extensions and outside access for the daily jobs are not stated on the host's page. Open questions Q1 to Q6 are in the migration plan; the 7-day trial answers them.
- **Option B replaces the database and sign-in layer.** 58 files and 17 migrations touch Supabase today. The tests that mock Supabase must be rewritten.
- **No fixed date.** The old 2026-12-24 date no longer applies.
- The promo price ends on 2026-12-31 and the renewal price is not stated.
- The host page does not state SSH, cron, workers, Docker, a CDN, Ruby support or bandwidth. Cloudflare is put in front for caching and TLS.
- Verification and reset emails need a separate sending service until the host is known to offer one.
- Apple sign-in is not part of the first launch; it is added later, after the owner decides on the Apple membership.
- Price and image sources may limit or refuse public use.

## 8. Open questions

1. **Host answers:** Q1 to Q6 of `planning/vibehost-migration-plan.md`. N6, N7 and N11 stay Proposed until the trial answers them and the owner confirms.
2. **Existing user data:** none is kept (N10). The owner has accepted this.
3. **Mock sign-in UI:** the owner will provide it before the sign-in work starts. Until then a plain layout is used.
