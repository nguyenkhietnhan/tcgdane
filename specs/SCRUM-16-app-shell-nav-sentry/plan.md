# Implementation Plan: App Shell, Navigation and Error Monitoring

**Branch**: `tickets/SCRUM-16` | **Date**: 2026-12-10 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/SCRUM-16-app-shell-nav-sentry/spec.md`

## Summary

Add a top bar to the root layout with three section links and placeholder search, currency and
account controls; add three placeholder pages and shared loading, empty, error and not-found states;
report browser and server errors to Sentry with no personal data, staying off when unconfigured.
Decisions are in [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript 5, Node.js 24

**Primary Dependencies**: Next.js 16.5.1 (App Router, `cacheComponents` on), React 19.3.1; new:
`@sentry/nextjs` 11

**Storage**: N/A

**Testing**: Vitest 5, static rendering with `react-dom/server`; manual checks for layout and keyboard

**Target Platform**: Web on Vercel, phones from 360 px and desktops

**Project Type**: Web application, single Next.js project

**Performance Goals**: None specific. Placeholder pages stay prerendered.

**Constraints**: Free tiers only; builds without Sentry variables; no personal data in error
reports; English only

**Scale/Scope**: 3 new pages, 1 top bar, 3 shared components, 1 monitoring setup (3 story points)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Result | Note |
|---|---|---|
| I. Decisions table is authoritative | Pass | No decision changed. |
| II. MVP scope discipline | Pass | English only; no social, Google or Apple sign-in; "Sign in" is a placeholder. |
| III. Variant-centric data model | N/A | No data. |
| IV. Pluggable price data | N/A | No prices. |
| V. Money and currency | Pass | Selector shows USD; no conversion or calculation. |
| VI. User data isolation | Pass | No user data; secrets in environment variables; reports carry no personal data. |
| VII. Free tiers, simplicity | Pass | Sentry free plan; one new dependency, already in the planned stack. |
| Workflow gates | Pass | CI, preview and "no new Sentry errors" covered in the quickstart. README gets the setup steps. |

**Post-design re-check**: still passes. No violations.

## Project Structure

### Documentation (this feature)

```text
specs/SCRUM-16-app-shell-nav-sentry/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/ui-shell.md
├── checklists/requirements.md
└── tasks.md              # created by /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── layout.tsx            # change: add the top bar
│   ├── globals.css           # change: focus style
│   ├── explore/page.tsx      # new
│   ├── sets/page.tsx         # new
│   ├── portfolio/page.tsx    # new
│   ├── loading.tsx           # new
│   ├── error.tsx             # new
│   ├── global-error.tsx      # new
│   └── not-found.tsx         # new
├── components/
│   ├── shell/                # new: TopBar, NavLinks, AccountMenu, CSS module
│   └── states/               # new: Loading, EmptyState, ErrorState, CSS module
├── lib/
│   ├── nav.ts                # new: sections and current-section rule
│   └── monitoring.ts         # new: shared Sentry options
├── instrumentation.ts        # new
├── instrumentation-client.ts # new
├── sentry.server.config.ts   # new
└── sentry.edge.config.ts     # new

tests/                        # new: top bar, states, nav rule, monitoring options
next.config.ts                # change: withSentryConfig, NEXT_PUBLIC_APP_ENV
vitest.config.ts              # change: include .tsx tests
.env.example                  # change: four Sentry names
README.md                     # change: Sentry setup
```

**Structure Decision**: single Next.js project, as set up by F-01.

## Implementation Order

1. Shared states, then placeholder pages and the route files (User Story 3 parts that User Story 1
   needs).
2. Top bar (User Story 1). This is shippable without Sentry.
3. Install Sentry and build immediately to check Cache Components compatibility (research R3).
4. Finish the Sentry setup, then prove capture on the preview (User Story 2).

## Risks

| Risk | Effect | Response |
|---|---|---|
| Sentry 11 fails to build with `cacheComponents` | User Story 2 delayed | Check first (step 3); see research R3. |
| No Sentry project or DSN yet | Capture cannot be proven; F-01 stays blocked | Owner creates it. Steps 1 to 3 do not need it. |
| Sprint 0 ends 2026-12-13 | Story may spill over | Navigation ships first. |
