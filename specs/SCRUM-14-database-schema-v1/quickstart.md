# Quickstart: Validate Database Schema v1

## Prerequisites

- Node.js 24 and `npm ci`.
- For local runs only: Docker Desktop. Without it, use the CI job.
- For the hosted step only: a free Supabase account and project.

## 1. Build from empty and run the tests

In CI: open the pull request and check that the database job passes.

Locally:

```bash
npx supabase db start    # empty database with all migrations applied
npx supabase test db     # pgTAP tests
npx supabase db reset    # rebuild from empty after changing a migration
```

**Expected**: migrations apply with no manual step; all tests pass.

## 2. What the tests must show

| Test area | Proves | Spec |
|---|---|---|
| Catalog | Two finishes sharing a marketplace ID are accepted; optional fields may be empty; repeating a load adds no rows; a price without a source is refused; the Pokémon game exists | Story 2, SC-004 |
| Access coverage | Every `public` table has row-level security on and at least one policy; `anon` has no privilege on collector tables; neither `anon` nor `authenticated` can write catalog tables; `authenticated` reaches private views only with `security_invoker`; every policy on a private table uses `auth.uid()` | SC-002 |
| Isolation | Every row of the "What callers can expect" table in the [access contract](./contracts/data-access.md), with two collectors and a visitor | Story 1, SC-001 |
| Holdings | Incomplete cost or override refused; amounts come back exactly, including large dong values; condition rule for ungraded, sealed and graded; zero quantity refused; same variant twice accepted; duplicate watch refused | Story 3 |
| Deletion | Deleting a user leaves none of their rows and keeps the other user's; deleting a portfolio removes its holdings; deleting a held variant is refused | SC-005, FR-019 |

## 3. Check that a broken rule is caught

Follow the temporary-branch rule in `CLAUDE.md`. With Docker: on a temporary local branch, remove one policy and run the tests. Without Docker: remove it on the ticket branch, watch the CI job fail, then undo it in a follow-up commit.

**Expected**: the tests fail and name the table.

## 4. Apply to the hosted project

```bash
npx supabase login
npx supabase link --project-ref <project ref>
npx supabase db push --remote --dry-run    # preview
npx supabase db push --remote              # without --remote it targets the local database
```

**Expected**: all migrations are listed as applied; the dashboard's Security Advisor reports no table without row-level security; reading `game` with the public key returns Pokémon, and reading `portfolio` with it is refused.

Passwords and tokens are typed in or set as environment variables, never committed.
