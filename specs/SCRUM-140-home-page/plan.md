# Implementation Plan: SCRUM-140

Constitution check: pass (no schema change; collector reads through `withUser`; money through the existing rules; tests with the change).

- `app/page.tsx`: greeting, form to `/explore`, chips; totals and recommendations each behind Suspense.
- `components/home/HomeTotals.tsx`: figures from `buildDashboard`.
- Recommendations: `searchExplore` with priced, price high to low, first 12, `CardTile`.
