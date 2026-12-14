# Tasks: Text search (C-02)

**Input**: `specs/SCRUM-22-text-search/` (spec.md, plan.md, research.md, data-model.md, contracts/search-api.md, quickstart.md)

Format: `- [ ] Txxx [P?] [Story] Description with file path`. Paths from the repository root.

## Phase 1: Setup

- [X] T001 Read the Next.js 16 guides in `apps/web/node_modules/next/dist/docs/` for route handlers and client components, as `apps/web/AGENTS.md` asks (no file change)

## Phase 2: Foundational (blocks all stories)

- [X] T002 Create the migration with `npx supabase migration new search_cards` in `supabase/migrations/`: enable `unaccent`, add the immutable wrapper `search_text()`, and add `public.search_cards(q, max_results)` as in `contracts/search-api.md` (escape `%`, `_`, `\`; each word must match name, set name, set code or number; cards only; cap 20; ranking per research.md; fields per data-model.md `product.number`, `product.rarity`, `product.image_url`; grant execute to `anon`, `authenticated`, `service_role`)
- [X] T003 [P] Write pgTAP tests in `supabase/tests/database/search_cards.test.sql`: partial name, case, accent, name plus number, set name, wildcard characters match nothing special, sealed products excluded, cap of 20, null image and rarity returned, callable as `anon`
- [X] T004 [P] Create `apps/web/src/lib/search/query.ts`: `cleanQuery()` (trim, collapse spaces, cut to 64 characters) and `MIN_QUERY_LENGTH = 2`, plus Vitest tests in `apps/web/tests/search/query.test.ts`
- [X] T005 Create the route `apps/web/src/app/api/search/route.ts` per `contracts/search-api.md`: clean the query, return `{results: []}` under 2 characters, call `search_cards` with the server client from `apps/web/src/lib/supabase/server.ts`, map rows to camelCase, send failures to Sentry without the query text, `Cache-Control: no-store`; add Vitest tests in `apps/web/tests/search/route.test.ts` (success, short query, database error)

## Phase 3: User Story 1 - Find a card by typing (P1)

**Independent test**: type "pika" in the top bar and see rows with image, name, set, number, rarity.

- [X] T006 [P] [US1] Create the CSS module `apps/web/src/components/search/search.module.css` for the box, panel, rows and placeholder image
- [X] T007 [US1] Create client component `apps/web/src/components/search/SearchBox.tsx`: input with 200 ms debounce and 2-character minimum, `fetch('/api/search')` with `AbortController` and a request counter so only the latest answer is used, results panel under the box with rows (image or placeholder, name, set, number, rarity blank when null), skeleton loading rows, error state with a retry button using `apps/web/src/components/states/`, link per row to a card address placeholder, closes on Escape or outside click
- [X] T008 [US1] Replace the disabled search field and "Search is coming soon" hint in `apps/web/src/components/shell/TopBar.tsx` with `SearchBox`; update `apps/web/tests/top-bar.test.tsx` to match
- [X] T009 [P] [US1] Component tests in `apps/web/tests/search/search-box.test.tsx` with `renderToStaticMarkup`: row fields, placeholder image, blank rarity, loading rows, error with retry

## Phase 4: User Story 2 - Search stays fast (P1)

**Independent test**: `npm run time:search` prints p95 under 500 ms.

- [X] T010 [US2] Create `apps/web/scripts/time-search.ts` (Node runs `.ts` directly, relative imports with `.ts` suffix): 50 or more fixed queries, 20 runs each against `search_cards` using the service-role env variables from `.env.local`, prints catalog size, p50 and p95, exits 1 when p95 is 500 ms or more; add the `time:search` script to `apps/web/package.json` and the root `package.json`
- [ ] T011 [US2] MANUAL (no Docker or database in this environment; do before merging to main): import a few sets locally (see `quickstart.md`), run the script and note the catalog size, p50 and p95 for the pull request (if the local database is not available, say so in the PR)

## Phase 5: User Story 3 - Revisit recent searches (P2)

**Independent test**: search two terms, clear the box, see both newest first.

- [X] T012 [P] [US3] Create `apps/web/src/lib/search/recent.ts`: `loadRecent`, `addRecent`, `clearRecent` on localStorage key `tcgdane.recentSearches` (newest first, case-insensitive de-duplication, 10 at most, every access in try/catch), plus Vitest tests in `apps/web/tests/search/recent.test.ts` (including storage that throws)
- [X] T013 [US3] In `SearchBox.tsx`: with an empty or under-2-character query show the recent list (tap runs it), a "Clear" action and a short empty state; save a search only on Enter or when a result is opened
- [X] T014 [P] [US3] Component tests for the recent list, empty state and clear in `apps/web/tests/search/search-box.test.tsx`

## Phase 6: User Story 4 - Helpful answer when nothing matches (P2)

**Independent test**: "zzzzqx" shows the tip and the sets link.

- [X] T015 [US4] In `SearchBox.tsx`: for an empty result list show "Try a shorter name or check the spelling" and a link to `/sets`; add a test in `apps/web/tests/search/search-box.test.tsx`

## Phase 7: Polish

- [X] T016 [P] Document the feature in `apps/web/CLAUDE.md` (route, function, recent searches in the browser, timing script); update the "Current code" top bar line
- [X] T017 Run `npm run lint`, `npm run typecheck`, `npm test`, and `npx supabase test db` if Docker is available; fix what they report

## Dependencies

T002 → T003, T005 → T007; T004 → T005; T007 → T008, T013, T015; T010 needs T002. Stories 3 and 4 extend `SearchBox.tsx`, so do US1 first. T011 needs a local database; it is a manual task if Docker is missing.

## Parallel examples

- T003 and T004 after T002; T006 with T009; T012 with T014.

## Implementation strategy

MVP is Phase 2 plus US1. Then US2 (speed proof), US3, US4.

## Phase 8: Convergence

- [X] T018 In `apps/web/src/components/search/SearchPanel.tsx` and `SearchBox.tsx`, stop the "Browse sets" link in the no-results panel from saving the query to recent searches, and close the panel instead; add a test in `apps/web/tests/search/search-box.test.tsx` per FR-014 (contradicts)

## Review fixes (round 1)

- [X] T019 In `apps/web/src/components/search/SearchBox.tsx`, keep focus in the search box when the user presses the mouse on the results panel (`onMouseDown` with `preventDefault` on the panel wrapper), so the panel does not close before a click on a result, recent search, Clear, Try again or Browse sets in browsers that do not focus buttons on click (Safari, Firefox on macOS)
