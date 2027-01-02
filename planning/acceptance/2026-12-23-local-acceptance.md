# Local acceptance run (SCRUM-144, Q-01)

- **Run:** 2026-12-23 to 2026-12-24
- **Commit under test:** `c7532c7` (`dev`), clean clone
- **Result:** **Passed**, apart from the three items the owner skipped or deferred (below). Those three were not verified.

## Skipped or deferred by the owner (2026-12-24)

| Item | State |
|---|---|
| Price history backfill | Not finished. One run reached day 450 of 1,050 (2025-05-02) with no error logged; it was stopped for low memory, and later restarts were stopped before passing that day. |
| Image and set logo copy (`copy:images`) | Not run. Every card and logo showed the "no image" placeholder, so image display was not checked. |
| Terms, privacy and takedown contact pages (part of L13) | Not built: `/terms`, `/privacy`, `/takedown` and `/contact` answer 404. PRD v4 says they exist; that is wrong. Follow-up ticket needed. |

## Results

| Check | Result |
|---|---|
| Clean clone, `npm ci`, lint, type check, build | Passed |
| Unit tests (`npm test`) | Passed: 699, 8 skipped (the ownership tests, run separately below) |
| Database tests (`db:test`) | Passed: 434 |
| Sign-in and ownership tests (`test:accounts`) | Passed: 8 |
| Catalog import | Passed: 21,439 cards, 206 sets |
| Price sync (`ingest:prices`) | Passed |
| Exchange rates (`ingest:fx`) | Passed |
| Sign up through the inbox, add a card, see its value | Passed: 7.9 s and 4.4 s, **driven by a script**, not timed by a person (limit 2 minutes) |
| Search speed (`time:search`, 56 queries x 20) | Passed: p50 165 ms, p95 235 ms (limit 500 ms) |
| Full Playwright regression suite | Passed: 149 tests; 2 passed only on retry |
| Dump and restore into a new, empty server | Passed (see below) |
| Developer database unchanged | Passed: all table row counts equal before and after |

### Launch features at 360px and 1440px

Checked: the page loads with data, the main action works, nothing overflows sideways, no console error. Screenshots were looked at.

| Feature | 360px | 1440px |
|---|---|---|
| L1 shell, L2 home, L3 Explore, L4 card tile, L5 sets | Passed | Passed |
| L6 card page (without images), L7 search | Passed | Passed |
| L8 accounts | Passed; Google sign-in not tested (no local client) | same |
| L9 portfolios, L10 holdings, L11 dashboard, L12 currency | Passed | Passed |
| L13 account deletion | Passed | Passed |
| L13 terms, privacy, takedown contact | Deferred (not built) | Deferred (not built) |
| L14 analytics | Events fire in the browser; no vendor, so delivery not tested | same |
| L15 price history | Passed on the partial history | Passed on the partial history |

### Restore drill

`pg_dump -Fc` of the run's database plus `pg_dumpall --roles-only`, restored into a second PostgreSQL 16 container that had no tables. The only message was `role "postgres" already exists`, which is expected. Compared and equal: row counts of all 17 tables, policies, row-level security flags and grants, functions, roles, and the contents of a test collector's account, profile, portfolio and holding.

For the deploy: restore the roles before the database, or the grants and policies have nobody to refer to.

## Notes

- The two tests that needed a retry: `SCRUM-31 TC-002` (add a holding) and `SCRUM-22 TC-008` (partial search). The machine was short of memory during the run.
- One earlier attempt at part 4 of the suite was interrupted while the computer slept; that part was run again in full.
- The 24-hour change on some cards is very large (for example +900%); this is the subject of SCRUM-150.
- SCRUM-129 (backfill of the developer database) stays open. The daily jobs do not fill in past days, so the database that is dumped for the host has only the history it holds at that moment.

## How to repeat

1. Clone into a new folder. Set `COMPOSE_PROJECT_NAME`, `TCGDANE_DB_PORT`, `TCGDANE_SMTP_PORT` and `TCGDANE_INBOX_PORT` to unused values in the shell, and point `apps/web/.env.local` at the same ports.
2. `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.
3. `npm run db:up`, `npm run db:reset`, `npm run db:test`, `npm run test:accounts`.
4. `npm run import:catalog`, `npm run ingest:prices`, `npm run ingest:fx`, `npm run backfill:prices` (hours; keep the computer awake), `npm run copy:images`.
5. `npm run time:search`; start the app and walk L1-L15 at both widths (this run used a temporary script that is not kept in the repository).
6. `E2E_REGRESSION_ONLY=1 npm run e2e -- --project=regression --retries=2` (this run used `--shard=1/4` to `4/4`).
7. Dump and restore as above.
