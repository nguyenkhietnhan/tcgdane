# Contract: UI Shell

What later stories can rely on.

## Routes

| Path | Shows | Replaced by |
|---|---|---|
| `/` | Existing home page, now under the top bar | later |
| `/explore` | Empty state | catalog (E2) |
| `/sets` | Empty state | catalog (E2) |
| `/portfolio` | Empty state | portfolio epic |
| any unknown path | Not-found page with a link to `/explore` | stays |

## Top bar

In order: site name (links to `/`), Explore, Sets, Portfolio, search, currency, account menu. Below
768 px, everything after the site name sits behind a button labelled "Menu".

| Control | Accessible name | Behaviour now | Owner of real behaviour |
|---|---|---|---|
| Section links | their text; current one has `aria-current="page"` | navigate | this feature |
| Search | "Search" | focusable, `aria-disabled`, read-only, hint "Search is coming soon" | E2 |
| Currency | "Currency" | `select` with the single option USD | P-03 |
| Account menu | "Account" | opens a panel with "Sign in", `aria-disabled`, hint "Coming soon" | A-01 |

Menus expose `aria-expanded`, close on Escape (focus returns to their button) and close when a link
is selected.

## Shared states (`src/components/states/`)

| Component | Props | Notes |
|---|---|---|
| `Loading` | `label?` (default "Loading…") | `role="status"` |
| `EmptyState` | `title`, `message?` | |
| `ErrorState` | `title?` (default "Something went wrong"), `message?`, `onRetry?` | `role="alert"`; "Try again" button only when `onRetry` is given; never shows error details |

## Environment variables

| Name | Needed for | If unset |
|---|---|---|
| `NEXT_PUBLIC_SENTRY_DSN` | sending errors | nothing is sent |
| `SENTRY_AUTH_TOKEN` | source map upload at build | upload skipped |
| `SENTRY_ORG` | source map upload | upload skipped |
| `SENTRY_PROJECT` | source map upload | upload skipped |
