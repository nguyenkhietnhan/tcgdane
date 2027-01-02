# Feature Specification: Collections on the app's own database (SCRUM-125, D-02b)

**Created**: 2026-12-23. **Status**: Ready. **Source**: Jira SCRUM-125, `planning/tickets/SCRUM-125.md` (section 9 is binding).

## User scenarios

1. **Collect (P1).** A signed-in, verified collector adds a card to a portfolio, then sees, changes and removes the holding, and sees totals on the dashboard.
2. **Portfolios (P1).** The collector creates, renames and deletes portfolios; "Main" is there from sign-up.
3. **Currency (P2).** The chosen currency follows the account.
4. **Privacy (P1).** No collector sees or changes another's rows.

## Requirements

- **FR-001** Every collector read and write runs in a transaction as that collector (`withUser`), with the id taken from the server-checked session.
- **FR-002** Portfolio, holding, dashboard and currency behaviour and messages are as before the data move: merging identical holdings, confirmation before deleting holdings, "changed" and "gone" answers, verified email to save.
- **FR-003** Money rules (D19) and the dash for a missing price are unchanged.
- **FR-004** No Supabase import or package is left in the web app's source.
- **FR-005** A failed read shows the error page; it never looks like an empty collection. No amount or name goes to monitoring.
- **FR-006** Adding from the card page and card links from a portfolio work again.

## Success criteria

- **SC-001** With two verified collectors on the local database, each sees only their own data.
- **SC-002** `lint`, `typecheck`, `test`, `db:test` and `build` pass.

## Assumptions

The Playwright suite is rewritten in SCRUM-131. `supabase/` and `e2e/web` stay.

## Clarifications

### Session 2026-12-23
- Q: What about the fallbacks for databases without a function or table? A: Removed; `db/` has them all (gate).
- Q: Which currency wins? A: The profile's for a signed-in collector, else the cookie (gate).
