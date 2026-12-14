# Research: Sets browsing (C-03)

## Decision 1: Order and count in database functions

- **Decision**: two functions, `list_sets(page_size, page_offset)` and `list_set_cards(set_code, page_size, page_offset)`, each returning a `total_count` column next to the rows.
- **Rationale**: natural card-number order (2 before 10, `TG01` after plain numbers) and "count of cards per set" are awkward through the table API; one call gives both rows and total for the page controls. Same pattern as `search_cards` (C-02).
- **Alternatives**: sort in the app (needs all cards loaded, defeats paging); a generated sort-key column (schema change for one ticket).

## Decision 2: Natural number order

- **Decision**: order by the leading non-digit prefix, then the first run of digits as a number, then the full text. Cards without a number go last.
- **Rationale**: `1, 2, 10, 11` come right; promo prefixes group together. Needs no new column.

## Decision 3: Numbered pages in the address

- **Decision**: `?page=N`, 24 per page, for both lists (clarified 2026-12-14). Page 1 has no parameter in links.
- **Rationale**: shareable, testable, works without JavaScript, matches the ticket's "pagination".
- **Alternatives**: infinite scroll (needs client code, no stable address, harder to test).

## Decision 4: Bad pages

- **Decision**: `page` must match `^[1-9][0-9]*$` (and be at most 10,000); otherwise `notFound()`. A valid page past the end (no rows, page above 1) also gives `notFound()`. Page 1 with no rows shows the empty state.

## Decision 5: Cards only

- **Decision**: `list_set_cards` filters `type = 'card'`; the set's card count in `list_sets` counts cards only.

## Decision 6: Errors

- **Decision**: a failed read throws; the route's `error.tsx` (existing) shows a retry and reports to Sentry. No query text or user data is sent.

## Decision 7: Next.js 16 rendering

- **Decision**: the page component reads `searchParams` and `params` inside a Suspense boundary with the shared `Loading` fallback; data calls run in a child async component. Details are confirmed against `node_modules/next/dist/docs/` while implementing.
