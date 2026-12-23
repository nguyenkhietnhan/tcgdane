# Implementation Plan: Card page redesign (SCRUM-138)

Next.js 16, React 19, TypeScript, Tailwind tokens (SCRUM-134). No new dependency, no migration.

Constitution check: pass (public data as visitor, adding through the existing action under RLS, money rules unchanged, tests with the change).

- `lib/browse/history.ts`: card ranges 1W, 1M, 3M, All beside the dashboard's `RANGES`; keep every recorded run date for All.
- `lib/browse/card.ts`: each variant also carries the chosen source's name.
- `components/browse/CardDetail.tsx` (server) formats, `CardView.tsx` (client) holds the chosen printing: tiles, price box, chart.
- `components/browse/PriceChart.tsx`: one printing, segmented ranges, hover and keyboard readout.
- `components/portfolio/AddHolding.tsx` + `AddToPortfolio.tsx`: button and dialog around the existing form, preset to the chosen printing.
- Vitest updated; card page browser specs and page objects updated.
