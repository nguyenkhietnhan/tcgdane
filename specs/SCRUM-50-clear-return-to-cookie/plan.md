# Implementation Plan: Clear the return-to cookie when sign-up or sign-in has no return path

**Branch**: `tickets/SCRUM-50` | **Date**: 2026-12-14 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/SCRUM-50-clear-return-to-cookie/spec.md`

## Summary

Two server actions leave a stale `return-to` cookie behind. The sign-up action deletes it on a successful sign-up with no valid `next` (the `else` of the existing `if (next)`). The sign-in action deletes it after a successful sign-in, before `redirect()`. Failure paths do not touch it. Vitest tests cover each case.

## Technical Context

**Language/Version**: TypeScript, Node.js 24, Next.js (App Router, server actions)

**Primary Dependencies**: `next/headers` `cookies()`; existing `RETURN_COOKIE` from `@/lib/return-path`

**Storage**: N/A (browser cookie only)

**Testing**: Vitest (`apps/web/tests/sign-up-actions.test.ts`, `sign-in-actions.test.ts`), existing `confirm-route.test.ts` stays green

**Target Platform**: Web (Vercel)

**Project Type**: web application (`apps/web`)

**Performance Goals**: N/A

**Constraints**: Cookie options on delete must match the path (`/`); no new dependencies

**Scale/Scope**: two files changed, two test files extended

## Constitution Check

- Decisions table, MVP scope, data model, prices, money: not affected.
- User data isolation (VI): reduces stale per-browser state; no new data collected.
- Free tiers / simplicity (VII): no new services.
- Quality gates: lint, typecheck, tests required; unit tests added.

Result: pass, no violations. Re-checked after design: unchanged.

## Project Structure

### Documentation (this feature)

```text
specs/SCRUM-50-clear-return-to-cookie/
├── plan.md
├── research.md
├── quickstart.md
└── tasks.md
```

### Source Code (repository root)

```text
apps/web/
├── src/app/sign-up/actions.ts      # delete cookie when no valid next
├── src/app/sign-in/actions.ts      # delete cookie after successful sign-in
└── tests/
    ├── sign-up-actions.test.ts     # new cases
    └── sign-in-actions.test.ts     # add next/headers cookies mock, new cases
```

**Structure Decision**: Existing `apps/web` layout; no new files in `src`.

## Complexity Tracking

None.
