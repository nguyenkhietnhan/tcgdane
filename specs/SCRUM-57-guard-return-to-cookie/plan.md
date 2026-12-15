# Implementation Plan: Guard the return-to cookie delete in sign-up and sign-in

**Branch**: `tickets/SCRUM-57` | **Date**: 2026-12-16 | **Spec**: [spec.md](spec.md)

## Summary

In `apps/web/src/app/sign-up/actions.ts` and `apps/web/src/app/sign-in/actions.ts`, put the `return-to` cookie work in its own `try/catch`. A failure is reported to Sentry (error name only) and the normal result is kept: check-email for sign-up, the redirect for sign-in. Add Vitest tests for both.

## Technical Context

**Language/Version**: TypeScript, Next.js 16 (App Router), React 19, Node.js 24
**Storage**: none (no database change)
**Testing**: Vitest (`tests/sign-up-actions.test.ts`, `tests/sign-in-actions.test.ts`), lint, type check
**Project Type**: web app (`apps/web`)
**Constraints**: no email, password or provider text in Sentry; redirect stays outside the guard
**Scale/Scope**: two functions, two test files

## Constitution Check

- VI User data isolation and control: reports carry no personal data. Pass.
- VII Simplicity: two short blocks, no shared helper. Pass.
- Other principles (data model, prices, money): untouched. Pass.
- Quality gates: lint, type check and tests required (FR-005). Pass.

No violations. Re-checked after design: unchanged.

## Design

- Sign-up: after the duplicate-identity check, wrap `cookies()` and the `set`/`delete` in `try { ... } catch (cookieError) { Sentry.captureException(new Error("sign-up return cookie failed"), { extra: { name: cookieError instanceof Error ? cookieError.name : undefined } }); }`, then `return { status: "check-email", email }`. The outer `try/catch` stays for the Supabase call.
- Sign-in: wrap `(await cookies()).delete(RETURN_COOKIE)` in the same kind of block with `"sign-in return cookie failed"`. `redirect(...)` stays after it, outside any `try`, because it throws by design.
- Tests: extend the existing mocks (the cookie mock already exists in both files). Make the cookie store throw (at `cookies()` and at `set`/`delete`), assert the normal result, one Sentry call, and that the serialized Sentry arguments contain no email, password or error message.

## Project Structure

```text
apps/web/src/app/sign-up/actions.ts          # guard
apps/web/src/app/sign-in/actions.ts          # guard
apps/web/tests/sign-up-actions.test.ts       # new cases
apps/web/tests/sign-in-actions.test.ts       # new cases
specs/SCRUM-57-guard-return-to-cookie/
```
