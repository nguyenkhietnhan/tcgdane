# Design reference: hobbyai.com

Measured 2026-12-19 on desktop, 1440px wide, light theme, signed in. Companion to `planning/hobbyai-gap-analysis.md`.

**Use:** a guide for layout and behaviour. We write our own code. Do not copy their source, logo, name, wording or images.

**Not measured:** mobile and tablet (the browser window would not shrink), dark theme, hover and focus states, the list view, loading states.

## 1. Tokens

| Token | Value |
|---|---|
| Font | Inter; weights 400, 510, 590 |
| Type scale | 12, 13, 14 (base), 15, 16, 20, 24, 30px |
| Text primary / secondary / muted | `#18191B` / `#3D4046` / `#5A5D63` |
| Page background | `#F4F4F1` |
| Panel and controls | `#FFFFFF` |
| Selected / soft fill | `#ECEBE7` |
| Control border | `#DDDBD5` |
| Panel border | `#ECEBE7` |
| Primary | `#2B5BD7` |
| Radius | 6px controls, 10px choice tiles, 12px panels, full pills |
| Gain / loss | green with ▲ / red with ▼, and a signed percent |

## 2. Shell

- Sidebar 244px wide, page background, no border.
- Sidebar row: 30px high, 14px weight 510, padding 0 8px, gap 8px, radius 6px; the current row has a soft fill.
- Content panel: white, 1px `#ECEBE7` border, radius 12px, 8px from the top.
- Panel header about 48px: breadcrumb on the left; search (about 288px), assistant and settings buttons on the right.
- Page padding: 16px top, 24px sides, 48px bottom.

Sidebar order: Home, My collections, Community, Alerts, then categories. For us: Home, Explore, Sets, Portfolio, Watchlist.

## 3. Components

| Component | Spec |
|---|---|
| Section tabs (pills) | 32px high, padding 0 14px, 13px, 1px border; current: soft fill, weight 590, no border |
| Filter button | 32px high, 13px weight 510, white, 1px border, radius 6px |
| Large search (home) | 480x44px, 15px, soft background, radius 6px, icon inside, separate Search button |
| Card grid | 6 columns at 1440px; gap 28px rows, 18px columns |
| Card tile | 172px wide: image 172x240; name 13px 590 with number 12px muted on the right; "set · language · rarity" 12px; price 14px 590 with change 12px; `+` on the right |
| Printing tile | 214x82px, padding 10px 12px, 1px border, radius 10px; name, language, price; selected has a primary border |
| Price box | 400px wide, soft background, radius 12px, padding 24px: label 13px, large price, 24h change, source and update date, primary button, alert button, more button |
| Data table | 40px header row, 12px weight 590, rows separated by lines |
| Empty state | icon in a soft square, 16px 590 title, one sentence, primary button |
| Dialog | centred, about 420px, title and close button, fields with labels, Cancel and primary at the bottom right |
| Segmented control | chart ranges, grid/list, one game/any game |

## 4. Page layouts

- **Home:** greeting (24px 590); large search; "Popular" chips; collections table (Collection, Items, Market value, Unrealized P/L, Visibility); category tabs; "Recommended Cards" grid with "View all".
- **Cards:** section pills; filter row (name or number, Set, Rarity, "Has market price"), result count, sort, grid/list; card grid.
- **Card detail:** three columns: image (216x302), title (30px) with printing tiles in two columns, price box. Below: price history (1W, 1M, 3M, All), tabs Prices / Sales / Population, "Buy or compare" links on the right.
- **Sets:** list of eras with counts on the left; sets grouped by era as logo tiles with name, code, card count, release date.
- **Set detail:** logo, era, name, code and release date; tabs Cards / Sealed products / Grading Report; card grid.
- **Trending:** filters (language, cards or sealed, rising or falling, 24h/7d/30d); ranked table with price, earlier price, change.
- **My collections:** title and one-line description, "New list" and "New collection"; collections table; lists table (includes Watchlist).

## 5. Tech stack (seen from the browser)

| Layer | Evidence | Conclusion |
|---|---|---|
| Server rendering | `csrf-param` meta, `x-runtime` header, `/assets/` links | Ruby on Rails (inferred, high confidence) |
| Navigation | `window.Turbo`, `turbo-frame`, `data-turbo-track` | Hotwire Turbo (observed) |
| Interactivity | `data-controller`, `data-action` | Stimulus (observed) |
| Build | `/vite/assets/application-*.js` | Vite (observed) |
| CSS | Tailwind-style full-radius value | Probably Tailwind (weak inference) |
| CDN and protection | `server: cloudflare`, HTTP/3, bot check | Cloudflare (observed) |
| Images | served from `media.hobbyai.com` | Own image host (observed) |

Database and hosting behind Cloudflare are not visible from the browser.

## 6. Speed: one sample each, same machine

| Measure | Time |
|---|---|
| hobbyai cards page: first byte / DOM ready | 479ms / 668ms |
| TCG Dane set page: first byte / full response | 240ms / 2,990ms |
| TCG Dane `/api/search` (charizard, pikachu, mew) | 4,259ms, 2,235ms, 2,805ms |

The speed does not come from Rails itself. We keep Next.js. The likely levers, none verified yet:

1. No Vercel function region is set (`apps/web/vercel.json`). If functions run far from the Supabase database, every query pays the distance. Check both regions first.
2. Time `search_cards` and the price reads in the database (`npm run time:search`).
3. Cache catalog pages and search results; prices change once a day.
4. Keep the old page visible during navigation and show skeletons.
5. Serve card images at the displayed size, with lazy loading below the fold.
