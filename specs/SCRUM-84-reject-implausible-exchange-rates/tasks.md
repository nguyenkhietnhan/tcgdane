# Tasks: Reject implausible exchange rates before they are stored

## Phase 1: User Stories 1-3 (one change covers all three)

- [X] T001 [US1] Add tests to `apps/web/tests/fx/currency-api.test.ts`: both bounds accepted; 19,999.99, 35,000.01, 1 and 2.6 refused (FR-001, FR-002)
- [X] T002 [US2] Add tests there: mirror rate used when the CDN is out of range; out of range plus 404 fails and is not null (FR-003, FR-004)
- [X] T003 [US3] Add a test there: the error names date and value (FR-005)
- [X] T004 [US1] Add a test to `apps/web/tests/fx/ingest.test.ts` with the real source: bad day not stored and recorded as failed, others stored, stored dates not asked (FR-004, FR-006)
- [X] T005 [US1] Add `MIN_USD_VND`, `MAX_USD_VND` and the range check in `apps/web/src/lib/fx/currency-api.ts`
- [X] T006 Add the accepted range to the FX description in `apps/web/CLAUDE.md`
- [X] T007 Run `npm run lint`, `npm run typecheck`, `npm test`
