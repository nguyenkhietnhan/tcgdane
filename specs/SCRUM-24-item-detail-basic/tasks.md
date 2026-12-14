# Tasks: Item detail, basic (C-04)

**Input**: `specs/SCRUM-24-item-detail-basic/` (spec.md, plan.md, research.md, data-model.md)

## Phase 1: Foundational

- [x] T001 Read `apps/web/node_modules/next/dist/docs/` on dynamic route params under `cacheComponents`, and `apps/web/CLAUDE.md`, before writing the page
- [x] T002 Add `parseCardId` and `getCard` in `apps/web/src/lib/browse/card.ts`: one query on `product` (`type = 'card'`) embedding `card_set(code, name)` and `variant(...)`; map to the view model in data-model.md (`product.number`, `product.rarity`, `product.image_url` nullable; `variant.grade_company`/`variant.grade_value` combined into `grade`); variants sorted by finish then language; returns null when not found; throws on database error

## Phase 2: User Story 1 - See a card's details (P1)

**Independent test**: open `/cards/<id>` for an imported card; details and all variants are shown.

- [x] T003 [P] [US1] Vitest tests for `parseCardId` (valid, 0, negative, decimal, text, leading zero, too long) and the row mapping in `apps/web/tests/browse/card.test.ts`
- [x] T004 [P] [US1] Create `apps/web/src/components/browse/CardDetail.tsx` (image or neutral placeholder, name, number and rarity omitted when null, variants list with finish, language and grade, "No variants" message) and styles in `apps/web/src/components/browse/browse.module.css`
- [x] T005 [P] [US1] Vitest component tests with `renderToStaticMarkup` in `apps/web/tests/browse/CardDetail.test.tsx`
- [x] T006 [US1] Create `apps/web/src/app/cards/[id]/page.tsx`: public, Suspense with `Loading`, `notFound()` for a bad id, unknown id or sealed product, `ErrorState` and Sentry report on read failure (no personal data), `generateMetadata` with card and set names

## Phase 3: User Story 2 - Go back to the set (P1)

- [x] T007 [US2] Link the set name in `CardDetail.tsx` to `/sets/<code>` (encoded); add a test in `apps/web/tests/browse/CardDetail.test.tsx`

## Phase 4: User Story 3 - Prices placeholder (P2)

- [x] T008 [US3] Add the "Prices" section with "Prices coming soon" and no figures to `CardDetail.tsx`; add a test

## Phase 5: Polish

- [x] T009 Update `apps/web/CLAUDE.md` and the repository state line in root `CLAUDE.md` for the card page
- [x] T010 Run `npm run lint`, `npm run typecheck`, `npm test`

## Dependencies

T001 → T002 → T006. T003, T004, T005 can run in parallel after T002. T007 and T008 extend T004. T009 and T010 last.
