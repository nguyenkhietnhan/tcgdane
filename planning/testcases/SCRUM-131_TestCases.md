# SCRUM-131: Tests for sign-in, ownership and money - Test Cases

- **Source:** specs/SCRUM-131-account-tests/spec.md
- **Generated:** 2026-12-23
- **Total:** 5 test cases (P1: 3, P2: 2, P3: 0)
- **Labels:** automation: 0, regression: 0

No case is labelled: each runs a command or checks a database, not a browser.

| ID | Title | Priority | Source | Steps | Expected result |
|---|---|---|---|---|---|
| TC-001 | One command runs the real-database tests | P1 | Scenario 1 | With `npm run db:up` done, run `npm run test:accounts` | Tests pass; local data is unchanged |
| TC-002 | Sign-up, verify, sign in, reset | P1 | Scenarios 2, 3 | Read the output of the sign-in tests | All pass |
| TC-003 | Second collector sees and changes nothing | P1 | Scenario 4 | Read the output of the ownership tests | All pass |
| TC-004 | Skipped without a database | P2 | Scenario 5 | Run `npm test` with neither variable set | Real-database tests are skipped, the rest pass |
| TC-005 | A remote database is refused | P2 | Edge case | Set `OWNERSHIP_DATABASE_URL` to a host that is not this computer and run the tests | They fail before writing, naming the reason |

## Not covered or unclear

- None
