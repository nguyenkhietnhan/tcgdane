# PRD v4: TCG Dane (local-first)

**Date:** 2026-12-23
**Status:** Draft for the owner's review. Until approved, `planning/tcgdane-prd.md` stays the source of truth for the current app and `planning/tcgdane-prd-v3.md` stays the last approved-in-principle draft.
**Based on:** `planning/tcgdane-prd-v3.md`. Product scope, money rules and data rules are kept. What changes is the **order of work** and the **foundations**: build and prove everything on the owner's computer first, then put it on Vibe Host.
**Delivery plan:** `planning/tcgdane-local-first-plan.md`
**Reference products:** hobbyai.com and app.getcollectr.com (seen 2026-12-19 and 2026-12-20; see `planning/hobbyai-gap-analysis.md`, `planning/design/hobbyai-reference.md` and PRD v1 appendix A)

Claims about the reference products are tagged **[Observed]** or **[Inferred]**.

## What changed from v3

| Topic | v3 | v4 |
|---|---|---|
| Order | Prove the host first (H-01), then build | Build and test locally first; the host is the last step and blocks nothing before it |
| Database | PostgreSQL on Vibe Host | Plain PostgreSQL 16 in Docker on the owner's computer; the same migrations later run on any Postgres host |
| Sign-in | Better Auth, emails through a host sender | Better Auth, emails caught by a local mail inbox during development; the real sender is chosen at deploy |
| Images | R2 | A storage adapter: a local folder now, R2 at deploy |
| UI | Out of scope of the sprint plan (waiting for the sign-in mock UI) | In scope: a Tailwind redesign that follows hobbyai and Collectr layouts, after the data layer is stable |
| Fallback | Option A (keep Supabase) if the host refuses | Wider: any managed Postgres works, because nothing local depends on Supabase or on the host |
| Dates | No fixed date | Still no fixed date; "ready to deploy" is defined by acceptance checks (plan, phase 7) |

## Decisions

**Confirmed** by the owner; **Proposed** still needs a yes. Numbers M1-M12 are new in v4. N1-N11 of v3 still apply except where a row below replaces them.

| # | Topic | Decision | State |
|---|---|---|---|
| M1 | Order of work | Everything is built and checked locally first. Vibe Host is bought and used only after the local build passes its acceptance checks | Confirmed |
| M2 | Scope | Refactor, edit and update the project to follow hobbyai and Collectr, using our own code, name and assets (keeps N1) | Confirmed |
| M3 | Local database | PostgreSQL 16 in Docker, started by one command. No Supabase CLI, no Supabase-only features in new code | Proposed |
| M4 | Portability | Only standard Postgres features are used (roles, row-level security, `pg_trgm`, `pgcrypto`). If the host cannot give them, a managed Postgres is the fallback, not a redesign | Proposed |
| M5 | Sign-in | Better Auth with Google and email and password with verification (N5, N9). Local emails go to a development inbox. Google sign-in needs the owner's own Google client, entered in `.env.local` by the owner | Proposed |
| M6 | Images | One storage adapter with two backends: local folder (development) and R2 (deploy). Pages never call outside image hosts | Proposed |
| M7 | UI | Tailwind with design tokens taken from hobbyai's measured values; Inter font; light theme first, dark switch later | Proposed |
| M8 | Reference scope | From hobbyai and Collectr we take layout, filters, tiles, price box and chart; we leave out graded data, sales, population, scanner, shop, showcase, social and PRO gating (see section 3) | Proposed |
| M9 | Host gate | The trial host (Q1-Q6 of the migration plan) is started in the last local phase, so the 7-day trial and the promo price are not spent while coding | Proposed |
| M10 | Process | Tickets keep `tickets/<KEY>` branches and pull requests into `dev`. Interface-only tickets use the short process (a reference image instead of a spec) | Proposed |
| M11 | Old app | The Vercel and Supabase app stays deployed and untouched as the fallback until the cutover check passes (keeps v3 section 6) | Confirmed |
| M12 | Existing user data | Not moved (keeps N10) | Confirmed |

**Kept from v1 and v3:** markets US and Vietnam in USD and VND (D1), web only (D3), English UI (D13), manual price override for Vietnam (D15), TCGdex catalog and TCGCSV prices (D18), money rules (D19), Pokémon English only (N8), launch without a paid plan.

## 1. Product

**Purpose:** collectors see what their Pokémon cards are worth now, what they paid, and how the value changes.

**Value:**
- Browse the whole catalog with prices, without an account.
- Track collections with cost and profit/loss, in USD or VND.
- Record local Vietnamese prices by hand (our edge over both reference products [Inferred]).

**Business model:** free at launch; the profile keeps a `plan` field. hobbyai: collector features free [Observed]. Collectr: paid PRO plan, with Price Range filter and long history behind it [Observed].

| User | Needs |
|---|---|
| Guest | Search, browse sets and cards, see prices |
| Collector (signed in, verified) | All of the above, plus collections and holdings |
| Owner | Run imports and price jobs, handle takedown requests |

## 2. Launch scope

Same list as v3 (L1-L14), with what exists today and what the plan must still build. "Exists" means in the current app on `dev` (see `apps/web/CLAUDE.md`).

| ID | Feature | Today | Work in this plan |
|---|---|---|---|
| L1 | App shell | Top bar, mobile menu, account menu | Sidebar, breadcrumb, search in the header, currency menu (phase 6) |
| L2 | Home | "Coming soon" | Greeting, large search, popular chips, collector totals, recommended grid |
| L3 | Explore | Empty page | Card grid with filters (name or number, set, rarity, has price, owned or not), sort, pages, grid or list |
| L4 | Card tile | Plain list rows on set pages | One tile everywhere: image, name, number, set, rarity, price, change, add button |
| L5 | Sets | Plain text list | Logos, grouped by era, set page with header |
| L6 | Card page | Lists of variants and prices | Printing tiles, price box, add button, chart 1W / 1M / 3M / All |
| L7 | Search | Works, slow at times (2.2-4.3 s seen on production) | Under 1 second, with image, rarity and set in each result |
| L8 | Accounts | Supabase email sign-in | Better Auth: Google and email, verification, reset |
| L9-L10 | Collections, holdings | Built on Supabase | Same behaviour on the new data layer |
| L11 | Dashboard | On `/portfolio` | Home summary plus a dashboard page with the value chart |
| L12 | Currency | USD and VND | Same, in the new header menu |
| L13 | Compliance | Exists | Re-checked; account deletion works with the new sign-in |
| L14 | Analytics | None | Page views and key actions, no personal data |
| L15 | Price history | Own daily snapshots only | One-time backfill from the TCGCSV archive (from 2024-02-08), run slowly and once |

**Rules (unchanged from v3):**
- A guest who tries to add is asked to sign in, then returns to the same card.
- Only the owner of a collection can read or change it.
- VND is shown rounded to the nearest 1,000.
- Cost and manual price are stored in USD and VND with the entered currency, converted at the purchase date's rate (manual price: the day it is set), else the nearest earlier rate, else the nearest later one; later rate changes do not alter them.
- Holdings merge only when printing, condition, purchase date and cost all match.
- A missing price shows as a dash and is left out of profit/loss, with a note.
- Prices older than 48 hours are marked stale.

## 3. What we take from hobbyai and Collectr

| Area | hobbyai [Observed] | Collectr [Observed] | TCG Dane |
|---|---|---|---|
| Layout | Left sidebar 244px, content panel with breadcrumb and search | Top bar: Explore, Sets, Portfolio, currency, account | hobbyai's sidebar on desktop; a top bar and bottom menu on a phone |
| Card tile | Image, name, number, set · language · rarity, price, % change, `+` | Row with image, set link, rarity, number, finish, price, change, "Qty" owned | The hobbyai tile in the grid; the Collectr row (with owned quantity) in the list view |
| Add flow | `+` on the tile | "Adding to: Main" selector on Explore, then `+` adds directly | `+` on the tile, adding to the default collection "Main" when there is one, otherwise a small dialog |
| Filters | Name or number, set, rarity, has market price | Watchlist, cards or sealed, owned or not owned, has price override, price range (PRO) | Name or number, set, rarity, has price, owned or not owned, has manual price. Price range stays free. Watchlist after launch |
| Card page | Printing tiles, price box, chart 1W/1M/3M/All, tabs | Price, chart, add to portfolio | Printing tiles, price box, chart, add; no sales or population tabs |
| Collections | Table: items, value, profit/loss | Portfolio value and profit/loss, chart | Table plus dashboard chart; USD or VND |
| Sets | Logos grouped by era, code, count, date | Sets page | Logos grouped by era, with code, card count and date |
| Home | Greeting, large search, popular chips, summary, recommended grid | Not seen | hobbyai's home |
| Graded, sales, population, grading report | Yes | Grading and scanner | Left out on purpose |
| Scanner, shop, showcase, social, trade | AI assistant | Yes (scan, shop, showcase, social) | Left out; showcase and AI connector are on the after-launch list |
| Currencies | USD, EUR, GBP, JPY, VND | USD, CAD | USD and VND, with cost basis at the purchase date's rate |

**Design tokens** (from `planning/design/hobbyai-reference.md`, used as a guide, not copied): Inter 14px; text `#18191B`; page `#F4F4F1`; panel white; border `#DDDBD5`; primary `#2B5BD7`; radius 6, 10 and 12px; gain green with ▲, loss red with ▼. Our logo, name, wording and images are our own.

**Bugs on the old app to avoid repeating** (B1-B6 in the gap analysis): overlapping sign-in button, search panel overflow, "None" shown as a rarity, result rows with no image, slow search, pages touching the screen edge.

## 4. After launch

In this order: watchlist, quick add from search, trending, sealed products, price alerts, Japanese catalog, email reports, public showcase, AI assistant connector, other games, Apple sign-in, Redis caching.

**Not planned:** graded prices and population, eBay sales data, figures, scanner, native apps, billing.

## 5. Data

Unchanged from v3 section 4, with one addition: the local database is rebuilt from empty by the migrations at any time (`docker compose down -v`, then up), so a broken local state costs minutes. Catalog and price jobs can be run against the local database with the same commands as in production.

- Game-agnostic model: game, set, product, variant. Prices and holdings attach to the variant.
- Every price keeps its `source`. Pages read only our own database and storage.
- Images and card text belong to their owners; check source terms before launch.

## 6. Quality targets

| Area | Target |
|---|---|
| Page response | Under 1 second for catalog pages (measured locally first, then from Vietnam after deploy) |
| Screens | 360px phone to desktop |
| Security | Hashed passwords, ownership checks with tests, row-level security tested on plain Postgres, secrets only in `.env.local` locally and the host's secret settings later; never in chat or in the repository |
| Errors | Reported to Sentry without personal data |
| Tests | At least sign-in, data ownership and money calculations; pgTAP on a plain Postgres container; Playwright for the main flows |
| Backups | Before deploy: one restore of a local dump into a clean database. At deploy: the host's backup restored once before the domain moves |

## 7. Success

**Ready to deploy** (the local acceptance checks, plan phase 7):
- A new user can sign up with email (verified through the local inbox), add a card and see its value in under 2 minutes.
- No collector can see another's data (pgTAP and browser tests).
- The daily jobs run end to end against the local database, including one backfill.
- Every L-feature above works at 360px and at 1440px.
- Lint, type check, Vitest, pgTAP and the Playwright suite are green on a clean checkout.

**Launched:** the app runs on the host with the database backup restored once, Cloudflare in front, and the old app ready as the fallback until then.

## 8. Risks

- **Two big changes at once (data layer and UI).** Mitigation: the plan finishes the data layer and its tests before the redesign starts.
- **Option B replaces the database and sign-in layer:** 237 call sites in 58 files, about 25 test files that mock Supabase (v3). Mitigation: move one feature area at a time; re-estimate after the first 15 files.
- **The host may still refuse roles, row-level security, extensions or outside access.** Local work is not wasted: the schema is plain Postgres, so a managed Postgres replaces the host database. Only the web hosting and the daily job placement would change.
- **Local does not prove the host.** Differences (Node version, memory, no Docker, no cron) show up only at deploy. Mitigation: the trial host is used for a full dry run before any purchase beyond the trial (M9).
- **Google sign-in needs credentials the owner holds.** Until entered, email sign-in is the tested path.
- **The promo price ends on 2026-12-31; the renewal price is unknown (Q5).** Because of M1 the owner may miss the promo; that is an accepted trade for not blocking the build.
- **Price and image sources may limit or refuse public use.** Backfill only once and slowly.
- **Design copying.** Layout is learned; code, names, wording and assets are our own (N1).

## 9. Open questions

1. **Sign-in mock UI:** the owner will provide it. Until then phase 6 uses a plain sign-in layout, and the sign-in screens are the last thing styled.
2. **Google client:** the owner creates a Google OAuth client for `localhost` (and later for the real domain) and enters it in `.env.local`.
3. **Email sender at deploy:** chosen after Q6 is answered.
4. **Host answers Q1-Q6:** asked in phase 8, not before.
5. **Approval of M3-M10:** until the owner says yes, they stay Proposed and the plan is a draft.
