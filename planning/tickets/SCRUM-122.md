# SCRUM-122: LF-01 Local environment: Docker Postgres, dev inbox, environment variables

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-122
- **Story ID:** LF-01 (`planning/tcgdane-local-first-plan.md` phase 0, `planning/tcgdane-v4-backlog.csv`)
- **Analyzed:** 2026-12-23
- **Verdict:** Ready to start

## 1. What the ticket asks for

A developer can start a local PostgreSQL 16 database and a local mail inbox (Mailpit) with one command, reset the database, open a SQL prompt on it, and see which environment variables the local-first build will need. No application code changes: the app still talks to Supabase until D-02.

## 2. User story analysis

This is a setup task typed "Story": it has no user-facing outcome, so the user story format and INVEST check are skipped. It exists so that D-01 (SCRUM-123), sign-in (A-01) and the data jobs can be built without the host (PRD v4 M1).

- **Main flow:** clone, `npm ci`, `npm run db:up`, `npm run dev`; the database is empty and the home page loads.
- **Edge cases:** Docker not running (the command fails with Docker's own message); port 5432, 1025 or 8025 already taken (make the host ports overridable); the Supabase local stack running at the same time (it uses 54321-54327, so no clash); no `.env.local` at all (the home page already loads without the Supabase settings: `lib/supabase/proxy.ts` and `TopBar` handle it); `db:reset` while the database is stopped (must still work).

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | `docker-compose.yml` starts PostgreSQL 16 and Mailpit | Clear | |
| 2 | `npm run db:up`, `db:reset`, `db:psql` exist | Clear | `db:reset` gives an empty database here; D-01 adds the migrations to it. |
| 3 | `.env.example` lists DATABASE_URL, APP_URL, AUTH_URL, auth secret, Google client id, mail host, storage mode | Ambiguous (names) | Proposal: `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `MAIL_HOST` with `MAIL_PORT`, `STORAGE_MODE`. Also add `GOOGLE_CLIENT_SECRET` (Google sign-in cannot work without it) and `STORAGE_URL` (plan, owner clarification). |
| 4 | Values stay in `.env.local` | Clear | Names only in the example; local container defaults may be shown in comments. |
| 5 | A fresh clone reaches an empty database and the home page with two commands | Ambiguous | Readings: `npm ci` counts or not. Proposal: installing dependencies is a prerequisite; the two commands are `npm run db:up` and `npm run dev`. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| Docker on the developer's computer | plan phase 0 | Docker 29.10.1, Compose 5.8.1, running | None |
| Node 24 | CLAUDE.md | In use | None |
| SCRUM-123 (D-01) | Jira "blocks" | Backlog | This ticket blocks it |
| PRD v4 approval (M3) | PRD v4 | Draft | None: the owner created this ticket in the active sprint and asked for it to be built |

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Source of truth | Local Docker Postgres | v4 plan and CSV agree (3 points, Must) | v1 PRD still describes Supabase; v4 (M3) is Proposed | Follow the ticket; the owner to approve PRD v4 |

## 6. Technical approach and subtasks

1. `docker-compose.yml` at the root: `postgres:16` and `axllent/mailpit`, healthchecks, a named volume, ports bound to 127.0.0.1 and overridable, its own project name so it does not mix with the Supabase containers.
2. Root `package.json`: `db:up` (waits until healthy), `db:down`, `db:reset` (removes the volume, starts again), `db:psql`.
3. `apps/web/.env.example`: the new names with short comments.
4. A Vitest test that keeps the compose file, scripts and variable names in place.
5. Docs: root `CLAUDE.md` commands, `README.md`.
6. Check by hand: reset, psql, Mailpit answers, app home page loads without `.env.local` values.

Size: 3 points looks right or slightly high.

## 7. Risks and open questions

No question blocks the start.

1. Variable names are proposals; A-01 and J-03 may rename them when they are first read.
2. The local database password is a public default in the repository. It is not a secret, and the ports are bound to 127.0.0.1 so the database is not reachable from the network.

## 8. Verdict

**Ready to start.** No unfinished dependency; the two ambiguous criteria have simple defaults that do not change the scope.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-23
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- Environment variable names → `apps/web/.env.example` adds `DATABASE_URL`, `APP_URL`, `AUTH_URL`, `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `MAIL_HOST`, `MAIL_PORT`, `STORAGE_MODE` and `STORAGE_URL`. The existing names stay, because the app still uses Supabase.
- Values in the example file → every new name has an empty value. Comments may state non-secret local defaults (localhost addresses and ports). No real key or secret is committed; real values go in `.env.local`.
- Local database password → a public development default in `docker-compose.yml` is acceptable, with all published ports bound to 127.0.0.1.
- Meaning of "two commands" → after `npm ci` (a prerequisite), `npm run db:up` and then `npm run dev` give an empty database and the home page, with no `.env.local`.
- Meaning of `db:reset` → removes only this compose project's database volume and starts an empty database again; it also works when the database is stopped. It does not touch the Supabase containers or volumes. D-01 adds migrations to it later.
- Compose setup → `postgres:16` and `axllent/mailpit` with healthchecks, a named volume, a project name distinct from the Supabase stack's, and host ports (5432, 1025, 8025 by default) that environment variables can override.
- Extra helper and check → add `db:down` (the plan asks for one command down) and a Vitest test that keeps the compose file, scripts and variable names in place.
- Docs → add the new commands to the root `CLAUDE.md` and `README.md`.

### Notes
- PRD v4 decisions M3-M10 are still Proposed, the local-first plan is a draft, and the constitution does not yet name PRD v4. This does not hold up LF-01: the owner's account wrote the ticket with PostgreSQL 16 and Mailpit in its criteria, M1 (local first) is Confirmed, and the work is free, local and easy to undo. The owner should settle M3-M5 before D-01 and A-01 build on them.
- Section 4 says the owner asked for the ticket to be built. Jira shows the owner as reporter and the ticket in the active sprint, but has no comment saying so.
- Section 2 says the user story format is skipped, although the Jira description is written as a user story. No effect on the work.
- Not run in this review: the compose setup does not exist yet, and "home page loads without `.env.local`" was checked by reading `lib/supabase/proxy.ts` and `TopBar.tsx` only. Check it by hand during the ticket.

### Owner answers
(Left for the owner. Keep whatever is written here.)
