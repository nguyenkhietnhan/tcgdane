# TCG Dane vs hobbyai.com: what is missing, what differs, what to do first

> **Status (2026-12-20):** Sections 1-5 are a survey of hobbyai and of the **old Next.js app**, and stay valid as reference. Sections 6-7 (Waves 0-3) are **superseded** by the Rails rebuild: see `planning/tcgdane-prd-v2.md` (requirements) and `planning/rails-rebuild-plan.md` (delivery). Priorities below were set for the old app; where they differ from PRD v2, PRD v2 wins (for example, sets with logos and the printing picker are launch scope, sealed products come after launch). PRD v2 N5 also replaces the email-only rule (D16).

Survey date: 2026-12-19. Sources:

- hobbyai.com, signed in, with no collection, desktop at 1440px.
- TCG Dane production (`app.tcgdane.com`, version 0.4.0), **signed out**.
- Code on the `dev` branch (for the pages that need sign-in).

**Not checked:** mobile, dark mode, the Japanese UI, Pokédex, Accessories, hobbyai's mobile app. No collection or alert was created on hobbyai, so the flows that appear once there is data are unverified.

---

## 1. Conclusion: is the project "wrong"?

The core is not wrong: the catalog, daily prices, FX rates, portfolios and gain/loss exist and work (the `Prices` job succeeded on Dec 19). Three things make it feel like there is nothing to show:

1. **Production is behind `dev`.** `main` lacks the last 4 tickets (PRs #82-#85) and adding a holding: add a card to a portfolio, edit/remove, value and gain/loss, manual price, dashboard chart. A visitor does not see the main features.
2. **Nobody has worked on the interface.** The backlog has no story for a design system, the home page or Explore. The home page only says "Coming soon", `/explore` says "not available yet", the font is Arial, and only background and text colours are defined.
3. **The work went backend first.** Each ticket met its acceptance criteria, but no criterion asked a page to look like a product.

On schedule: in the sprint plan, the portfolio and dashboard stories belong to Sprint 3 (Jan 11-22, 2027), and most of them were merged into `dev` by Dec 19. You are **ahead of plan**, not behind.

A smaller point: the per-ticket process (analysis, review, spec, plan, tasks, implement, test cases, Playwright, review) is heavy for one person. Tickets that only change the interface should use a shorter one.

---

## 2. Differences in direction

| | hobbyai | TCG Dane |
|---|---|---|
| Scope | Many kinds of collectibles (TCGs, collectible cards, figures) | Pokémon only (D2) |
| Catalog languages | EN, JA, ZH, ZH-TW, KO, TH, ID | EN |
| Focus | Catalog discovery and market prices | Portfolio and cost basis |
| Currencies | USD, EUR, GBP, JPY, VND | USD, VND |
| Layout | Sidebar plus content panel, dense card grids | Top bar plus nearly unstyled pages |
| Price sources | TCGplayer, eBay (with real sales), Fanatics, Goldin | TCGplayer through TCGCSV (D18) |

**Advantages to keep:** VND, cost basis at the purchase date's rate, manual price override for the Vietnamese market. Do not try to match hobbyai's breadth.

---

## 3. Design

Values measured on the hobbyai home page:

| Token | hobbyai | TCG Dane today |
|---|---|---|
| Font | Inter, 14px | Arial, browser default size |
| Text | `#18191B` | `#171717` |
| Outer background / sidebar | `#F4F4F1` | `#FFFFFF` (no sidebar) |
| Primary button | `#2B5BD7`, white text, weight 590, radius 6px | Outline, no primary colour |
| h1 | 24px, weight 590 | No rule |
| Theme | Light by default, with a dark switch | Follows the operating system, no switch |

Patterns worth learning:

- Fixed left sidebar, breadcrumb and search box at the top of the content panel.
- **One card tile used everywhere:** image, name, number, set · language · rarity, price, green/red % change, `+` button.
- Filter and sort bar, grid/list toggle, result count.
- Empty states with an icon, one sentence of guidance and an action button.

Learn only the layout and organisation. Do not copy their logo, names, wording or assets.

---

## 4. Screen-by-screen comparison

Priority: **P0** now, **P1** next, **P2** later, **Skip** not in the MVP.
Size: **S / M / L** is relative size, and is an estimate.

### 4.1 Shell and home page

| hobbyai feature | TCG Dane | Priority | Size |
|---|---|---|---|
| Design system (tokens, buttons, inputs, tables, tiles) | None | P0 | M |
| Sidebar, breadcrumb | Top bar only | P0 | M |
| Home: greeting, large search box, popular suggestions | "Coming soon" | P0 | M |
| Home: collection summary (items, value, profit/loss) | Dashboard is on `/portfolio` (`dev` only) | P0 | S |
| Home: recommended card grid | None | P0 | S |
| Settings menu: theme, language, currency | Currency only | P2 | S |

### 4.2 Card list, sets, search

| hobbyai feature | TCG Dane | Priority | Size |
|---|---|---|---|
| All-cards page (about 22,900 cards) | `/explore` is empty | P0 | M |
| Filter by name/number, set, rarity, "has price"; sorting | None | P0 | M |
| Price, % change and `+` button on each tile | Set page shows only image, name, number, rarity | P0 | M |
| Sets with logos, grouped by era, set code | Plain text list, no logos | P1 | M |
| Set page header: logo, code, release date, tabs | Name and date | P1 | S |
| Grid/list toggle | None | P2 | S |
| Sealed products | Not shown yet (P-06) | P1 | M |

### 4.3 Card detail page

| hobbyai feature | TCG Dane | Priority | Size |
|---|---|---|---|
| Large price box, 24h change, update date | One line in a bulleted list | P0 | S |
| Printing picker as buttons with each price | Two repetitive text lists (Variants, Prices) | P0 | S |
| Prominent "Add to collection" button | On `dev`, not on production; sits below the card | P0 | S |
| Chart 1W/1M/3M/All with hover values | Defaults to 1M and shows "not enough history" (on the card tried) | P0 | M |
| 6 printings of Base Set Charizard (incl. Shadowless) | 2 variants; "1st Edition" has no price ($350 on hobbyai) | P1 | M |
| Prices by condition (NM, LP, MP, HP, Damaged) | None | P2 | L |
| Details: illustrator, year, character | Number and rarity only | P2 | S |
| Buy/compare links (TCGplayer, eBay) | None | P2 | S |
| Graded prices (PSA, BGS, CGC...), sales, population | None | Skip | L |

**About the chart:** D18 notes that TCGCSV publishes daily price archives back to 2024-02-08 (`planning/decisions/D18-price-source.md`). A one-time backfill would give history to the card chart, the dashboard and trending. Run it slowly and only once, because repeated downloads may get you banned.

### 4.4 Portfolio, watchlist, alerts

| hobbyai feature | TCG Dane | Priority | Size |
|---|---|---|---|
| Collection table: items, value, profit/loss | Portfolio list with holding counts | P0 | M |
| Quick add from card grid or search | Must open the card page (H-04 not built) | P1 | M |
| Watchlist and custom lists | `watch` table exists, no UI (H-09) | P1 | M |
| Price alerts per card | None | P2 | L |
| Weekly/monthly report and price-move emails | None | P2 | M |
| Public/private collections | Private only | Skip | - |

TCG Dane also has planned stories not built yet: H-06, H-08, H-10, H-11, S-01, S-02, Q-01, Q-02.

### 4.5 Other pages

| hobbyai feature | TCG Dane | Priority | Size |
|---|---|---|---|
| Trending (rising/falling over 24h, 7d, 30d) | None; can be computed from `price_point` once there is enough history | P1 | M |
| Grading report | None | Skip | L |
| Release calendar | None | Skip | M |
| AI assistant connection (MCP), adding cards from a photo | None | Skip | L |
| Many games, many languages, figures | None (D2, D13) | Skip | L |

Price alerts, condition prices and graded data need new data sources or infrastructure. Building them means recording a new decision in the PRD.

---

## 5. Bugs seen on production

These apply to the old app only. They are not carried into the rebuild, but the old app stays available as a fallback.

| # | Bug | Where |
|---|---|---|
| B1 | The "Sign in" button overlaps the text "Browsing the catalog stays open to everyone" | `/portfolio` when signed out |
| B2 | The search results panel overflows the right edge and causes a horizontal scrollbar | Search box on desktop |
| B3 | Search results show the rarity as the word "None" | Search "charizard" |
| B4 | Many result rows have no image | Search "charizard" |
| B5 | Search is slow: `/api/search` took 2.2 to 4.3 seconds (three single requests, 2026-12-19) | Search box; see `planning/design/hobbyai-reference.md`, section 6 |
| B6 | The sets and card pages touch the left edge, with no margin | `/sets`, `/cards/[id]` |

---

## 6. Proposed plan (superseded)

> Superseded by `planning/rails-rebuild-plan.md`. Kept as the old-app plan, in case the Day 3 checkpoint fails and the current app is launched instead. In the rebuild, the price history backfill (P-07) is part of launch (Day 4); quick add, watchlist and trending follow after launch, in the order set by PRD v2 section 3.

### Wave 0: ship what already exists (do this first)

- [ ] Check that the hosted database has every migration (latest: `20261219010000_add_holding.sql`).
- [ ] Run the regression suite, then merge `dev` into `main` following `planning/release-process.md`.
- [ ] Sign in on production, add a card, check the value and the dashboard.

### Wave 1: interface foundation

- [ ] UI-01 Design tokens and shared components (M)
- [ ] UI-02 App shell: sidebar, header, breadcrumb, mobile (M)
- [ ] UI-03 Card tile with price, % change, `+` button (M)
- [ ] Fix B1, B2, B3, B6 (S)

### Wave 2: main screens

- [ ] UI-04 Home page (M)
- [ ] UI-05 Explore: all cards, filters, sorting (L)
- [ ] UI-06 Card detail page (M)
- [ ] UI-07 Portfolio and dashboard (M)
- [ ] P-07 Price history backfill (M)

### Wave 3: retention

- [ ] UI-08 Set list and set page with logos and eras (M)
- [ ] H-04 Quick add (M)
- [ ] H-09 Watchlist (M)
- [ ] TR-01 Trending (M)

### After that: beta

- [ ] H-06, S-01, S-02, Q-01, Q-02. H-08, H-10, H-11 can be cut.

---

## 7. How to see results quickly

- **Each ticket is one visible screen**, checked on the preview as soon as it is done.
- **Release to `main` after every wave**; do not let work pile up on `dev`.
- **Interface-only tickets:** write acceptance criteria with a reference image and drop the spec and test case steps. Keep lint, type check and tests.
- **Browser tests will break** when text and page structure change. Include the `e2e/web` fixes in each UI ticket.
- **Update the backlog:** add the UI stories to both `tcgdane-backlog.csv` and the sprint plan. The CSV's Status column is out of date (many finished stories still say `Backlog`).
