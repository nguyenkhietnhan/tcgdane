# Tasks: Tidy the SCRUM-24 card page Playwright tests

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [quickstart.md](quickstart.md)

## Phase 1: Setup

- [x] T001 Add `pricesSection` (`main.getByRole("region", { name: "Prices" })`) to the card page object in e2e/web/pages/card.page.ts

## Phase 2: User Story 1 - Invalid card addresses are always checked (P1)

**Independent test**: run TC-006 without seed variables; the invalid-address test passes, the unknown-id test is skipped.

- [x] T002 [US1] Split e2e/web/tickets/SCRUM-24/TC-006_invalid-or-unknown-id.spec.ts into two tests named `SCRUM-24 TC-006 ...`: steps 1-2 (`/cards/abc`, `/cards/0`) with no skip, step 3 (unknown id) with `test.skip(!seedConfigured, ...)` inside the test; remove the file-level skip

## Phase 3: User Story 2 - Prices test rejects any price figure (P2)

- [x] T003 [US2] In e2e/web/regression/card-detail/card-page.spec.ts TC-004, replace the whole-page `$` check by assertions on `card.pricesSection`: placeholder shown, no `$`, no `USD`, no `VND`, no digit (`/\d/`)

## Phase 4: User Story 3 - The suite documents its choices (P3)

- [x] T004 [P] [US3] Add a comment in e2e/web/tickets/SCRUM-24/TC-005_missing-card-fields.spec.ts above step 3 saying the case allows "omitted or a dash" and the test accepts only omission
- [x] T005 [P] [US3] Add one line to e2e/web/CLAUDE.md that the card page tests reuse `helpers/browse-seed.ts` with `variants` and `ids`

## Phase 5: Polish

- [x] T006 Run `npm run typecheck -w @tcgdane/e2e-web` and `npm run lint`; run the TC-006 spec without seed variables and confirm 1 passes and 1 skips

## Dependencies

T001 before T003. T002, T004, T005 are independent. T006 last.
