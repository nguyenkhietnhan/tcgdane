# Research: how each host question is answered

Date: 2026-12-21. Facts about the repository are `[Observed]`. Nothing about the host is known yet
beyond its public pages (see `planning/tickets/SCRUM-108.md`).

## What the repository needs

- 16 migrations in `supabase/migrations/`; the planning documents say 17.
- One extension is created: `unaccent`, in a schema named `extensions`. The `pg_trgm` and
  `pgcrypto` named in the migration plan are not used.
- No migration creates a role. `anon`, `authenticated` and `service_role` come with Supabase, so on
  the host we must create them ourselves.
- Policies use `auth.uid()`; `is_verified()` and the new-user trigger are `security definer` and
  read `auth.users`.
- The daily jobs talk to Supabase's HTTP API (`supabase-js`), not to PostgreSQL. Under option B
  they need a direct database connection.
- GitHub-hosted runners have no fixed address, so an address allow-list is a real obstacle.

## Q1: database abilities

**Decision**: a probe script runs each check separately and prints works or fails with the
database's message. Everything it creates carries a `probe_` prefix (except the three roles) and is
removed at the end.

Checks: create `anon`, `authenticated`, `service_role`; give `service_role` BYPASSRLS; `set local
role` from the app's account; enable row-level security with a policy that reads a user id from a
session setting, and confirm that user A cannot see user B's row; a `security definer` function;
`create extension unaccent with schema extensions`; `revoke` and `grant` on a table.

**Judging**: *yes* if all work. *Partly* if only BYPASSRLS fails and a per-table policy for
`service_role` works (the probe tries it; the cost is one more policy per table). *No* if roles,
role switching or row-level security fail.

**Rationale**: it tests what the schema relies on without moving the schema.
**Alternative rejected**: running all 16 migrations on the trial. They need an `auth` schema that
is migration work (D-01), and one failure would hide the checks after it.

## Q2: outside access

**Decision**: connect twice, from the owner's machine and from a temporary workflow that runs on
pushes to `tickets/SCRUM-108`. The connection string is a repository secret,
`TRIAL_DATABASE_URL`, set by the owner. The script prints only success or the error code.

**Judging**: *yes* if the workflow connects with no allow-list, or one that can admit any address,
over an encrypted connection. *No* if it cannot connect. *Partly* if it connects only without
encryption; the owner judges that risk.

**Rationale**: a manual-only workflow must be on the default branch before it can be started; a
push-triggered one runs from the ticket branch.
**Alternative rejected**: testing from the owner's machine only. It would not show whether the job
service gets in.

## Q3: scheduled jobs

**Decision**: look for scheduled jobs or workers in the panel and ask support. If Q2 is "no", set a
job on the trial that fetches a public HTTPS page and writes the time to a table.

**Judging**: *yes* only if it runs unattended at the set time and the row appears. Also record the
shortest interval, the run-time and memory limits, and where its log is. The price job's limit
today is 30 minutes.

## Q4: versions

**Decision**: read the Node.js version from the running app and the PostgreSQL version from
`select version()`; note whether either can be chosen. Need: Node 24, PostgreSQL 16 or later.

## Q5: price and limits

**Decision**: ask support and quote the panel: renewal price, VAT, minimum term, promotion end,
bandwidth, connection limit, storage per database, backup and restore. For storage, the owner reads
the current size in Supabase (`select pg_size_pretty(pg_database_size(current_database()))`) and
the size of `price_point` with its row count, and we estimate a year of daily prices. Try one
backup download and one restore on the trial if the panel allows.

## Q6: email

**Decision**: ask whether the host offers SMTP for verification and reset emails, with limits. If
not, name one sending service with its current price, checked at that time. The constitution
already requires a separate sending service.

## Empty app

**Decision**: a one-page Next.js app with the real app's versions that reads one row at request
time, deployed from this repository's `spikes/vibehost-trial/` folder. Giving the host access to
the repository is the owner's choice; if they refuse, upload a ZIP and record the subfolder
question from support instead.

**Alternative rejected**: deploying `apps/web`. It needs Supabase keys on the host and is migration
work.
