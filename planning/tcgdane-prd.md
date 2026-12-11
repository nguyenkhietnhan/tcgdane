# PRD: TCG Dane, a Collectr-style TCG Portfolio Tracker (Reverse-Engineered)

**Subject:** Collectr (app.getcollectr.com, iOS, Android)
**Research date:** 2026-12-07
**Status:** Draft v0.4 (all open questions answered; see Decisions below)

**Source tags**
- **[Observed]**: seen on the public site pages (getcollectr.com home, /pro, /scan, /track, /prices, /trade, /social, and the public view of app.getcollectr.com).
- **[Documented]**: taken from official help or terms pages. **None could be read.** The Notion help center rendered empty and the Terms page fetch was blocked. This tag is therefore not used below.
- **[Inferred]**: a reasonable assumption based on how comparable products work. It is not verified.

> **Evidence limits.** Only the marketing pages and the public web catalog were reviewed. Sign-up, the signed-in portfolio, scanning internals, the real paywall behavior, notifications, and the Terms, Privacy and refund rules were **not** accessed. Everything about those areas is [Inferred] and listed in section 14.

---

## Decisions (v0.2)

These come from the owner's answers to the clarifying questions in v0.1. They override any earlier assumption in this document.

| # | Topic | Decision |
|---|---|---|
| D1 | Markets and currencies | **United States and Vietnam.** Currencies **USD and VND**. |
| D2 | Games at launch | **Pokémon TCG only.** The data model stays game-agnostic so more games can be added later. |
| D3 | Platforms | **Web only for the MVP.** iOS and Android come later. |
| D4 | Price data | Prices are **updated automatically through APIs** from external sources (eBay, TCGplayer, PriceCharting and similar). Provider choice is still open, see section 16. |
| D5 | Social layer | **Lowest priority.** Deferred and re-planned later. |
| D6 | PRO plan | **Not decided.** No paid tier in the MVP. Prices are set later, see 8.5. |
| D7 | Scanner | **Free for everyone at first.** A fee for PRO users is planned later. |
| D8 | Team | **One person** covering product owner, business analyst, developer, tester and DevOps. Timeline in section 12. |
| D9 | Deliverable format | Markdown (.md) is enough. |
| D10 | Reference app | Signed-in screenshot of the Explore page, summarized in section 15. |
| D11 | Capacity | **40+ hours per week**, so the MVP is planned at full time (12.1). |
| D12 | Budget | Not planned yet. **Free tiers only at first** for price APIs and hosting. Budget is set later. |
| D13 | UI language | **English only.** Vietnamese UI is not planned. |
| D14 | API keys | None held. Paid price API access will be bought later, so the MVP must work on free sources. |
| D15 | Prices for Vietnam | Vietnamese users see US prices converted to VND. Local Vietnamese prices are entered through the **manual price override**, which is **enough for the MVP**. No local marketplace source is planned. See 4.5 note. |
| D16 | Sign-in | **Email only** in the MVP. Google and Apple later. |
| D17 | Brand | Product and domain name: **TCG Dane**. |
| D18 | Free price source | **TCGCSV** (daily TCGplayer prices) for prices, **TCGdex** for the catalog and as the price fallback. No graded prices in the MVP. Decided 2026-12-11, see `planning/decisions/D18-price-source.md`. |
| D19 | Currency of user-entered amounts | Cost per unit and price override are stored in **both USD and VND**, with the currency the user typed. A holding has a **purchase date** (default today). Cost is converted at that date's FX rate, an override at the rate of the day it is set. If that date has no rate, the rate of the nearest earlier date is used; if there is no earlier rate, the nearest later one. Later rate changes do not alter the stored amounts; editing the amount or purchase date converts again. Holdings merge only when variant, condition, purchase date and cost all match. Decided 2026-12-11. |

---

## Table of Contents
1. Product Overview
2. User Roles & Permissions
3. Feature Inventory (Epics)
4. Feature Specifications
5. End-to-End User Journeys
6. Data Model
7. Non-Functional Requirements
8. Monetization & Subscription Logic
9. Out of Scope
10. Assumptions
11. Risks
12. Prioritization (MoSCoW) & MVP
13. Analytics Event Plan
14. Open Questions & Items to Verify
15. Appendix A: Signed-in Screenshot Findings
16. Price Data Sources

---

## 1. Product Overview

### 1.1 Purpose and problem
Collectors of trading card games (TCGs) hold many cards and sealed products whose prices move constantly. Tracking them in spreadsheets is slow and the prices go stale. The product is a catalog plus portfolio tracker. It shows what a collection is worth now, how that value changed, and whether a trade is fair. [Observed]

### 1.2 Value proposition
- Scan or search an item and add it to a portfolio in seconds. [Observed]
- Values come from sales-based market data, refreshed daily. [Observed: "valued daily from real sales data"]
- One app covers raw cards, sealed products and graded cards across 25+ games. [Observed]
- Free to start. A PRO tier adds deeper history and extras. [Observed]

### 1.3 Target users and personas
| Persona | Goal | Source |
|---|---|---|
| Casual collector | Know roughly what the binder is worth | [Inferred] |
| Investor / flipper | Track cost basis, gains, and trends. Judge trades | [Observed: cost basis and gains/losses on home page] |
| Trader at events | Check a fair trade fast, in USD or CAD | [Observed: Trade Analyzer] |
| Graded-card collector | Compare PSA/BGS/TAG prices and population | [Observed] |
| Creator / community member | Show a collection, follow others, earn badges | [Observed: Social page] |

### 1.4 Platforms
iOS app, Android app, and a web app. [Observed] The camera scanner is described as an app feature. Whether the web app can scan is not stated. [Not verified]

**Rebuild decision (D3):** web app first. Mobile apps later. A web scanner using the phone browser camera is possible and is planned after the MVP (see 4.4).

### 1.5 Business model
Freemium with a PRO subscription (section 8). [Observed] Affiliate or marketplace referral revenue from eBay and TCGplayer listings is plausible but not stated. [Inferred] "Partner perks" are listed as a PRO benefit. [Observed]

### 1.6 Supported catalog scope
- Product types: raw cards, sealed products, graded cards. [Observed]
- Games: 39 entries appear in the web category filter. Examples: Pokémon, Magic: The Gathering, Yu-Gi-Oh!, One Piece, Lorcana, Flesh and Blood, Digimon, Star Wars: Unlimited, Dragon Ball variants, Funko, and also Basketball and Watches. [Observed] Sports cards are advertised as "coming soon." [Observed]
- Languages of cards: English, Japanese, Chinese. [Observed]

---

## 2. User Roles & Permissions

| Capability | Guest | Free user | PRO user | Admin (internal) |
|---|---|---|---|---|
| Browse catalog and prices | Yes [Observed: public app view] | Yes | Yes | Yes |
| Create account / sign in | n/a | Yes | Yes | n/a |
| Create portfolios and add items | No [Inferred] | Yes, unlimited portfolios [Observed] | Yes | n/a |
| Scan cards | No [Inferred] | Listed as unlimited on the pricing page, but see gating conflict in 8.3 | Unlimited [Observed] | n/a |
| Portfolio value chart 1D to 6M | No | Yes [Observed] | Yes | n/a |
| Portfolio chart MAX range | No | No | Yes [Observed] | n/a |
| Price history up to 5+ years | No | Limited [Observed: "unlock full history"] | Yes | n/a |
| Exclusive filters | No | Conflicting [Observed] | Yes | n/a |
| Export collection | No | Conflicting [Observed] | Yes | n/a |
| Trade Analyzer | Unknown | Yes, "free to use" [Observed] | Yes | n/a |
| Social (profile, follow, post, DM) | View only [Inferred] | Yes [Observed] | Yes + custom backgrounds, badge, icon [Observed] | n/a |
| Moderate content, edit catalog, manage pricing feeds | No | No | No | Yes [Inferred] |

---

## 3. Feature Inventory (Epics)

| ID | Epic | Features | Source |
|---|---|---|---|
| E1 | Onboarding & Auth | Sign up, sign in, profile, account dropdown | Auth methods not verified. Account dropdown [Observed] |
| E2 | Catalog & Search | Search, category (TCG) filter, set and variant browsing, saved search history | [Observed] |
| E3 | Portfolio Management | Multiple portfolios, add/edit/remove items, quantity, condition, variant, cost basis, bulk copy/move/delete, watchlist | [Observed] |
| E4 | Scanning | Camera identification of card, set, number and variant, then add with quantity | [Observed] |
| E5 | Pricing & Market Data | Raw, graded and sealed prices, population reports, sold listings, price history, live marketplace listings (eBay, TCGplayer) | [Observed] |
| E6 | Analytics & Dashboard | Portfolio value, chart ranges, Most Valuable, Trending Today, gain/loss | [Observed] |
| E7 | Trade Analyzer | Two-sided trade, cash, manual price override, fairness meter, shareable trade view, USD/CAD | [Observed] |
| E8 | Social & Sharing | Showcase profile, follow, posts, comments, DMs, badges | [Observed] |
| E9 | Notifications | Notification dropdown exists. Content unknown | [Observed: element only] |
| E10 | Settings | Currency, theme/app icon, export | Partly [Observed] |
| E11 | Subscription & Billing | Free vs PRO, monthly/annual, upgrade flow, cancel | [Observed] |
| E12 | Admin / Data Ops | Catalog ingest, price ingest, moderation | [Inferred] |

---

## 4. Feature Specifications

Each feature lists: description, user stories with acceptance criteria (AC), flow, business rules, data and UI states, and dependencies.

### 4.1 E1 Onboarding & Authentication [Inferred, except as noted]
**Description:** Lets a user create an identity so portfolios persist across devices.

| ID | User story | Acceptance criteria |
|---|---|---|
| US-1.1 | As a visitor, I want to browse without an account so I can try the product. | Catalog, search and prices are visible when signed out. Actions that need an account open a sign-in prompt. |
| US-1.2 | As a visitor, I want to sign up so my collection is saved. | Sign-up succeeds with at least one method. A default empty portfolio is created. |
| US-1.3 | As a user, I want to sign in on web and mobile and see the same data. | Same portfolios appear on all platforms after sync. |

**Flow:** Tap "Sign in" or an account-gated action, choose a method, authenticate, land on the dashboard. Error paths: wrong credentials, network failure, existing account on another method.
**Rules:** MVP supports **email and password only** (D16), with email verification and password reset. Google and Apple come later. Apple Sign-In becomes mandatory on iOS once Google sign-in is offered in the native app. [Inferred]
**UI states:** Empty (new user, no items, prompt to scan or search), loading (skeleton dashboard), error (retry banner).
**Dependencies:** Auth provider, email service.

### 4.2 E2 Catalog & Search
**Description:** Find any card or sealed product by name, set or number.

| ID | User story | AC |
|---|---|---|
| US-2.1 | As a user, I want to search by text and see results with image, set, and price. | Results appear as the user types. Each row shows image, name, set, number, market price. |
| US-2.2 | As a user, I want to limit by game. | Selecting one or more games restricts the results. [Observed: 39-item filter] |
| US-2.3 | As a user, I want to filter by cards vs sealed, raw vs graded, language, and price range. | Filters combine with AND. Count of results updates. [Observed on Track filters] |
| US-2.4 | As a user, I want to revisit my recent searches. | Recent queries listed and tappable. [Observed: search history] |

**Flow:** Open search, type, choose game, apply filters, open an item detail. Alternate: no results (show suggestions and "scan instead"), offline (show cached history only).
**Rules:**
- Variants (Normal, Foil, Reverse Foil and others) are separate priced records of one card. [Observed on scan page]
- Some filters are described as PRO-exclusive. The exact list is unknown. [Observed, details not verified]
**States:** Empty query (recent searches and trending), loading (skeleton rows), no results, error.
**Dependencies:** Catalog database and search index (assumed [Inferred]).

### 4.3 E3 Portfolio Management
**Description:** Maintain one or many collections of owned items with quantities and cost basis.

| ID | User story | AC |
|---|---|---|
| US-3.1 | As a user, I want to create several portfolios (e.g. "Binder", "Sealed", "For sale"). | Create, rename, delete. No limit is applied for free users. [Observed: unlimited portfolios] |
| US-3.2 | As a user, I want to add an item with variant, condition, grade and quantity. | Item appears in the chosen portfolio. Portfolio total updates immediately. |
| US-3.3 | As a user, I want to record what I paid. | Optional purchase price per unit saved. Gain/loss shows. [Observed: cost basis] |
| US-3.4 | As a user, I want to copy, move or delete many items at once. | Multi-select, one action, no per-item confirmation. [Observed] One summary confirmation is [Inferred]. |
| US-3.5 | As a user, I want to watch items I do not own. | Watchlist toggle on any item. Watchlist is a filter in portfolio view. [Observed] |
| US-3.6 | As a user, I want to override the price of an item I own (for example a card in a different condition than the market price assumes). | A manual price replaces the market price for that holding only. A "Has Price Override" filter lists these holdings. [Observed: filter in screenshot. The override behavior itself is Inferred] |

**Flow (happy):** Open item, choose "Add", pick portfolio, set variant, condition, quantity, optional cost, save.
**Alternate:** A holding with the same variant, condition, purchase date and cost already exists, so quantity is merged. If any of these differs, a separate holding is created [Decided: D19]. Delete a portfolio that has items, so a confirmation is shown, then items are removed [Inferred].
**Rules:**
- Line value = unit market price (for the selected variant, condition or grade) × quantity.
- Portfolio value = sum of line values.
- Gain/loss = current value − (cost basis × quantity). Percent = gain/loss ÷ cost basis total. [Inferred formula; the concept is Observed]
- Items without a price count as zero and are flagged [Inferred].
**Fields:** portfolio name, item id, variant, condition, grade company and grade, quantity, cost per unit, date added, notes [Inferred].
**States:** Empty portfolio (CTA to scan or search), loading, partial price missing, error on sync.

### 4.4 E4 Scanning
**Description:** Identify a physical card with the phone camera and add it quickly.

| ID | User story | AC |
|---|---|---|
| US-4.1 | As a user, I want to point the camera at a card and get the exact set, number and variant. | A match is shown in real time with image and price. [Observed] |
| US-4.2 | As a user, I want to correct a wrong match. | Alternatives are shown. Manual search is available. [Inferred] |
| US-4.3 | As a user, I want to set quantity and condition before adding. | Add sheet asks both. [Observed] |
| US-4.4 | As a user, I want to scan many cards in a row. | After add, the camera returns ready for the next card. [Inferred] |

**Flow:** Open scanner, grant camera permission, aim, match shown, pick variant, set quantity and condition, confirm, repeat or exit.
**Alternate/errors:** Camera permission denied (explain and link to settings), low light or glare (hint), no match (offer manual search), offline (queue or block) [Inferred].
**Rules:** Unlimited scans is advertised on the PRO plan, and also on the Free plan list (conflict, see 8.3). Foil detection is a stated capability. Accuracy targets are not stated. [Not verified]
**Decision (D7):** the scanner is free for all users at first. Because every scan costs compute, prefer a design with no per-scan fee: an open-source image-embedding match against the Pokémon catalog images, hosted by the owner. A paid recognition API would make a free scanner expensive as usage grows. [Inferred] Not in the MVP. Planned for phase 2 as a web-camera scanner, then native on mobile.
**Dependencies:** Camera (browser camera on web, device camera on mobile), image recognition model or service, catalog.

### 4.5 E5 Pricing & Market Data
**Description:** Provide trustworthy prices and context for each item.

| ID | User story | AC |
|---|---|---|
| US-5.1 | As a user, I want the current market price for raw, graded or sealed items. | Price and "last updated" date are shown. [Observed: daily valuation] |
| US-5.2 | As a user, I want price history charts. | Ranges available. Longest history (5+ years) is PRO. [Observed] |
| US-5.3 | As a user, I want grade-by-grade prices (PSA, BGS and others) and population counts. | Price table by company and grade. Population report visible. [Observed] |
| US-5.4 | As a user, I want recent sold listings. | List of sales with date and price. [Observed] |
| US-5.5 | As a user, I want live eBay and TCGplayer listings and auctions. | Listings side by side, with "auctions ending soon". Tapping opens the external site. [Observed] |

**Rules:**
- Market price is derived from sales data, refreshed once per day. [Observed]. The exact algorithm (median, outlier handling, minimum sales) is unknown. [Not verified]
- Free users see a shorter history window. The exact limit is unknown. [Not verified]
- Prices display in the user's currency. USD is confirmed. CAD is confirmed in the trade tool. Others unknown. [Observed / Not verified]
**Vietnam prices (D15):** every item shows the US market price converted to VND. "Local prices" means what the card sells for in Vietnam. No public API for this is known, so the MVP supports it only through the holding-level **price override** (US-3.6), which is enough for launch. A later phase may add a local source or user-submitted prices. [Decided]
**States:** No sales data ("insufficient data"), stale price badge [Inferred], loading, error.
**Dependencies:** Sales and listing data feeds (eBay, TCGplayer named), graded population data source (unknown), FX rates.

### 4.6 E6 Analytics & Dashboard
**Description:** Show value, performance and movers.

| ID | User story | AC |
|---|---|---|
| US-6.1 | As a user, I want my total value and a chart. | Chart ranges 1D, 7D, 1M, 3M, 6M. MAX is PRO. [Observed] |
| US-6.2 | As a user, I want to see my most valuable items. | Sorted list by line value. [Observed] |
| US-6.3 | As a user, I want to see what is trending today. | List of items with the biggest movement or interest. [Observed section name; ranking logic Not verified] |
| US-6.4 | As a user, I want to see gain and loss. | Absolute and percent shown where cost basis exists. |

**Rules:** Historical portfolio value is computed by replaying quantities against historical prices [Inferred]. Only the current composition may be used rather than historical composition. [Not verified]
**States:** Empty (no items), not enough history, loading.

### 4.7 E7 Trade Analyzer
**Description:** Compare two sides of a proposed trade and show who is ahead.

| ID | User story | AC |
|---|---|---|
| US-7.1 | As a trader, I want to add cards and sealed items to each side. | Mixed items allowed on both sides. [Observed] |
| US-7.2 | As a trader, I want to add cash to either side. | Cash amount is included in the totals. [Observed] |
| US-7.3 | As a trader, I want to override a price. | Manual price replaces market price for that line only. [Observed] |
| US-7.4 | As a trader, I want to set condition, variant and grade for each item. | Price updates to match. [Observed] |
| US-7.5 | As a trader, I want a clear verdict. | A fairness meter and the exact dollar gap are shown. [Observed] |
| US-7.6 | As a trader, I want to share the result. | A summary view can be shared before accepting. [Observed] |
| US-7.7 | As a trader, I want to switch USD and CAD. | Totals convert. [Observed] |

**Rules:** Gap = total(side A) − total(side B), including cash. The "fair" threshold (for example within X percent) is unknown. [Not verified]
**Flow:** Open tool, add items to each side, adjust details, read the verdict, optionally share. Optional: apply the completed trade to portfolios [Inferred, not seen].
**States:** Empty sides, missing price on item (prompt to enter manually), error.

### 4.8 E8 Social & Sharing
**Description:** Community layer around collections.

| ID | User story | AC |
|---|---|---|
| US-8.1 | As a user, I want a profile that showcases my collection. | Public profile page with chosen items. [Observed] |
| US-8.2 | As a user, I want to follow creators and see their posts. | Follow list and feed. [Observed] |
| US-8.3 | As a user, I want to post and comment. | Create, edit, delete own posts and comments [Inferred]. |
| US-8.4 | As a user, I want to message others. | Direct messages between users. [Observed] |
| US-8.5 | As a user, I want badges for milestones. | Badges awarded on collecting, posting and milestone events. Criteria unknown. [Observed / Not verified] |
| US-8.6 | As a PRO user, I want a custom profile background. | Upload or pick a background. [Observed] |

**Rules (all [Inferred]):** Block and report tools, profile privacy setting (can a user hide portfolio values), content moderation, message rate limits. These are needed for store compliance (user-generated content) even though they were not seen.

### 4.9 E9 Notifications [Mostly Not verified]
A notification dropdown exists on the web app. [Observed] Content is unknown. Likely types: price alerts on watchlist items, follows, comments, DMs, subscription status. [Inferred]

### 4.10 E10 Settings
Currency preference [Observed for USD/CAD], export of the collection [Observed], app icon choice for PRO [Observed], account, notification preferences, theme, legal, delete account [Inferred, needed for store compliance]. A home-screen widget showing portfolio value is a PRO item. [Observed]

### 4.11 E11 Subscription & Billing
See section 8 for plans. Flow:
1. User taps "Upgrade to PRO" from a gate or settings. [Observed: upgrade link on web with a subscribe intent]
2. Plan screen shows annual and monthly with the savings label.
3. User confirms through the platform payment sheet (App Store or Google Play on mobile). The web payment processor is unknown. [Not verified]
4. Entitlement is granted. Gated features unlock immediately.
5. Cancel through the store or account settings. [Inferred] Access continues to the end of the paid period. [Inferred]

Error paths: payment declined, purchase restored on a new device ("Restore purchases" is mandatory on iOS), entitlement expired.

---

## 5. End-to-End User Journeys

### 5.1 Sign up, add items, track value, upgrade
```mermaid
flowchart TD
  A[Visitor browses catalog] --> B{Wants to save items?}
  B -- No --> A
  B -- Yes --> C[Sign up / sign in]
  C --> D[Empty dashboard]
  D --> E{How to add?}
  E -- Scan --> F[Camera match]
  E -- Search --> G[Search and pick item]
  F --> H[Choose variant, condition, quantity]
  G --> H
  H --> I[Item saved, portfolio value updates]
  I --> J[View chart 1D to 6M]
  J --> K{Taps MAX range or full history?}
  K -- No --> J
  K -- Yes --> L[PRO paywall]
  L --> M{Subscribe?}
  M -- Yes --> N[Store payment] --> O[Entitlement granted, feature unlocked]
  M -- No --> J
```

### 5.2 Scan flow
```mermaid
flowchart TD
  S[Open scanner] --> P{Camera permission?}
  P -- Denied --> P2[Explain, link to settings] --> X[Manual search]
  P -- Granted --> T[Aim at card]
  T --> U{Match found?}
  U -- No --> V[Hint or manual search]
  U -- Yes --> W[Show match, variants, price]
  W --> Y{Correct?}
  Y -- No --> Z[Pick alternative or search]
  Y -- Yes --> Q[Set quantity and condition]
  Z --> Q
  Q --> R[Add to portfolio] --> T
```

### 5.3 Trade check
```mermaid
flowchart TD
  A[Open Trade Analyzer] --> B[Add items to side A and B]
  B --> C[Set condition, variant, grade, cash]
  C --> D{Disagree with a price?}
  D -- Yes --> E[Manual price override] --> F
  D -- No --> F[Compute totals]
  F --> G[Show fairness meter and dollar gap]
  G --> H{Share?}
  H -- Yes --> I[Share trade view]
  H -- No --> J[Done]
```

### 5.4 Portfolio bulk management
```mermaid
flowchart LR
  A[Open portfolio] --> B[Apply filters] --> C[Multi-select items] --> D{Action}
  D --> E[Copy to portfolio]
  D --> F[Move to portfolio]
  D --> G[Delete]
  E --> H[Totals recalculated]
  F --> H
  G --> H
```

---

## 6. Data Model

All entities are [Inferred] from the observed features.

```mermaid
erDiagram
  USER ||--o{ PORTFOLIO : owns
  PORTFOLIO ||--o{ HOLDING : contains
  PRODUCT ||--o{ VARIANT : has
  VARIANT ||--o{ HOLDING : "is held as"
  VARIANT ||--o{ PRICE_POINT : "priced by"
  VARIANT ||--o{ SALE : "sold as"
  VARIANT ||--o{ LISTING : "listed as"
  PRODUCT }o--|| SET : "belongs to"
  SET }o--|| GAME : "belongs to"
  USER ||--o{ WATCH : adds
  VARIANT ||--o{ WATCH : watched
  USER ||--o{ SUBSCRIPTION : has
  USER ||--o{ POST : writes
  USER ||--o{ FOLLOW : follows
  USER ||--o{ MESSAGE : sends
  USER ||--o{ BADGE_AWARD : earns
  USER ||--o{ TRADE : creates
  TRADE ||--o{ TRADE_LINE : has
```

| Entity | Key attributes |
|---|---|
| User | id, display name, avatar, background (PRO), currency, locale, created at, privacy flags |
| Game | id, name, product kinds supported |
| Set | id, game id, name, release date, language |
| Product | id, set id, type (card, sealed), name, number, rarity, image |
| Variant | id, product id, finish (normal, foil, reverse foil), language, grade company, grade value (nullable) |
| PricePoint | variant id, date, market price, currency, sample size [sample size Not verified] |
| Sale / Listing | variant id, source (eBay, TCGplayer), price, date or end time, URL |
| Portfolio | id, user id, name, created at |
| Holding | id, portfolio id, variant id, condition, quantity, cost per unit, added at |
| Watch | user id, variant id |
| Trade / TradeLine | id, user id, side, variant id or cash, manual price, share token |
| Subscription | user id, plan, period, store, status, started, renews, canceled at |
| Post / Comment / Follow / Message / BadgeAward | standard social records |

---

## 7. Non-Functional Requirements

| Area | Requirement | Source |
|---|---|---|
| Performance | Search results under 500 ms at p95. Scan match under 2 s. Portfolio of 10,000 items renders and scrolls without lag | [Inferred targets] |
| Data freshness | Prices refreshed at least daily | [Observed] |
| Availability | 99.9% for read paths. Graceful degradation when price feed is late (show last known price with date) | [Inferred] |
| Scalability | Millions of users and a catalog of several hundred thousand variants with daily price points. Claimed user counts are inconsistent across pages (see 14) | [Inferred] |
| Security | TLS everywhere, hashed credentials or delegated auth, per-user data isolation, rate limits on search, scan and DM | [Inferred] |
| Privacy | Publish a privacy policy and terms. Offer account deletion and data export. Portfolio value visibility is a user choice. Camera images are not stored without consent | [Inferred; store rules] |
| Compliance | App Store and Google Play rules for in-app purchase, UGC moderation, and account deletion | [Inferred] |
| Accessibility | WCAG 2.1 AA: contrast, dynamic type, screen reader labels on charts and meters, touch targets 44 px | [Inferred] |
| Localization | Rebuild targets USD and VND (D1). Collectr itself shows USD and CAD. Card languages EN, JP, CN are seen on Collectr. Prices are stored in USD and converted to VND with a daily FX rate. VND has no decimals, so round to the nearest 1,000 VND for display. The UI is English only (D13) | [Decided / Observed] |
| Analytics | Event tracking per section 13 | [Inferred] |
| Offline | Show last synced portfolio when offline | [Inferred] |

---

## 8. Monetization & Subscription Logic

### 8.1 Plans [Observed on /pro]
| Plan | Price | Notes |
|---|---|---|
| Free | $0 | Core tracking, scanning, unlimited portfolios, social, trade tool |
| PRO monthly | $7.99 per month | |
| PRO annual | $59.99 per year, shown as $4.99 per month, labeled as a 38% saving | Described as a limited-time reduced price |

No free trial is mentioned. "Cancel anytime" is stated. Prices are in USD. Regional pricing is unknown. [Not verified]

### 8.2 Feature gating
| Feature | Free | PRO | Source |
|---|---|---|---|
| Price history 5+ years | Shorter window | Full | [Observed] |
| Portfolio chart MAX range | Locked | Yes | [Observed] |
| Custom profile backgrounds | No | Yes | [Observed] |
| PRO badge and app icon | No | Yes | [Observed] |
| Partner perks | No | Yes | [Observed] |
| Exclusive search filters | Conflicting. The **Price Range** filter is confirmed PRO in the signed-in screenshot | Yes | [Observed] |
| Export | Conflicting | Yes | [Observed] |
| Home-screen widget | No (appears PRO) | Yes | [Observed] |
| Priority support and broadcast DMs | No | "Coming soon" | [Observed] |
| Scanning | Conflicting | Unlimited | [Observed] |

### 8.3 Known conflict on the pricing page
The Free list includes unlimited scanning, in-depth pricing data, and exclusive filters and export. The PRO column also lists them as PRO benefits. The site does not make clear which tier owns them. **This must be confirmed** (section 14). Until then this PRD assumes: scanning is unlimited for all signed-in users, while history beyond the free window, MAX chart, exclusive filters, export, widget, backgrounds, badge and icon are PRO. [Inferred]

### 8.4 Billing rules [Inferred]
- Mobile purchases go through the platform store. Web purchase through a card processor.
- One entitlement per user, valid across devices. Restore purchases supported.
- On lapse, PRO data stays stored. PRO-only views re-lock.
- Upgrade intent can be passed via a link, which opens the plan screen. [Observed on web]

### 8.5 Rebuild decision on PRO (D6, D7)
"Your own prices" in the earlier question meant your own **subscription prices**. The $7.99 monthly and $59.99 annual figures above are what Collectr charges. They are a reference, not a requirement.
- **MVP:** every feature is free. No billing code, no paywall, no store subscriptions.
- **Later:** set PRO prices once real costs and usage are known. Inputs: price API fees, hosting, and scanner compute. Vietnam has lower purchasing power than the US, so a separate VND price is likely. [Inferred]
- **Candidate PRO features** (from the Collectr gating list): long price history, MAX chart, Price Range and other advanced filters, export, scanner fee (D7).
- Keep a simple `plan` field on the user record from day one, so gating can be added without a migration. [Inferred]

---

## 9. Out of Scope (for the rebuild)
- Selling or listing items inside the app (no such feature was seen). External marketplace links only.
- Payments between users, escrow, shipping.
- Grading submission service.
- Sports-card catalog (advertised as "coming soon").
- Merchandise store and Discord community.
- Priority support and broadcast DMs (marked "coming soon").
- Games other than Pokémon TCG at launch (D2).
- iOS and Android apps in the MVP (D3).
- Social features: profiles, feed, DMs, badges (D5).
- PRO billing and paywalls in the MVP (D6).
- Scanner in the MVP (planned for phase 2).
- Google and Apple sign-in in the MVP (D16).
- Vietnamese-language UI (D13).

---

## 10. Assumptions
1. A signed-in account is required to save data. [Inferred]
2. Prices come from licensed or scraped third-party feeds, and the legal basis for using them is the rebuilder's responsibility.
3. Item identity for scanning relies on image recognition, not barcodes. [Inferred]
4. The MVP is web only, and has no scanner. [Decided: D3]
5. Target markets are the US and Vietnam, in USD and VND. [Decided: D1]
6. Free vs PRO split follows the working assumption in 8.3.

---

## 11. Risks
| Risk | Impact | Mitigation |
|---|---|---|
| Price data licensing and rights (eBay, TCGplayer) | Cannot legally ship the data | Secure API agreements early |
| Scan accuracy across many games and variants | Poor retention | Start with 2 to 3 games, measure match rate |
| Price accuracy on thin-volume items | Loss of trust | Show sample size and "low confidence" flags |
| Store policy (UGC, subscriptions, account deletion) | Rejection | Build moderation and deletion in MVP |
| Unclear free vs PRO line | Conversion or backlash | Decide and test the paywall |
| Vietnam market prices differ from US market prices. No public local price API is known | Prices shown to Vietnamese users may not match local selling prices | State clearly that prices are US market values converted to VND. Consider local price input or an override later |
| Solo owner covers every role | Schedule slips, no independent testing | Keep the MVP small, automate tests and deploys, add 25% buffer to estimates |
| Marketing claims inconsistent (users, games, reviews) | Not a product risk, but data not reliable for sizing | Do not rely on these numbers |

---

## 12. Prioritization (MoSCoW) & MVP

Scope is now: Pokémon TCG, web only, US and Vietnam (USD and VND), one-person team.

| Priority | Items |
|---|---|
| **Must (MVP)** | Auth, Pokémon catalog with sets browsing and text search, item detail with price and variants, automated daily price ingestion from at least one API, USD and VND display, portfolios, holdings (quantity, condition, cost basis), portfolio value and gain/loss, chart 1D to 6M, account deletion |
| **Should (MVP if time, else right after)** | Watchlist, filters (cards vs sealed, owned vs not owned), bulk copy/move/delete, price override, graded prices, sealed products, CSV export |
| **Could (phase 2)** | Web-camera scanner (free), Trade Analyzer, sold and live marketplace listings, trending and most valuable, price alerts |
| **Later** | iOS and Android apps, PRO subscription, more games, Google and Apple sign-in, local Vietnam price sources (only if the manual override proves insufficient) |
| **Won't (now)** | Social feed, DMs, badges, custom backgrounds, partner perks, sports cards, selling |

### 12.1 MVP timeline (solo)
**Assumption (D11):** 40 or more focused hours per week, one person. Estimates are rough and include about 25% buffer.

| Weeks | Work | Outcome |
|---|---|---|
| 1 | Repo, CI/CD, hosting on free tiers, database schema, email auth, base UI | Deployed empty app with sign-in |
| 2 | Pokémon catalog import (sets, cards, images), search, sets browsing | Searchable catalog |
| 3 | Price ingestion adapter on a free source, price history storage, USD to VND FX, item detail page with chart | Live prices on every item |
| 4-5 | Portfolios, holdings, cost basis, value and gain/loss, dashboard chart, watchlist, bulk actions, price override | Core tracker usable end to end |
| 6 | Filters, settings (currency), account deletion, export | Feature complete |
| 7-8 | Testing, performance, privacy policy and terms, private beta with 20 to 50 users | **MVP launch, about week 8** |

**After the MVP (rough order):**
1. Phase 2, about 4 weeks: web-camera scanner, Trade Analyzer, sold and live listings.
2. Phase 3: iOS and Android apps.
3. Phase 4: PRO subscription, then the social layer.

**Suggested stack for one person** [Inferred, not a requirement]: Next.js on Vercel, Postgres with email auth on Supabase, a scheduled job for daily price ingestion, and Sentry for errors. All have free tiers (D12), but check their limits: free tiers can pause idle projects and cap database size. One codebase and few moving parts keep DevOps small.

---

## 13. Analytics Event Plan [Inferred]
`sign_up`, `search_performed`, `filter_applied`, `item_viewed`, `scan_started`, `scan_matched`, `scan_corrected`, `holding_added`, `bulk_action`, `chart_range_selected`, `paywall_viewed` (with trigger), `subscribe_started`, `subscribe_completed`, `subscription_canceled`, `trade_created`, `trade_shared`, `export_started`, `post_created`.
Key metrics: day-1 and day-30 retention, items per user, scan match rate, paywall conversion, trial-less conversion rate.

---

## 14. Open Questions & Items to Verify

**Could not access**
1. Terms of Use, Privacy Policy, refund and cancellation rules (fetch blocked).

2. Help center and FAQ (page rendered empty).

3. The signed-in app: sign-up methods, onboarding, real portfolio screens, settings, notification types.

4. App Store and Google Play listings (reviews, screenshots, what's-new notes), which would help confirm features.

**Product questions**
5. Which features are truly Free vs PRO (scanning, in-depth pricing, filters, export)? The pricing page conflicts with itself.

6. What is the free history window?

7. Which login methods exist? Is an account needed to scan?

8. Can the web app scan or only the mobile apps?

9. How is market price computed (median or mean, outlier rules, minimum sales, condition adjustment)?

10. Who provides graded population data and sold data?

11. How is "Trending Today" ranked?

12. Notification types: price alerts, thresholds, frequency?

13. Badge criteria and levels?

14. Moderation tools, blocking, reporting, and DM limits?

15. Is there any trial or promo? Is the "limited time" annual price permanent? Regional prices?

16. Trade "fair" threshold and whether a trade can be applied to portfolios.

17. Currencies beyond USD and CAD.

18. Does portfolio history use the historical holdings or only current?

19. What is the real number of games, users and reviews? The site shows conflicting figures (25+ games vs 39 filter entries, 10M+ vs 50,000+ collectors, 100,000+ vs 160,000+ reviews).

20. Maximum items per portfolio or other limits.

**Clarifying questions, answered in v0.2** (see Decisions at the top)

| # | Question | Answer |
|---|---|---|
| 1 | Target market and currencies | US and Vietnam, USD and VND |
| 2 | Games at launch | Pokémon TCG |
| 3 | Signed-in access | Screenshot provided, see section 15 |
| 4 | Web, mobile or both | Both eventually. Web only for the MVP |
| 5 | Price data provider | Owner wants automatic API updates from eBay, TCGplayer, PriceCharting and similar. See section 16 |
| 6 | Social layer in v1 | No. Lowest priority |
| 7 | PRO pricing | Meant the owner's own subscription prices. Not decided, see 8.5 |
| 8 | Scanner build vs buy | Free at first, fee for PRO later. See 4.4 |
| 9 | Team and timeline | One person. About 12 weeks at 20 h/week, see 12.1 |
| 10 | Export format | Markdown |

**Follow-up questions, answered in v0.3**

| # | Question | Answer |
|---|---|---|
| 1 | Hours per week | 40 or more |
| 2 | Monthly budget | To be planned. Free tiers first |
| 3 | UI language | English only |
| 4 | Existing API keys | None. Will buy later |
| 5 | Converted or local prices for Vietnam | "Yes" (both). Interpreted as converted prices plus local prices |
| 6 | Sign-in methods | Email only in the MVP |

**Final answers, v0.4**

| # | Question | Answer |
|---|---|---|
| 1 | Local Vietnam prices in the MVP | Manual price override is enough |
| 2 | Free price source | Decide later. Must be chosen before week 3 |
| 3 | Brand and domain name | TCG Dane |

**Still open**
1. Whether TCGplayer allows its prices to be shown publicly. No source read gives an explicit licence (D18). Settle this before any paid plan.
2. Is the domain for TCG Dane registered? Which TLD (.com, .vn)? Not yet stated.

---

## 15. Appendix A: Signed-in Screenshot Findings

Source: screenshot of the signed-in Explore page on app.getcollectr.com (web). All items below are [Observed] unless marked.

**Navigation (top bar):** Explore, Sets, Shop, Portfolio, Showcase, About Us. Right side: search icon, currency selector (USD), account menu with avatar, and a notification bell with an unread dot.

**Explore page, "Find a Product":**
- One search box: "Search any sealed or unsealed product...", with Search and Clear buttons.
- **"Adding to: Main"** selector. The active portfolio is chosen on this page, so the + button adds straight to it.
- **Sort by** dropdown (default "Best Match") and a list/grid view toggle.

**Left filter panel:**
| Filter | Detail |
|---|---|
| Watchlist | Show only watched products |
| Product Type | Cards Only, Sealed Only |
| Product Status within Portfolio | Products Owned, Products Not Owned, Has Price Override (relative to the selected portfolio) |
| Price Range | Marked **PRO**. Inclusive range |

**Result row layout:** product image, name, set (a link), rarity, collector number, finish (for example "Holofoil"), current price with an up or down arrow, change in dollars and percent (red down, green up), "Qty: n" owned in the selected portfolio, and a circular **+** add button. Sealed products show the set and "Sealed" instead of rarity and number. Variants of one card (for example a Special Illustration Rare and a Mega Hyper Rare of the same Pokémon) appear as separate rows with separate prices.

**What this changes in the PRD**
1. The filter list is confirmed, and **Price Range is PRO**. This resolves part of the "exclusive filters" conflict in 8.3.
2. **Price override** exists at holding level, with its own filter (added as US-3.6).
3. Search results show **price change** (amount and percent) and **quantity owned**. Add both to the result row spec in 4.2. The change period (24 hours or other) is not shown. [Not verified]
4. A **Sets** page and a **Shop** page exist. Shop is likely an affiliate or marketplace page. [Inferred] It is out of scope for the MVP.
5. The portfolio is selected before adding, so a user always has a default portfolio ("Main"). [Observed] Create it automatically at sign-up.

---

## 16. Price Data Sources

"Price data provider" means the service that supplies the price of each card or sealed product. Your reading was right: you want to fetch prices automatically from external APIs.

**Budget note (D12, D14):** you hold no keys and will use free tiers first. The MVP therefore takes prices from TCGCSV and the catalog from TCGdex, both free with no key (D18). pokemontcg.io, the earlier choice, is deprecated: it takes no new registrations and existing keys stop on 2027-03-01. Paid providers such as PriceCharting can be added later through the adapter.

**Important:** TCGCSV, TCGdex and pokemontcg.io were checked on 2026-12-11. The other rows are from general knowledge and were **not verified**. API access rules and terms change often. Check each provider's current terms (especially caching, display and commercial use) before building on it.

| Source | What it offers | Notes to verify |
|---|---|---|
| **TCGCSV** (tcgcsv.com) | Daily mirror of TCGplayer USD prices, including sealed products. Daily archives since 2024-02-08 | **Chosen for prices.** Free, no key. One-person project. One sync a day. No graded prices |
| **TCGdex** (tcgdex.dev) | Pokémon catalog, sets, images, with TCGplayer and Cardmarket prices | **Chosen for the catalog** and as price fallback. Free, no key. Some images missing |
| Pokémon TCG API (pokemontcg.io) | Pokémon card catalog, sets, images, embedded prices | Deprecated. Not used |
| TCGplayer API | Market, low and mid prices for the US market | Not granting new API access (checked 2026-12-11) |
| PriceCharting API | Raw, graded and sealed prices | Paid. Search results say public display needs a separate commercial licence. Not used in the MVP |
| eBay APIs | Active listings (Browse API). Sold-item data is restricted to approved partners | Terms limit how long data may be stored. An affiliate program may give referral income |

**Approach** (sources decided in D18, the rest [Inferred])
1. Take the **catalog** from TCGdex.
2. Take **prices** from TCGCSV, matched to the catalog by TCGplayer product ID. Build ingestion as a **pluggable adapter**, with a `source` field on every price point, so a second provider can be added without a rewrite.
3. Use eBay for **live listing links** in phase 2.
4. Store prices in USD. Convert to VND with a daily FX rate from a free FX API.
5. Run ingestion once a day. Keep the last known price and its date, and show a "stale" badge when a feed is late.
6. Chart history: build it from your own daily snapshots, started on day one. TCGCSV archives can backfill it once, downloaded slowly.
