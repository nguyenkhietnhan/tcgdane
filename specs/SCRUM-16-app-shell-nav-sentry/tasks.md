---

description: "Task list for SCRUM-16: app shell, navigation and error monitoring"
---

# Tasks: App Shell, Navigation and Error Monitoring

**Input**: Design documents from `/specs/SCRUM-16-app-shell-nav-sentry/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md),
[data-model.md](data-model.md), [contracts/ui-shell.md](contracts/ui-shell.md),
[quickstart.md](quickstart.md)

**Tests**: Included, as planned in research R9. Write each test before the code it covers and see it
fail. Layout and keyboard behaviour are checked by hand.

**Branch**: all work on `tickets/SCRUM-16`. Commit messages: `SCRUM-16: what changed`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: US1, US2 or US3 from spec.md
- **(owner)**: needs the owner's Sentry or Vercel account

---

## Phase 1: Setup

- [X] T001 In `vitest.config.ts`, widen `test.include` to `tests/**/*.test.{ts,tsx}` and confirm `npm test` still passes

---

## Phase 2: Foundational

**Purpose**: the empty state, which User Story 1's pages need and User Story 3 reuses.

- [X] T002 Write a failing test in `tests/empty-state.test.tsx` that renders `EmptyState` with `react-dom/server` and checks the title, and the message only when given
- [X] T003 Create `src/components/states/EmptyState.tsx` and `src/components/states/states.module.css`, with the props in `contracts/ui-shell.md` (Shared states)

**Checkpoint**: `npm test` passes.

---

## Phase 3: User Story 1 - Move around the app from any page (Priority: P1) 🎯 MVP

**Goal**: the same top bar on every page, linking to Explore, Sets and Portfolio, on phone and desktop.

**Independent Test**: quickstart scenarios 2 and 3.

### Tests for User Story 1

- [X] T004 [P] [US1] Write failing tests in `tests/nav.test.ts` for the three sections and the current-section rule (`data-model.md` `Navigation section.label`, `Navigation section.href`), including `/`, a sub-path such as `/sets/base` and a look-alike such as `/setsx`
- [X] T005 [P] [US1] Write failing tests in `tests/top-bar.test.tsx` that render `TopBar` with `react-dom/server`, mocking `usePathname` from `next/navigation`, and check every control, accessible name and attribute in `contracts/ui-shell.md` (Top bar)

### Implementation for User Story 1

- [X] T006 [US1] Create `src/lib/nav.ts` exporting the sections (`data-model.md` `Navigation section.label`, `Navigation section.href`) and a function that says whether a section is current for a path
- [X] T007 [US1] Create `src/components/shell/NavLinks.tsx`, a client component that sets `aria-current="page"` on the current section using `usePathname`
- [X] T008 [P] [US1] Create `src/components/shell/AccountMenu.tsx`, a client component: "Account" button with `aria-expanded`, panel with an `aria-disabled` "Sign in" item and "Coming soon" hint, closes on Escape and returns focus to the button
- [X] T009 [US1] Create `src/components/shell/TopBar.tsx` and `src/components/shell/shell.module.css`: site name, `NavLinks` inside `Suspense` with unmarked links as fallback (research R7), search, currency `select` and `AccountMenu`, in the order and with the behaviour in `contracts/ui-shell.md`
- [X] T010 [US1] Create `src/components/shell/MobileMenu.tsx`, a client component with a "Menu" button (`aria-expanded`, closes on Escape and on link selection), and use it in `src/components/shell/TopBar.tsx` so that below 768 px everything after the site name sits behind it, without rendering the controls twice
- [X] T011 [US1] Render `TopBar` above `{children}` in `src/app/layout.tsx`
- [X] T012 [P] [US1] Create `src/app/explore/page.tsx` using `EmptyState`, with a page title and a message that the content is not available yet
- [X] T013 [P] [US1] Create `src/app/sets/page.tsx` in the same way
- [X] T014 [P] [US1] Create `src/app/portfolio/page.tsx` in the same way
- [X] T015 [US1] In `src/app/globals.css`, add a visible `:focus-visible` style and remove `overflow-x: hidden` from `html, body` so that sideways overflow cannot be hidden
- [X] T016 [US1] Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`, then quickstart scenarios 2 and 3 at 360 px and 1280 px using `specs/SCRUM-16-app-shell-nav-sentry/quickstart.md`; fix what fails

**Checkpoint**: navigation works and can be merged without monitoring.

---

## Phase 4: User Story 2 - The owner sees errors that users hit (Priority: P2)

**Goal**: browser and server errors reach Sentry, labelled by environment, with no personal data.

**Independent Test**: quickstart scenarios 1, 5 and 6.

### Implementation for User Story 2

- [X] T017 [US2] Install `@sentry/nextjs@^11` (updates `package.json`) and wrap the config in `next.config.ts` with `withSentryConfig` from `@sentry/nextjs/config`; run `npm run build` before doing anything else. If it fails because of `cacheComponents`, follow research R3 and ask the owner before turning that setting off
- [X] T018 [US2] Write failing tests in `tests/monitoring.test.ts` for the shared options: disabled without a DSN, environment defaults to `development` (`data-model.md` `Error report.environment`), data collection off and `event.user` removed (`data-model.md` `Error report.user, email, IP address`, `Error report.cookies, headers, bodies, query parameters`), error and stack trace kept (`Error report.error and stack trace`)
- [X] T019 [US2] Create `src/lib/monitoring.ts` with the shared `Sentry.init` options that satisfy T018 (research R4 and R5); no tracing or replay. Check the `dataCollection` field names against the installed SDK types
- [X] T020 [P] [US2] Create `src/instrumentation-client.ts` that initialises Sentry with the shared options
- [X] T021 [P] [US2] Create `src/sentry.server.config.ts` and `src/sentry.edge.config.ts` that initialise Sentry with the shared options
- [X] T022 [US2] Create `src/instrumentation.ts` that imports the matching config in `register()` and exports `onRequestError = Sentry.captureRequestError`
- [X] T023 [P] [US2] Create `src/app/global-error.tsx`: a client component with its own `html lang="en"` and `body`, reporting with `Sentry.captureException`, showing a generic message and a "Try again" button that calls `retry`
- [X] T024 [US2] In `next.config.ts`, set `env.NEXT_PUBLIC_APP_ENV` from `VERCEL_ENV` (default `development`) and upload source maps only when `SENTRY_AUTH_TOKEN`, `SENTRY_ORG` and `SENTRY_PROJECT` are all set; check the option names against the installed SDK types and turn build telemetry off
- [X] T025 [P] [US2] Add the four names from `contracts/ui-shell.md` (Environment variables), without values, to `.env.example`
- [X] T026 [US2] Run quickstart scenario 1 with no Sentry variables set (lint, typecheck, test, build all pass), as described in `specs/SCRUM-16-app-shell-nav-sentry/quickstart.md`
- [X] T027 [US2] (owner) Create a free Sentry Next.js project, turn on "Prevent Storing of IP Addresses", and add `NEXT_PUBLIC_SENTRY_DSN` (and optionally the three source map variables) in the Vercel project settings for Preview and Production, per `specs/SCRUM-16-app-shell-nav-sentry/quickstart.md` (Prerequisites)
- [X] T028 [US2] Commit temporary `src/app/sentry-test/page.tsx` (button that throws in the browser) and `src/app/api/sentry-test/route.ts` (`await connection()`, then throw), and push `tickets/SCRUM-16`
- [X] T029 [US2] (owner) Trigger both errors on the preview and confirm in Sentry, within 5 minutes, two issues with environment `preview` and no user, IP, cookies or headers (quickstart scenario 5 in `specs/SCRUM-16-app-shell-nav-sentry/quickstart.md`)
- [X] T030 [US2] Remove `src/app/sentry-test/page.tsx` and `src/app/api/sentry-test/route.ts` in a follow-up commit

**Checkpoint**: both kinds of error are proven on the preview and the test code is gone.

---

## Phase 5: User Story 3 - Waiting, empty and failed screens look consistent (Priority: P3)

**Goal**: shared loading and error states and a not-found page, all keeping the top bar.

**Independent Test**: quickstart scenario 4.

### Tests for User Story 3

- [X] T031 [P] [US3] Write failing tests in `tests/states.test.tsx` for `Loading` and `ErrorState`: default text, roles, the "Try again" button only when `onRetry` is given (`contracts/ui-shell.md`, Shared states)

### Implementation for User Story 3

- [X] T032 [P] [US3] Create `src/components/states/Loading.tsx`, styled in `src/components/states/states.module.css`
- [X] T033 [P] [US3] Create `src/components/states/ErrorState.tsx`
- [X] T034 [US3] Create `src/app/loading.tsx` using `Loading`
- [X] T035 [US3] Create `src/app/error.tsx`, a client component using `ErrorState` with `onRetry` set to the `retry` prop; show no error details
- [X] T036 [P] [US3] Create `src/app/not-found.tsx` using `EmptyState` with a "Page not found" title and a link to `/explore`
- [X] T037 [US3] Run `npm test` and quickstart scenario 4 (open `/nope`) from `specs/SCRUM-16-app-shell-nav-sentry/quickstart.md`

**Checkpoint**: all three stories work.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T038 Report errors caught by the page boundary: call `Sentry.captureException` in a `useEffect` in `src/app/error.tsx` (research R6; needs US2 and US3), and use `ErrorState` in `src/app/global-error.tsx`
- [X] T039 [P] Update `README.md` with the Sentry setup and environment variables
- [ ] T040 Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` (scripts in `package.json`), push, and open one pull request from `tickets/SCRUM-16`; merge only when checks are green and the preview passes quickstart scenarios 2 to 4
- [ ] T041 (owner) After merge, run quickstart scenario 6 on production, then tick T030 in `specs/SCRUM-13-repo-ci-cd-hosting/tasks.md` if this check satisfies it
- [ ] T042 When the story is Done, update its status in both `planning/tcgdane-sprint-plan.md` and `planning/tcgdane-backlog.csv`

---

## Dependencies & Execution Order

```text
Setup (T001) → Foundational (T002-T003) ─┬─> US1 (T004-T016) ─┐
                                          ├─> US2 (T017-T030) ─┼─> Polish (T038-T042)
                                          └─> US3 (T031-T037) ─┘
```

- US1, US2 and US3 are independent of each other once Phase 2 is done.
- Within US1: T004 before T006; T005 before T007-T010; T006 → T007 → T009 → T010 → T011.
  T008 comes before T009.
- Within US2: T017 first; T018 → T019 → T020-T022; T027 before T029; T028 → T029 → T030.
  T024 edits the same file as T017.
- Within US3: T031 before T032 and T033; T032 before T034; T033 before T035.
- T038 needs T023, T033 and T035.

## Parallel Examples

- **US1**: T004 and T005 together; later T012, T013 and T014 together.
- **US2**: T020, T021, T023 and T025 together, after T019.
- **US3**: T032, T033 and T036 together.

## Implementation Strategy

1. **MVP**: Phases 1 to 3. Navigation can ship alone.
2. Add US2. It needs the owner for T027, T029 and T041, so ask for T027 early.
3. Add US3, then Polish.

If waiting for the Sentry project, do US3 before finishing US2. The ticket is not Done until all
three stories are, and SCRUM-13 is waiting on the Sentry check.
