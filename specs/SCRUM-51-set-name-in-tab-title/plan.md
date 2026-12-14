# Implementation Plan: Show the set name in the browser tab title

**Branch**: `tickets/SCRUM-51` | **Date**: 2026-12-14 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/SCRUM-51-set-name-in-tab-title/spec.md`

## Summary

Replace the static `metadata` of the set page with `generateMetadata`, which awaits `params`, reads the set with `getSet` (failures treated as "not found") and returns "<Set name> | TCG Dane" or "Set | TCG Dane". It follows the pattern already used on the card page. A Vitest test covers found, unknown and failing lookups; Playwright tests follow in the pipeline.

## Technical Context

**Language/Version**: TypeScript, Node.js 24, Next.js 16 (`cacheComponents` on)

**Primary Dependencies**: Next.js metadata API, existing `getSet` (`@/lib/browse/queries`), `SITE_TITLE` (`@/lib/site`)

**Storage**: N/A (reads the existing `card_set` table; no change)

**Testing**: Vitest (`apps/web/tests/browse/`), Playwright (`e2e/web`)

**Target Platform**: Web (Vercel)

**Project Type**: web-application (npm workspace, `apps/web`)

**Performance Goals**: N/A; one extra small read per set page request

**Constraints**: Must not break the not-found page; a failing lookup must not throw from metadata

**Scale/Scope**: One file changed, one test added

## Constitution Check

*GATE: passes before and after design.*

- I Decisions table: no decision touched. 
- II MVP scope: small polish of an MVP page (Sets browsing). Passes.
- III to VI (data model, prices, money, user data): not touched; the page is public and reads public data.
- VII Free tiers and simplicity: no new service or dependency. Passes.
- Quality gates: lint, type check and tests run in CI.

## Project Structure

### Documentation (this feature)

```text
specs/SCRUM-51-set-name-in-tab-title/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── tasks.md             # created by /speckit-tasks
```

No `contracts/`: no new interface is exposed.

### Source Code (repository root)

```text
apps/web/
├── src/app/sets/[code]/page.tsx        # replace `metadata` with `generateMetadata`
└── tests/browse/set-metadata.test.ts   # new Vitest test
e2e/web/                                # Playwright specs added later in the pipeline
```

**Structure Decision**: Existing web application layout; no new folders in `apps/web`.

## Complexity Tracking

No constitution violations.
