# Implementation Plan: Count Google sign-ups

**Branch**: `tickets/SCRUM-151` | **Spec**: [spec.md](./spec.md)

## Summary

`signInWithGoogle` passes `newUserCallbackURL`, the return path plus `signup=google`. The sign-in library uses it only when the Google callback registered a new account. The client `Analytics` component sees the marker, records `sign_up` once and removes the marker.

## Technical Context

TypeScript, Next.js, Better Auth 1.7, Vitest. No database change, no new dependency, no new data model or external contract.

## Constitution Check

Pass: no personal data, no paid service, no new table, tests cover the new logic.

## Research

- Decision: use `newUserCallbackURL` (callback `isRegister`). Rationale: the library already knows whether it created the account. Alternatives: a database hook plus a cookie (more parts), comparing account age on landing (guesswork).

## Files

- `apps/web/src/lib/analytics/sign-up-marker.ts` (new): add the marker to a path; take it off an address.
- `apps/web/src/app/sign-in/actions.ts`: pass `newUserCallbackURL`.
- `apps/web/src/components/analytics/Analytics.tsx`: record and remove.
- `apps/web/tests/analytics/sign-up-marker.test.ts` (new), `apps/web/tests/sign-in-actions.test.ts`.
