# Implementation Plan: SCRUM-143

Constitution check: pass (no data leaves without a vendor; no schema change; tests with the change).

- `lib/analytics/track.ts`: events and path cleaning.
- `components/analytics/Analytics.tsx` in the layout: page views and form searches.
- Calls in `SearchBox`, `AddCardButton`, `AddHoldingForm`, `SignUpForm`.
