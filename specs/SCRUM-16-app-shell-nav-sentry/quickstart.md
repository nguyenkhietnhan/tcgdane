# Quickstart: Validating SCRUM-16

Expected behaviour is defined in [contracts/ui-shell.md](contracts/ui-shell.md).

## Prerequisites

- Node.js 24, `npm ci`
- For scenario 5: a free Sentry project (platform Next.js) with "Prevent Storing of IP Addresses"
  on. Put `NEXT_PUBLIC_SENTRY_DSN` in the Vercel project for Preview and Production; the three
  source map variables are optional.

## 1. Checks pass without any Sentry setup (FR-015)

```powershell
npm run lint; npm run typecheck; npm test; npm run build
```

Expected: all pass with no Sentry variables set.

## 2. Navigation (User Story 1)

Run `npm run dev`. From `/`, select Explore, Sets and Portfolio.
Expected: each opens an empty state, the top bar stays, the current link is marked.

## 3. Phone and keyboard

- At 360 px and 1280 px wide: no sideways scroll; at 360 px the "Menu" button reveals every item.
- With the keyboard only: Tab reaches every control with visible focus; Enter opens each menu and
  Escape closes it.

## 4. Shared states (User Story 3)

- Open `/nope`: not-found page with a link to Explore.
- The empty state is visible on `/explore`.
- Loading and error states are covered by `npm test`; the error page is also seen in scenario 5.

## 5. Error capture on the preview (User Story 2)

1. Commit a temporary page that throws in the browser on a button press, and a temporary route
   handler that throws on the server. Push to `tickets/SCRUM-16`.
2. Open both on the preview deployment.
3. Expected within 5 minutes: two issues in Sentry, environment `preview`, with no user, IP,
   cookies or headers.
4. Remove the temporary files in a follow-up commit.

## 6. After merge

On the production site, run in the browser console:

```js
setTimeout(() => { throw new Error("SCRUM-16 production check") })
```

Expected: one issue with environment `production`. Resolve it in Sentry, then record the result for
SCRUM-13 (T030).
