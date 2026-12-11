# Research: Database Schema v1

Checked on 2026-12-11.

## 1. Tooling for migrations

- **Decision**: Supabase CLI, installed as a pinned dev dependency (`npm install supabase --save-dev`). Plain SQL files in `supabase/migrations/`.
- **Rationale**: Part of the planned stack; versions are pinned by `package-lock.json`; no ORM is needed while there is no app code reading the database.
- **Alternatives considered**: Prisma or Drizzle migrations (another dependency, and access rules would still be hand-written SQL); editing tables in the dashboard (not reproducible, fails FR-020).

## 2. How to test, with no Docker on the owner's machine

- **Decision**: pgTAP tests in `supabase/tests/database/`, run with `supabase test db` in a new CI job after `supabase db start`. Local runs are optional and need Docker Desktop.
- **Rationale**: Supabase documents this CI setup; GitHub runners have Docker; no secrets are needed.
- **Alternatives considered**: Testing against the hosted project (shares the database with production, needs secrets in CI); Vitest with a Postgres client (needs a running database anyway and handles role switching worse).
- **Consequence**: Without Docker, each test change is checked by pushing to the ticket branch and opening the pull request. Installing Docker Desktop shortens that loop.

## 3. Table privileges

- **Decision**: Each migration first revokes all privileges on its tables from `anon` and `authenticated`, then grants only what the [access contract](./contracts/data-access.md) lists, and enables row-level security in the same file.
- **Rationale**: Existing Supabase defaults give every privilege on new `public` tables to `anon` and `authenticated`, and Supabase says it is changing that default (no date given). Explicit grants behave the same under both.
- **Alternatives considered**: Relying on row-level security alone (one missing policy setting is then the only protection, and column limits such as `plan` are not possible).
- **Source**: https://supabase.com/docs/guides/api/securing-your-api

## 4. Writing access rules

- **Decision**: Policies name their role (`to authenticated`), compare with `(select auth.uid())`, and every column a policy filters on is indexed.
- **Rationale**: Supabase's performance guidance.
- **Source**: https://supabase.com/docs/guides/database/postgres/row-level-security

## 5. Protecting `plan` (FR-017)

- **Decision**: Column privileges. `authenticated` may insert only `user_id` and `currency` into `profile`, and update only `currency`.
- **Rationale**: Declarative, and new columns are closed until granted.
- **Alternatives considered**: A trigger that rejects changes to `plan` (more code); a separate plan table (an extra table for one field).

## 6. Condition rule (FR-009)

- **Decision**: A check constraint limits the values; a trigger on `holding` requires a condition for ungraded cards and forbids it for sealed and graded ones.
- **Rationale**: The rule depends on the variant and its product, which a check constraint cannot read.
- **Alternatives considered**: Leaving it to the app (the database is reachable directly with the public key, so the app can be bypassed).

## 7. Price history size

- **Decision**: Narrow `price_point` rows keyed by (variant, source, date), written only on change; one `price_check` row per variant and source.
- **Rationale**: Free plan allows 500 MB per project. D18 measured 45,837 price rows a day. Daily rows were estimated at 5-7 MB a day (assumed row size, not measured).
- **Not known**: How often prices change, so the saving is not known. Measure after the first real runs (P-01); thinning is decided in P-02.
- **Source**: https://supabase.com/pricing

## 8. Hosted project

- **Decision**: One free project for preview and production, split before beta (spec clarification). Migrations are applied by hand with `supabase link` and `supabase db push`.
- **Rationale**: Changes are rare and one person operates it. Automatic deployment can come with the split.
- **Not verified**: The exact `link` and `push` steps were not in the pages read; check them against the CLI's help when doing this.
- **Note**: Free projects pause after one week without activity, and have no automatic backups.
