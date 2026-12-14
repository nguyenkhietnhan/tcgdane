# Tasks: Show the set name in the browser tab title

**Input**: Design documents from `/specs/SCRUM-51-set-name-in-tab-title/`
**Prerequisites**: plan.md, spec.md, research.md

Tests are included: the ticket asks for a test. Paths are from the repository root.

## Phase 1: User Story 1 - Tell set tabs apart (Priority: P1)

**Goal**: The tab title of an existing set is "<Set name> | TCG Dane".

**Independent Test**: `npm test -- tests/browse/set-metadata.test.ts`; open a set page and read the tab.

- [x] T001 [US1] In `apps/web/src/app/sets/[code]/page.tsx`, replace `export const metadata` with `export async function generateMetadata({ params }: Props): Promise<Metadata>` that awaits `params`, calls `getSet(code).catch(() => null)` and returns `${set.name} | ${SITE_TITLE}` for a found set (same shape as `apps/web/src/app/cards/[id]/page.tsx`)
- [x] T002 [US1] Create `apps/web/tests/browse/set-metadata.test.ts` (Vitest, mock `@/lib/browse/queries`): a found set gives "<Set name> | TCG Dane", a name with "&" is unchanged, and the title does not depend on `searchParams`

## Phase 2: User Story 2 - Unknown set keeps working (Priority: P2)

**Goal**: An unknown code or a failing lookup gives "Set | TCG Dane" and does not break the page.

**Independent Test**: the same test file; open `/sets/no-such-set`.

- [x] T003 [US2] In `apps/web/src/app/sets/[code]/page.tsx`, make `generateMetadata` return `Set | ${SITE_TITLE}` when `getSet` returns null or throws; leave `Content` unchanged so `notFound()` and the error boundary behave as before
- [x] T004 [US2] In `apps/web/tests/browse/set-metadata.test.ts`, add cases for `getSet` returning null and for `getSet` rejecting (both give "Set | TCG Dane", no throw)

## Phase 3: Polish

- [x] T005 Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` from the repository root and fix what they report (the build checks `cacheComponents` accepts `generateMetadata` here)

## Dependencies

T001 → T003 (same file); T002 → T004 (same file); T001 before T002; T005 last. T002 can start once T001 exists. Little parallel work: both stories touch the same two files.

## Implementation strategy

Do T001 to T004 in order (about an hour), then T005. MVP is User Story 1; User Story 2 is a few lines more.
