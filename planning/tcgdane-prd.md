# PRD: Collectr-style TCG Portfolio Tracker (Reverse-Engineered)

**Subject:** Collectr (app.getcollectr.com, iOS, Android)
**Research date:** 2026-12-07
**Status:** Draft v0.1

**Source tags**
- **[Observed]**: seen on the public site pages (getcollectr.com home, /pro, /scan, /track, /prices, /trade, /social, and the public view of app.getcollectr.com).
- **[Documented]**: taken from official help or terms pages. **None could be read.** The Notion help center rendered empty and the Terms page fetch was blocked. This tag is therefore not used below.
- **[Inferred]**: a reasonable assumption based on how comparable products work. It is not verified.

> **Evidence limits.** Only the marketing pages and the public web catalog were reviewed. Sign-up, the signed-in portfolio, scanning internals, the real paywall behavior, notifications, and the Terms, Privacy and refund rules were **not** accessed. Everything about those areas is [Inferred] and listed in section 14.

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
**Rules:** Methods (email, Apple, Google) are assumed from the platform norms. Apple Sign-In is required on iOS if other social logins exist. [Inferred]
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

**Flow (happy):** Open item, choose "Add", pick portfolio, set variant, condition, quantity, optional cost, save.
**Alternate:** Same item, same variant and condition already exists, so quantity is merged [Inferred]. Delete a portfolio that has items, so a confirmation is shown, then items are removed [Inferred].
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
**Dependencies:** On-device camera, image recognition model or service (build vs buy unknown), catalog.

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
| Localization | USD and CAD confirmed. Card languages EN, JP, CN | [Observed] |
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
| Exclusive search filters | Conflicting | Yes | [Observed] |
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

---

## 9. Out of Scope (for the rebuild)
- Selling or listing items inside the app (no such feature was seen). External marketplace links only.
- Payments between users, escrow, shipping.
- Grading submission service.
- Sports-card catalog (advertised as "coming soon").
- Merchandise store and Discord community.
- Priority support and broadcast DMs (marked "coming soon").

---

## 10. Assumptions
1. A signed-in account is required to save data. [Inferred]
2. Prices come from licensed or scraped third-party feeds, and the legal basis for using them is the rebuilder's responsibility.
3. Item identity for scanning relies on image recognition, not barcodes. [Inferred]
4. The web app is a subset of the mobile app with no scanner. [Inferred]
5. Target market is North America first (USD and CAD seen). [Inferred]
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
| Marketing claims inconsistent (users, games, reviews) | Not a product risk, but data not reliable for sizing | Do not rely on these numbers |

---

## 12. Prioritization (MoSCoW) & MVP

| Priority | Items |
|---|---|
| **Must** | Auth, catalog search with game filter, item detail with price and variants, portfolios with holdings, quantity, condition, cost basis, portfolio value and gain/loss, daily price ingestion, basic chart (1D to 6M), account deletion |
| **Should** | Camera scanner (limited games), watchlist, bulk copy/move/delete, filters (cards/sealed, raw/graded, language, price), graded prices, PRO subscription with MAX chart and long history gate, export |
| **Could** | Trade Analyzer with sharing, sold listings, live marketplace listings, trending and most valuable, price alerts, widget |
| **Won't (now)** | Social feed, DMs, badges, custom backgrounds, partner perks, sports cards, selling |

**Suggested MVP:** Must list plus scanner for one or two games (for example Pokémon, Magic) and the Trade Analyzer if time allows. Social comes in phase 2, because it adds moderation load.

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

**Clarifying questions for you (up to 10) that would sharpen the next version**
1. Which market and currencies should the rebuild target first?

2. Which games are in scope at launch?

3. Do you have login access or screenshots of the signed-in app?

4. Is the rebuild web-only, mobile-only, or both?

5. Do you already have a price data provider?

6. Is the social layer wanted in v1?

7. Should the PRO plan copy these prices or use your own?

8. Do you need a build vs buy decision for the scanner?

9. What is the team size and timeline for MVP?

10. Should this PRD also be exported as a Word or Google Doc?
