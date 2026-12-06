# CardVault (working name): TCG Collection Tracker PRD

## 1. Project Overview

CardVault is a collection tracker for trading card game collectors, modelled on the feature set of Collectr. It answers two questions: "What do I own?" and "What is it worth?" Collectors add cards and sealed products, organise them into portfolios, follow market value over time, track set completion and share a showcase.

**Users:** hobby collectors, from casual players to people holding graded and sealed items.

**Goals:**
- Add a card to a portfolio in under 15 seconds.
- Show total value and change on the first screen after sign-in.
- Make any card's price and history reachable within two taps.

**Build constraint:** front end only. All data, authentication, pricing and scanning are mocked behind service functions so a real back end can replace them later. Do not implement back-end functionality.

**Platform:** responsive web app, mobile-first. Native iOS/Android apps are out of scope for this phase.

**Branding:** use original name, logo and artwork; do not copy Collectr's assets.

## 2. User Types and Permissions

There is one account type, **Collector**, with every feature unlocked. There are no paid tiers or payments.

| Capability | Guest | Collector |
|---|---|---|
| Search cards, view sets and prices | Yes | Yes |
| View public showcases | Yes | Yes |
| Manage portfolios and watchlist | No | Yes |
| Scan cards, analyse trades | No | Yes |
| Publish a showcase, follow collectors | No | Yes |
| Export collection | No | Yes |

Guests who try a gated action see a sign-in prompt and return to the same item afterwards. Portfolios are private by default; a collector chooses which ones appear in their showcase.

**Not included:** buyer or seller roles, marketplace, listings, shop, payments, direct messages.

## 3. Navigation and Information Architecture

**Desktop:** top bar with Explore, Sets, Portfolio, Showcase, plus global search, Scan button, currency selector, notifications and account menu. `Ctrl/Cmd+K` opens a command palette.

**Mobile:** bottom bar with Explore, Sets, Scan (centre), Portfolio, Showcase. Search, currency and account sit in the header.

```
/                      Explore
/sets                  Set browser
/sets/:setId           Set detail
/product/:productId    Card or sealed product detail
/portfolio             Dashboard and holdings
/portfolio/:id         Single portfolio
/watchlist             Watchlist
/scan                  Scanner
/trade                 Trade analyzer
/showcase              Discover collectors
/showcase/:handle      Public profile
/settings              Account, currency, export
/signin, /signup       Authentication
```

Watchlist and Trade Analyzer are reached from the account menu and the Portfolio header. Detail pages show breadcrumbs (Sets > Set > Card). Search and filter state lives in the URL, so results are shareable and survive Back.

## 4. Core User Flows

### Flow 1: Add to collection
**Entry:** search result, set page, product detail or scanner.
**Prerequisite:** signed in; a default portfolio is created at sign-up.
1. Tap **+** → add sheet opens with product preselected.
2. Choose portfolio, variant, language, quantity and condition (raw: Near Mint to Damaged; graded: company and grade).
3. Optionally enter purchase price and date → save.
4. Toast "Added to Main" with **Undo**; totals update immediately.

**Errors:** quantity below 1 or negative price shows inline validation; failed save reverts and offers Retry.
**Alternative:** quick-add (long press) adds one Near Mint copy to the last used portfolio.

### Flow 2: View collection
**Entry:** Portfolio tab.
1. Dashboard shows total value, gain/loss and chart.
2. Collector switches portfolio or "All", and groups holdings by game.
3. Opens a holding → edit quantity, condition, cost or set a price override.
4. Can move or delete holdings, singly or in bulk.

**Success:** totals reflect every change at once.
**Errors:** deletion requires Undo window; bulk delete requires confirmation.

### Flow 3: Search and filter
**Entry:** global search or Explore.
1. Type name, set or card number → suggestions after 300 ms.
2. Apply filters: game, product type (cards/sealed), language, price range, owned/not owned/has override, watchlist only.
3. Sort by best match, price, change or name.
4. Open a product, or quick-add from the result.

**Errors:** no match shows "No products found" with **Clear filters**.

### Flow 4: Track value
**Entry:** product detail or Portfolio dashboard.
1. View current price and change in currency and percent.
2. Switch range: 1D, 7D, 1M, 3M, 6M, 1Y, 5Y, All.
3. Switch between raw conditions and graded prices.
4. Star the item to watch it, with an optional target price that raises an in-app notification.

**Errors:** missing history shows "Not enough sales data", never a zero value.

### Flow 5: Scan a card
**Entry:** Scan button.
1. Allow camera or upload a photo.
2. Mock recognition returns a best match and up to three alternatives.
3. Collector confirms variant and condition → adds, then keeps scanning.
4. Session tray lists scanned cards and their total value.

**Errors:** permission denied offers upload; no match opens manual search.

## 5. Detailed Page Specifications

Every page has loading skeletons, an empty state and an error state with Retry.

### 5.1 Explore (`/`)
```
+------------------------------------------+
| Logo   [ Search cards & sealed ]  USD  U |
| [Filters] [Sort: Best match]             |
| Trending today  > > >                    |
| +------+ +------+ +------+ +------+      |
| | img  | | img  | | img  | | img  |      |
| | $ +% | | $ +% | | $ +% | | $ +% |      |
| +------+ +------+ +------+ +------+      |
+------------------------------------------+
```
**Data:** image, name, set, rarity, number, variant, price, change, owned badge.
**Actions:** open detail, quick-add, watch, filter, sort.
**Mobile:** two-column grid; filters in a bottom sheet.
**Edge cases:** long names truncate; missing image shows a card-back placeholder; products without a price show "N/A".

### 5.2 Sets (`/sets`, `/sets/:setId`)
```
| [Game v] [Search sets]                   |
| Set name   2026   ███████░░░  142/200    |
|------------------------------------------|
| [All | Owned | Missing]      Value $___  |
| [card][card][greyed card][card]          |
```
**Data:** set logo, release date, card count, completion percentage, owned value, cost to complete.
**Actions:** switch game, filter owned/missing, sort by number or price, add card, watch all missing.
**States:** missing cards appear dimmed; 100% shows a completion badge.
**Edge cases:** variants count once for base completion, with a "master set" toggle counting each variant.

### 5.3 Product detail (`/product/:productId`)
```
| < Sets > Set > Card                      |
| [ Large image ] | Name, #, rarity        |
|                 | $123.45  ▲ 4.2%        |
|                 | [+ Add] [☆ Watch]      |
| Price chart   [1D 7D 1M 1Y 5Y All]       |
| Raw / Graded comps  |  Population report |
| Your copies                              |
```
**Data:** attributes, variant selector, price by condition and grade, recent sales, population by grade, owned copies with cost and gain.
**Actions:** add, watch, set target, edit copies, share link.
**Sealed products:** hide grading and population panels.
**Edge cases:** unknown ID shows a not-found page; sparse history plots points without inventing trends.

### 5.4 Portfolio (`/portfolio`, `/portfolio/:id`)
```
| [All portfolios v]          [+ New]      |
| Total $4,820   ▲ $120 (2.5%)             |
| [ value chart ]     [1D ... All]         |
| By game | Top movers | Most valuable     |
| [Search] [Filter] [Grid/List] [Select]   |
| img  Name   Qty  Cond  Value  Gain       |
```
**Data:** total value, cost basis, unrealised gain, item count, allocation by game, holdings.
**Actions:** create, rename, delete portfolios; edit, move, bulk delete holdings; toggle showcase visibility; export.
**Empty:** "Your collection starts here" with **Search cards** and **Scan a card**.
**Mobile:** list rows replace table; swipe for edit and delete.
**Edge cases:** items without cost basis are excluded from gain, with a note; price overrides carry a badge; the last portfolio cannot be deleted.

### 5.5 Watchlist (`/watchlist`)
```
| Name        Price    7D      Target      |
| Card A      $40      ▼ 3%    $35    [x]  |
```
**Actions:** sort, edit target, remove, add to portfolio.
**Empty:** "Star cards to follow their price."
**States:** reached targets are highlighted and listed in notifications.

### 5.6 Scanner (`/scan`)
```
| [          camera viewfinder          ]  |
|        [ card alignment frame ]          |
| [Upload]        (Capture)        [Manual]|
| Tray: 3 cards · $57.20      [Review]     |
```
**Actions:** capture, upload, choose alternative match, review tray, add all.
**States:** analysing overlay; low-confidence warning; permission-denied explanation.
**Edge cases:** leaving with an unsaved tray asks for confirmation; duplicates increase quantity.

### 5.7 Trade analyzer (`/trade`)
```
| You give            | You receive        |
| [+ add item]        | [+ add item]       |
| Total $80           | Total $95          |
|      [ unfair ◄── fair ──► in favour ]   |
```
**Actions:** add from collection or search, set condition, add cash, swap sides, reset, apply trade to portfolio (with confirmation).
**Rule:** within 5% is "Fair"; otherwise show who benefits and by how much.
**Mobile:** sides stack with the meter pinned.

### 5.8 Showcase (`/showcase`, `/showcase/:handle`)
```
| @handle  Avatar   [Follow] [Share]       |
| 312 items · Value $4,820 (optional)      |
| Pinned: [card][card][card]               |
| Collections: [Pokémon][Sealed]           |
```
**Data:** profile, bio, follower counts, pinned cards, public portfolios.
**Actions:** discover and follow collectors, copy link, edit own profile, choose background, pin cards.
**Privacy:** value hidden by default; purchase price is never shown.
**Edge cases:** private or unknown handle shows "This showcase isn't available."

### 5.9 Settings and authentication
Settings: profile, display currency, default portfolio, default condition, privacy, search history (view and clear), CSV export, sign out, delete mock account. Sign-in and sign-up use email and password, validate on blur and return users to their previous page.

## 6. Mock Data Strategy

| File | Contents |
|---|---|
| `mock-games.ts` | 5 games: Pokémon, Magic, Yu-Gi-Oh!, One Piece, Lorcana |
| `mock-sets.ts` | 3 sets per game |
| `mock-products.ts` | 200 cards, 20 sealed products |
| `mock-prices.ts` | Generated history by condition and grade, 5 years |
| `mock-portfolios.ts` | 3 portfolios, 60 holdings |
| `mock-collectors.ts` | 8 public profiles |
| `mock-rates.ts` | Static rates: USD, VND, EUR, JPY, GBP, CAD, AUD |

Relationships: game → sets → products → price points; collector → portfolios → holdings → products. Use a seeded generator so values stay stable across reloads. Persist user changes in LocalStorage. Include a few products with missing images, prices or history.

Services: `searchProducts`, `getProduct`, `getPriceHistory`, `getSets`, `addHolding`, `updateHolding`, `removeHolding`, `getPortfolioSummary`, `recogniseCard`, `evaluateTrade`, `getShowcase`, `exportCsv`. All return promises with simulated latency and an optional failure switch.

## 7. Interaction Patterns

- Bottom sheet (mobile) or dialog (desktop) for adding and editing.
- Full pages for product, set and profile.
- Toasts for success, with Undo for removals.
- Confirmation for bulk delete, portfolio delete and applying a trade.
- Currency changes update all values instantly.
- Chart hover or touch shows date and price.
- Gains and losses use an arrow and sign, not colour alone.

## 8. Edge Cases and Error Handling

- Skeletons while loading; after 10 seconds show Retry.
- Offline: banner, cached data readable, changes disabled.
- Forms: inline errors and submit disabled while saving.
- Values: never treat unknown price as zero; label totals "excludes N unpriced items".
- Divide-by-zero gain (zero cost) displays "—" for percent.
- LocalStorage full or unavailable: warn that changes will not persist.
- Protected route as guest: redirect to sign-in, then back.
- Show "Prices are sample data" throughout the prototype.

## 9. Performance and UX

Infinite scroll for search and set grids; virtualise long holding lists; lazy-load images and charts; apply optimistic updates with rollback; restore scroll on Back; meet keyboard and screen-reader basics.

## 10. Implementation Checklist

Build one phase at a time and test before moving on.

### Phase 1: Foundation
- [ ] Layout, routes, navigation
- [ ] Mock data and services
- [ ] Mock authentication

### Phase 2: Core collection
- [ ] Explore, search, filters
- [ ] Product detail and price charts
- [ ] Add/edit holdings
- [ ] Portfolio dashboard

### Phase 3: Tracking
- [ ] Sets and completion
- [ ] Watchlist and targets
- [ ] Currency, export, settings

### Phase 4: Advanced
- [ ] Scanner (mock recognition)
- [ ] Trade analyzer
- [ ] Showcase and following
- [ ] Notifications and command palette

### Every page
- [ ] Loading, empty and error states
- [ ] Mobile layout
- [ ] Accessibility check
