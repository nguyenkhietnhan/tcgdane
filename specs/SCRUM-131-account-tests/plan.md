# Implementation Plan: SCRUM-131

- `apps/web/scripts/test-accounts.ts` (`npm run test:accounts`): creates `tcgdane_accounts_test` in the local container, applies `db/migrations` and `db/local`, runs the two test files with addresses built from `localAdminUrl` (no address is taken from the environment), then drops it.
- `apps/web/tests/database.ts`: reads `OWNERSHIP_DATABASE_URL` and `OWNERSHIP_ADMIN_URL` and refuses anything that is not on this computer.
- `apps/web/tests/sign-in-database.test.ts`: the real sign-in library on that database; `sendMail` is replaced so the link can be read.
- `apps/web/tests/ownership.test.ts`: makes its own card and price; also tries rename and delete of the other's portfolio.

**Constitution check**: VI (isolation) is what is tested; no new service or dependency; no schema change.
