# Tasks: Sets browsing (C-03)

**Input**: `specs/SCRUM-23-sets-browsing/` (spec.md, plan.md, research.md, data-model.md, contracts/pages.md, quickstart.md)

Paths are from the repository root. Tests are included: the Definition of Done asks for them. Playwright specs come later in the run (test cases in `planning/testcases/SCRUM-23_TestCases.md`).

## Phase 1: Setup

- [x] T001 Read the Next.js 16 guide in `apps/web/node_modules/next/dist/docs/` (or the root `node_modules`) for `cacheComponents`, dynamic `params` and `searchParams` and Suspense, and note the pattern used by `apps/web/src/app/portfolio/page.tsx` before writing pages.

## Phase 2: Foundational (blocks all stories)

- [x] T002 Create migration `supabase/migrations/<timestamp>_browse_sets.sql` (via `npx supabase migration new browse_sets`) with `public.list_sets(page_size, page_offset)` and `public.list_set_cards(set_code, page_size, page_offset)` as in data-model.md (`card_set.release_date`, `card_set.code`, `product.type`, `product.number`): `security invoker`, `set search_path = ''`, revoke from public, grant to `anon`, `authenticated`, `service_role`, natural number order, `total_count` column.
- [x] T003 [P] Write pgTAP test `supabase/tests/database/browse_sets.test.sql`: set order (newest first, null date last, name tie-break), card count excludes sealed, natural number order (1, 2, 10, 11, then prefixed, null last), `total_count`, unknown code returns no rows, `anon` can call both. Clear any rows the sign-up trigger or other tests leave; add to `access_coverage` lists only if the test requires it.
- [x] T004 [P] Create `apps/web/src/lib/browse/pagination.ts`: `PAGE_SIZE = 24`, `parsePage(value)` (accepts `^[1-9][0-9]*$` up to 10,000, otherwise `null`; missing means 1), `totalPages(total)`, `pageHref(base, page)` (page 1 has no parameter).
- [x] T005 [P] Write `apps/web/tests/browse/pagination.test.ts`: valid and invalid pages (`0`, `-1`, `abc`, `1.5`, `01`, empty, array value, `10001`), `totalPages` at 0, 24, 25, `pageHref`.
- [x] T006 Create `apps/web/src/lib/browse/queries.ts` (server only): `listSets(page)`, `getSet(code)` (`card_set` row or null, using `card_set.code`), `listSetCards(code, page)`; each maps database rows to typed objects (`release_date`, `number`, `rarity`, `image_url` may be null) and throws on a database error.
- [x] T007 [P] Create `apps/web/src/components/browse/Pagination.tsx` (previous and next links with `rel`, "Page N of M" text, nothing rendered for one page) and `apps/web/src/components/browse/browse.module.css`.
- [x] T008 [P] Write `apps/web/tests/browse/Pagination.test.tsx` (`renderToStaticMarkup`): no previous on page 1, no next on the last page, nothing for a single page, hrefs keep the base path.

## Phase 3: User Story 1 - See all sets, newest first (P1)

**Goal**: `/sets` lists sets newest first, 24 per page. **Independent test**: open `/sets` with a few sets imported.

- [x] T009 [P] [US1] Create `apps/web/src/components/browse/SetList.tsx`: each set shows name, release date (omitted when `card_set.release_date` is null) and card count, linking to `/sets/<code>`.
- [x] T010 [P] [US1] Write `apps/web/tests/browse/SetList.test.tsx`: link target, date shown and omitted, card count text.
- [x] T011 [US1] Replace the placeholder in `apps/web/src/app/sets/page.tsx`: read `searchParams`, validate with `parsePage` (`notFound()` when invalid), call `listSets`, show `SetList` and `Pagination`; empty catalog on page 1 shows `EmptyState`; page above 1 with no rows calls `notFound()`; wrap in Suspense with `Loading`. Keep the page title metadata.

## Phase 4: User Story 2 - See the cards of a set (P1)

**Goal**: `/sets/[code]` lists the set's cards. **Independent test**: open a set from `/sets`.

- [x] T012 [P] [US2] Create `apps/web/src/components/browse/CardGrid.tsx`: tile with image (placeholder when `product.image_url` is null), name, number and rarity (blank when null), linking to `/cards/<id>`.
- [x] T013 [P] [US2] Write `apps/web/tests/browse/CardGrid.test.tsx`: link target, missing image, number and rarity do not break the markup.
- [x] T014 [US2] Create `apps/web/src/app/sets/[code]/page.tsx`: `getSet` (`notFound()` if null), validate page, `listSetCards`, show set name, release date, `CardGrid`; set with no cards on page 1 shows `EmptyState`; set metadata title from the set name; Suspense with `Loading`.

## Phase 5: User Story 3 - Move through long lists (P1)

**Goal**: paging works on both pages, with shareable addresses and not-found for bad pages. **Independent test**: a set with more than 24 cards.

- [x] T015 [US3] Wire `Pagination` into `apps/web/src/app/sets/[code]/page.tsx` with `?page=` links and `notFound()` for a valid page past the end (no rows, page above 1); confirm the same on `apps/web/src/app/sets/page.tsx`.
- [x] T016 [US3] Make read failures show the existing error boundary (`apps/web/src/app/error.tsx`) with retry: verify `listSets` and `listSetCards` throw, and that the boundary reports to Sentry without the page parameter or user data.

## Phase 6: Polish

- [x] T017 [P] Update `apps/web/CLAUDE.md` (Current code: set browsing C-03, routes, functions, page rules) and the repository `CLAUDE.md` repository-state line if it lists features.
- [x] T018 Run `npm run lint`, `npm run typecheck`, `npm test`, and, if Docker is available, `npx supabase db reset` and `npx supabase test db`; fix what fails.
- [ ] T019 Walk through `specs/SCRUM-23-sets-browsing/quickstart.md` steps 3 to 5 against a local database if one is available; otherwise note it as not done in the pull request.

## Dependencies

- T001 first. T002 before T003, T006. T004 before T005, T006, T007, T011, T014.
- US1 (T009 to T011) needs T002, T004, T006, T007. US2 (T012 to T014) needs the same. US3 (T015, T016) needs T011 and T014.
- Parallel: T003, T004, T005, T007 and T008 after T002 where noted; T009, T010, T012, T013 together.

## Implementation strategy

Foundation first (database functions, page helper, queries, pagination component), then `/sets`, then `/sets/[code]`, then paging details and errors. MVP is US1 plus US2 with paging, since the ticket needs all three.
