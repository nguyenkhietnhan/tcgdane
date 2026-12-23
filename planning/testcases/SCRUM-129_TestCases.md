# SCRUM-129: Price history backfill - Test Cases

- **Source:** specs/SCRUM-129-price-history-backfill/spec.md
- **Generated:** 2026-12-23
- **Total:** 7 test cases (P1: 4, P2: 1, P3: 2)
- **Labels:** automation: 0, regression: 0

No case is labelled: the feature is a command-line job checked in the database, and the chart check needs the real one-time backfill data.

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Backfill stores history with its source | P1 | AC-1, FR-001, FR-004 | none |
| TC-002 | Interrupted run resumes without downloading again | P1 | AC-2, FR-002 | none |
| TC-003 | Card page shows the history | P1 | AC-3, SC-001 | none |
| TC-004 | Existing prices are not changed | P1 | AC-4, FR-005 | none |
| TC-005 | Second run adds nothing | P2 | FR-007, SC-002 | none |
| TC-006 | Missing day is a gap, not a failure | P3 | Edge case: no archive | none |
| TC-007 | Unreadable day writes nothing and fails the run | P3 | Edge case: bad day | none |

## Test cases

| ID | Preconditions | Steps | Expected result |
|---|---|---|---|
| TC-001 | Local catalog imported and priced | Run `npm run backfill:prices -- --to=2024-02-12` | Five days processed; `price_point` rows from 2024-02-08 with source `tcgcsv` |
| TC-002 | A run stopped half way | Run it again | Held archives are reported as cached; history is complete |
| TC-003 | Full backfill done | Open a card page and choose 6M | The chart shows values |
| TC-004 | Daily prices saved | Note today's points, run the backfill | The noted points are unchanged |
| TC-005 | A finished run | Run it again | 0 points added, nothing downloaded |
| TC-006 | A date with no archive | Run over it | Counted as missing; exit status 0 |
| TC-007 | A damaged cached file | Run over it | That day is reported; no rows or checked day for it; exit status 1 |

---

## Not covered or unclear

- None
