# Implementation Plan: Reject implausible exchange rates before they are stored

**Branch**: `tickets/SCRUM-84` | **Date**: 2026-12-18 | **Spec**: [spec.md](spec.md)

## Summary

The currency-api source refuses a rate outside 20,000-35,000 VND per USD. The existing host loop then asks the mirror, and `ingest.ts` records a failed day, so only the source file changes.

## Technical Context

TypeScript on Node.js 24 (Next.js app, job script run by the daily `Prices` workflow); Vitest. No new dependency, no database change, no UI. No unknowns.

## Constitution Check

Passes before and after design: free tier only, data job stays server-side, rate source and stored data unchanged, no personal data, tests included.

## Design

- `apps/web/src/lib/fx/currency-api.ts`: export `MIN_USD_VND = 20_000` and `MAX_USD_VND = 35_000`. In the `rateOn` read check keep the existing "unexpected answer" error for a wrong date or a non-number; add a second check that throws `SourceError("<date>: rate <value> outside 20000-35000")`.
- The range check also covers zero, negative and non-finite numbers, so the old `<= 0` and `isFinite` tests are folded into it (a non-number still gives "unexpected answer").
- `ingest.ts`: no change (a thrown error is already a failure; `scripts/ingest-fx.ts` already exits 1 on any failure).
- `apps/web/CLAUDE.md`: add the accepted range to the FX sentence.

## Testing

Vitest: `apps/web/tests/fx/currency-api.test.ts` (bounds, just outside, 1, 2.6, mirror fallback, one host missing, message) and one test in `apps/web/tests/fx/ingest.test.ts` that wires the real source to a fake store (nothing stored for the bad day, others stored, failure recorded).

## Structure

No new files. `data-model.md`, `contracts/` and `quickstart.md` are not needed: no data or interface changes, and validation is `npm test`.
