# TCG Dane: Sprint Plan (MVP)

Source: `planning/tcgdane-prd.md` v0.4. Plan date: 2026-12-07.

## 0. Planning assumptions
- **Team:** 1 person (PO, dev, tester, DevOps). No separate QA or designer.
- **Cadence:** Sprint 0 = 1 week. Sprints 1-4 = 2 weeks each. Total 9 weeks.
- **Dates:** S0 Dec 7-11 | S1 Dec 14-25 | S2 Dec 28-Jan 8 | S3 Jan 11-22 | S4 Jan 25-Feb 5. MVP beta ends before Tết (Feb 6, 2027). Holiday weeks (Dec 25, Jan 1) are the main schedule risk.
- **Velocity:** about 27 points per 2-week sprint (about 12 in Sprint 0). The 25% buffer from PRD 12.1 is already inside this number. There is no historical data, so re-calibrate after Sprint 1.
- **Point scale:** Fibonacci (1, 2, 3, 5, 8). 1 point is about 3 focused hours including self-review and tests. 27 points is about 80 hours.
- **Board:** Backlog, To Do, In Progress, Code Review, In Testing, Done.
  - *Code Review* = self-review of the diff plus CI (lint, type check) green.
  - *In Testing* = automated tests pass plus a manual smoke test on the preview deploy.
- **Definition of Done:** acceptance criteria met, CI green, deployed to preview, no new Sentry errors, analytics event added where the PRD lists one. Details and how each item is checked: `planning/definition-of-done.md`.
- **Stack (PRD suggestion):** Next.js on Vercel, Supabase (Postgres and email auth), a scheduled job for ingestion, Sentry.
- **Price source:** TCGCSV (daily TCGplayer prices) behind a pluggable adapter, with the catalog from TCGdex and its prices as fallback. Decided by spike F-03 (D18), see `planning/decisions/D18-price-source.md`.

## 1. Epics
| Epic | Name | PRD ref |
|---|---|---|
| EP0 | Foundation and DevOps | 12.1 week 1 |
| EP1 | Auth | E1 |
| EP2 | Catalog and Search | E2 |
| EP3 | Portfolio Management | E3 |
| EP5 | Pricing and Market Data | E5, 16 |
| EP6 | Dashboard and Analytics | E6 |
| EP10 | Settings and Compliance | E10, 7 |
| EPQ | Quality and Launch | 12.1 weeks 7-8 |

## 2. User stories and acceptance criteria

### EP0 Foundation
- **F-01 Repo, CI/CD, hosting (3).** As the owner, I want automated deploys so every change reaches a preview.
  - Push to main deploys to production on free tiers. Pull requests get preview URLs.
  - CI runs lint, type check and tests. Secrets live in environment variables.
- **F-02 Database schema v1 (3).** As the owner, I want a game-agnostic schema so more games can be added later.
  - Tables: game, set, product, variant, price_point (with `source`), portfolio, holding, watch, user profile (with `plan` field).
  - Migrations are versioned. Row-level security isolates each user's data.
- **F-03 Spike: price source terms and coverage (2).** As the owner, I want to know what the free source allows.
  - Written decision on D18 with: caching and display terms, rate limits, sealed and graded coverage, free-tier limits.
  - Fallback source named if terms are unsuitable.
- **F-04 App shell (3).** As a user, I want consistent navigation.
  - Top bar: Explore, Sets, Portfolio, search, currency selector, account menu. Responsive. English only.
  - Sentry captures client and server errors. Loading, empty and error states exist as shared components.
- **F-05 Board and backlog setup (1).** Board has the 6 columns. All stories exist with acceptance criteria and points. DoD is written down.

### EP1 Auth
- **A-01 Email sign-up with verification (5).** As a visitor, I want to create an account so my collection is saved.
  - Sign-up with email and password. A verification email is sent and unverified users cannot save data.
  - A default portfolio "Main" is created automatically. Errors are shown for a duplicate email and weak password.
- **A-02 Sign-in, sign-out, password reset (3).** As a user, I want to return to my data.
  - Valid credentials land on the dashboard. A wrong password shows a clear error.
  - Reset link by email works and expires. The session persists across reloads.
- **A-03 Guest browsing with sign-in prompt (2).** As a visitor, I want to browse before signing up.
  - Catalog, search and prices are visible signed out. Add, watch and portfolio actions open a sign-in prompt and return to the item afterward.

### EP2 Catalog and Search
- **C-01 Pokémon catalog import (5).** As the owner, I want the full Pokémon catalog in my database.
  - Sets, cards and images import via script. The import is idempotent and can be re-run for new sets.
  - Each card has set, number, rarity and variants (Normal, Holofoil, Reverse Holofoil and others) as separate variant records.
- **C-02 Text search (5).** As a user, I want to find cards by text.
  - Results appear as the user types, with image, name, set, number and rarity. Search is under 500 ms at p95 on the free tier, measured on a test set.
  - Empty query shows recent searches. No results shows a suggestion. Recent searches are stored.
- **C-03 Sets browsing (3).** As a user, I want to browse by set.
  - Sets page lists sets by release date. A set page lists its cards. Pagination or infinite scroll works.
- **C-04 Item detail, basic (3).** As a user, I want a card page.
  - Shows image, set, number, rarity and all variants. Links back to the set. A price section placeholder exists.

### EP5 Pricing
- **P-01 Price adapter and daily ingestion (8).** As a user, I want current prices without manual updates.
  - An adapter interface with one implementation for the chosen source. Every price point stores `source`, USD price and date.
  - A scheduled job runs daily, is idempotent, logs failures and keeps the last known price if a run fails.
- **P-02 Price history snapshots and stale badge (3).** As a user, I want to trust price freshness.
  - A daily snapshot per variant is stored from day one. The UI shows "last updated" date.
  - A "stale" badge shows if the price is older than 48 hours. Items without a price show "insufficient data".
- **P-03 USD to VND conversion and currency selector (5).** As a Vietnam user, I want prices in VND.
  - A daily FX rate is stored. The selector switches USD and VND and the choice is saved on the profile.
  - Past daily rates are available, so a user-entered amount can be converted at its purchase date.
  - VND is rounded to the nearest 1,000. A note states prices are US market values converted.
- **P-04 Item price section and chart (5).** As a user, I want price and history on the card page.
  - Shows market price per variant and a chart with ranges 1D, 7D, 1M, 3M, 6M. A range with too little history shows "not enough history".
- **P-05 Price and change in search rows (3).** As a user, I want to see price and movement in results.
  - Each row shows current price and change in amount and percent (green up, red down). Rows without data show a dash.
- **P-06 Graded and sealed prices (5, Should, unscheduled).** As a user, I want graded and sealed prices where the source provides them.
  - Sealed products appear in the catalog if the source covers them. A graded price table by company and grade is shown where data exists.

### EP3 Portfolio
- **H-01 Portfolio CRUD (3).** As a user, I want several portfolios.
  - Create, rename and delete. Deleting a non-empty portfolio asks for confirmation. "Main" cannot be deleted. No limit on portfolios.
- **H-02 Add holding (5).** As a user, I want to record what I own.
  - Choose portfolio, variant, condition, quantity and optional cost per unit. Quantity merges only when variant, condition, purchase date and cost (amount and currency) all match; otherwise a separate holding is created.
  - Purchase date can be chosen and defaults to today. The cost is converted at that date's FX rate (if that date has none, the nearest earlier date's, or failing that the nearest later one) and saved in both USD and VND.
  - Portfolio total updates immediately.
- **H-03 Edit and remove holding (2).** Quantity, condition and cost can be edited. Removal asks no more than one confirmation. Totals update.
- **H-04 Add from search with "Adding to" selector (3).** A portfolio selector sits on the Explore page. The + button on a row adds to it. The row shows "Qty: n" owned.
- **H-05 Portfolio view: value and gain/loss (5).** As an investor, I want to see worth and profit.
  - Line value = unit price x quantity. Portfolio value = sum. Gain/loss = value minus cost basis, in amount and percent, shown only where cost exists.
- **H-06 Missing-price flag (2).** Items without a price count as zero and carry a visible flag. A banner states how many items are unpriced.
- **H-07 Manual price override (5).** As a user (and a Vietnam user for local prices), I want to set my own price per holding.
  - An override replaces the market price for that holding only. It is marked in the UI and can be cleared. The override feeds the portfolio total.
- **H-08 Filters (3).** Filter by cards or sealed, owned or not owned (relative to the selected portfolio), and has price override. Filters combine with AND and the count updates.
- **H-09 Watchlist (3).** A watch toggle on any item. A "watchlist only" filter exists. Persisted per user.
- **H-10 Bulk copy, move, delete (5).** Multi-select holdings, then copy, move or delete in one action with one summary confirmation. Totals recalculate.
- **H-11 CSV export (3).** Export a portfolio to CSV with name, set, number, variant, condition, quantity, cost, price, value. Opens correctly in Excel (UTF-8).

### EP6 Dashboard
- **D-01 Portfolio value chart and dashboard (5).** As a user, I want to see value over time.
  - Total value and gain/loss at the top. Chart ranges 1D, 7D, 1M, 3M, 6M using current holdings against price snapshots.
  - Empty dashboard prompts to search and add a first card. Not-enough-history state exists.

### EP10 Settings and Compliance
- **S-01 Account deletion (3).** A user can delete their account from settings after confirmation. All personal data and portfolios are removed.
- **S-02 Privacy policy and terms (2).** Both pages are published and linked in the footer and sign-up. They state that price data is third-party and prices are estimates.

### EPQ Quality and Launch
- **Q-01 E2E tests and performance pass (5).** Automated E2E covers sign-up, search, add holding, value, delete account. A portfolio of 1,000 items loads in under 2 seconds. Lighthouse accessibility score of 90 or higher on the main pages.
- **Q-02 Private beta (3).** 20 to 50 users invited. A feedback form is live. Top 5 issues are triaged. A go or no-go decision is written.

## 3. MVP scope and MoSCoW
| Priority | Stories |
|---|---|
| **Must** | F-01 to F-05, A-01, A-02, A-03, C-01 to C-04, P-01 to P-05, H-01 to H-03, H-05, H-07, D-01, S-01, S-02, Q-01, Q-02 |
| **Should** | H-04 (high, needed for usable add flow, scheduled), H-06, H-08, H-09, H-10, H-11, P-06 (unscheduled) |
| **Could (phase 2)** | Web camera scanner (about 13), Trade Analyzer (about 8), sold and live listings (about 8), trending and most valuable (about 5), price alerts (about 5) |
| **Won't (now)** | Social, DMs, badges, PRO billing, iOS and Android, other games, Google and Apple sign-in, Vietnamese UI |

Changes from the PRD: price override (H-07) moves from Should to **Must** because it is the only source of Vietnam local prices (D15). H-04 is treated as Must-like because the add flow is awkward without it, but it is the first story to cut. Cut order if time runs short: H-11, H-10, H-09, H-08, H-06, H-04.

## 4. Estimate summary
Total scheduled: Sprint 0 = 12, Sprint 1 = 26, Sprint 2 = 27, Sprint 3 = 27, Sprint 4 = 27. **Total 119 points.** Unscheduled Should: P-06 = 5.

Largest estimates: P-01 (8) because of the unknown source behaviour, and C-01 / C-02 (5 each) because of data volume and search quality on free-tier infrastructure.

## 5. Sprint plan
| Sprint | Version | Goal |
|---|---|---|
| **S0** (Dec 7-11) | v0.1.0 | A deployed empty app, a schema, and a decided price source. |
| **S1** (Dec 14-25) | v0.2.0 | A visitor can sign up, sign in, and search and browse the whole Pokémon catalog. |
| **S2** (Dec 28-Jan 8) | v0.3.0 | Every card shows a daily-updated price in USD or VND with a history chart, and users can create portfolios. |
| **S3** (Jan 11-22) | v0.4.0 | A user can add cards and see their portfolio value, gain/loss and dashboard chart, with manual price override. |
| **S4** (Jan 25-Feb 5) | v0.5.0 | The MVP is compliant, tested and in the hands of 20-50 beta users. |

### Releases
Each sprint has one Jira version (SCRUM project), named with semantic versioning before 1.0. Every story in the sprint carries it as its fix version; P-06 (unscheduled) has none. A version is marked released in Jira only when its **sprint goal is met** and every release criterion below holds. Stories still open at the end of the sprint move to the next version, and the plan is updated. `v1.0.0` is reserved for the public launch after a go decision in Q-02. The app's `package.json` version follows the released version.

| Version | Release date | Release criteria (all must hold) |
|---|---|---|
| v0.1.0 | Dec 11 | F-01 to F-05 Done. `main` deploys to Vercel. The database builds from empty and its tests pass. The D18 price source decision is written. |
| v0.2.0 | Dec 25 | A-01 to A-03 and C-01 to C-04 Done. The full catalog is imported. On the deployed app a user can sign up, verify, sign in, reset a password and sign out, and a guest can search, browse sets and open an item. |
| v0.3.0 | Jan 8 | P-01 to P-05 and H-01 Done. The daily price job has run on at least 2 consecutive days and stored snapshots. The currency selector switches USD and VND. Item pages show the price chart. A user can create, rename and delete portfolios. |
| v0.4.0 | Jan 22 | H-02, H-03, H-05, H-07 and D-01 Done, with unit tests on all money calculations. H-04 and H-06 (Should) may move to the next version without blocking the release. |
| v0.5.0 | Feb 5 | S-01, S-02, Q-01 and Q-02 Done. E2E tests pass, a 1,000-item portfolio loads in under 2 seconds, Lighthouse accessibility is 90 or higher, and a go or no-go decision is written. H-08 to H-11 follow the cut order if time runs short. |

## 6. Backlog table
| Sprint | Epic | Story | Points | Status | Dependencies |
|---|---|---|---|---|---|
| S0 | EP0 | F-01 Repo, CI/CD, hosting | 3 | Done | none |
| S0 | EP0 | F-02 Database schema v1 | 3 | Done | F-01 |
| S0 | EP5 | F-03 Spike: price source decision (D18) | 2 | Done | none |
| S0 | EP0 | F-04 App shell, nav, Sentry | 3 | Done | F-01 |
| S0 | EP0 | F-05 Board, DoD, backlog setup | 1 | To Do | none |
| S1 | EP1 | A-01 Email sign-up, verification, default Main | 5 | Backlog | F-02, F-04 |
| S1 | EP1 | A-02 Sign-in, sign-out, password reset | 3 | Backlog | A-01 |
| S1 | EP1 | A-03 Guest browsing with sign-in prompt | 2 | Backlog | A-02, C-02 |
| S1 | EP2 | C-01 Pokémon catalog import | 5 | Backlog | F-02, F-03 |
| S1 | EP2 | C-02 Text search | 5 | Backlog | C-01 |
| S1 | EP2 | C-03 Sets browsing | 3 | Backlog | C-01 |
| S1 | EP2 | C-04 Item detail, basic | 3 | Backlog | C-01 |
| S2 | EP5 | P-01 Price adapter and daily ingestion | 8 | Backlog | F-03, C-01 |
| S2 | EP5 | P-02 History snapshots and stale badge | 3 | Backlog | P-01 |
| S2 | EP5 | P-03 USD to VND and currency selector | 5 | Backlog | F-04 |
| S2 | EP5 | P-04 Item price section and chart | 5 | Backlog | P-02, P-03, C-04 |
| S2 | EP2 | P-05 Price and change in search rows | 3 | Backlog | P-02, C-02 |
| S2 | EP3 | H-01 Portfolio CRUD | 3 | Backlog | A-01 |
| S3 | EP3 | H-02 Add holding | 5 | Backlog | H-01, P-04 |
| S3 | EP3 | H-03 Edit and remove holding | 2 | Backlog | H-02 |
| S3 | EP3 | H-04 Add from search, "Adding to" | 3 | Backlog | H-02, P-05 |
| S3 | EP3 | H-05 Portfolio value and gain/loss | 5 | Backlog | H-02, P-03 |
| S3 | EP3 | H-06 Missing-price flag | 2 | Backlog | H-05 |
| S3 | EP3 | H-07 Manual price override | 5 | Backlog | H-02 |
| S3 | EP6 | D-01 Dashboard value chart | 5 | Backlog | H-05, P-02 |
| S4 | EP3 | H-08 Filters | 3 | Backlog | H-05, H-07 |
| S4 | EP3 | H-09 Watchlist | 3 | Backlog | C-04, A-02 |
| S4 | EP3 | H-10 Bulk copy, move, delete | 5 | Backlog | H-05 |
| S4 | EP3 | H-11 CSV export | 3 | Backlog | H-05 |
| S4 | EP10 | S-01 Account deletion | 3 | Backlog | A-01 |
| S4 | EP10 | S-02 Privacy policy and terms | 2 | Backlog | none |
| S4 | EPQ | Q-01 E2E tests and performance pass | 5 | Backlog | H-10, D-01 |
| S4 | EPQ | Q-02 Private beta | 3 | Backlog | Q-01, S-01, S-02 |
| Unscheduled | EP5 | P-06 Graded and sealed prices | 5 | Backlog | P-01, F-03 |

## 7. Five biggest risks
1. **Price data licensing and quality (high).** The free source may not allow public display, may lack sealed or graded data, or may have thin history. P-01 (8 points) and P-04 depend on it. *Mitigation:* spike F-03 in Sprint 0 and keep the adapter pluggable. If it fails, P-01 slips and Sprint 2 loses its goal.
2. **Solo capacity and holidays (high).** There is no backup person, no independent tester, and Christmas and New Year fall in Sprints 1-2. One sick week removes about 40% of a sprint. *Mitigation:* use the defined cut order, protect Must stories first, and re-plan after Sprint 1.
3. **Velocity is a guess (medium-high).** 27 points per sprint has no historical basis, and the 119-point plan may be 20-30% off. *Mitigation:* measure actual velocity at the end of Sprint 1 and move Should stories to a Sprint 5 if needed.
4. **Free-tier limits (medium).** Supabase can pause idle projects and cap database size. Search speed and daily ingestion of the full catalog may hit row, storage or job limits. *Mitigation:* test with the full catalog in Sprint 1, monitor usage, and have a paid-tier upgrade path ready.
5. **Self-review and no real QA (medium).** One person writing and testing their own code misses bugs, and bad price math (gain/loss, VND rounding, merge logic) destroys trust. *Mitigation:* unit tests for all money calculations, E2E tests in Q-01, and the beta in Q-02 as the independent check.

Honorable mention: Vietnam local prices rely on manual override only (D15). Beta users in Vietnam may find this too much work.
