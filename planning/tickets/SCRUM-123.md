# SCRUM-123: D-01 Schema on plain Postgres: migrations, roles, own users table, RLS, pgTAP green

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-123
- **Story ID:** D-01 (v4 plan and CSV; not the v1 "D-01 Dashboard value chart", SCRUM-37)
- **Analyzed:** 2026-12-23
- **Verdict:** Ready to start

## 1. What the ticket asks for

- Build the same database as today on a plain PostgreSQL 16 container, with no Supabase parts.
- Replace Supabase's users table and "who is signed in" function with our own (`app_user`, a per-connection setting).
- Keep each collector's data private, and prove it with the database tests (pgTAP).
- One command (`db:reset`) builds it all from empty.

## 2. User story analysis

This is a technical task typed "Story": nothing changes on any screen (the app still uses Supabase until D-02a/D-02b). The user story format and INVEST check are skipped. The "As a collector, I want my data isolated" wording states why it matters.

- Main flow: `db:reset` empties the local database, creates it and applies every migration; a test command runs pgTAP against it.
- Edge cases: running migrations twice (nothing is applied again); roles are cluster-wide and may already exist; a failed migration leaves nothing half applied; no user set on a connection means no private rows; an empty or missing setting must not error; a superuser bypasses row-level security (Jira comment 10200).

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1a | "The 17 migrations move to a neutral folder (db/migrations/) with their own runner" | Ambiguous | `supabase/migrations/` holds 16 files, not 17. "Move" conflicts with the v4 plan, which keeps the old folder. See section 5. |
| 1b | `auth.users` replaced by `app_user`; `auth.uid()` by a function reading a per-connection setting | Clear | Plan names them `app.current_user_id()` and `app.user_id`. |
| 2a | Roles `anon`, `authenticated`, `service_role` exist; RLS on every table | Clear | |
| 2b | Extensions limited to `pg_trgm` and `pgcrypto` | Clear | `search_cards` uses `unaccent` today, so its accent folding must be rewritten without that extension. pgTAP is a test tool, installed in the test image and created only inside rolled-back test transactions. |
| 3 | `db:reset` builds everything; pgTAP (ownership, access coverage, holdings) passes on a plain postgres container | Clear | "Plain" = PostgreSQL 16 without Supabase. The official image has no pgTAP, so the local image adds that package (proposal). |
| M1 | The app and ownership tests run as a non-superuser role | Missing | From Jira comment 10200. Proposal: the three group roles cannot log in; local setup adds a non-superuser login role that may switch to `anon` or `authenticated`; tests switch role before asserting. |
| M2 | Behaviour stays the same: sign-up trigger (profile and "Main"), verified-email rule, default portfolio, functions, grants | Missing | Proposal: port all 16 pgTAP files, not only the three named, and all must pass. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-122 (LF-01) local Postgres | Jira link, CSV | Done (PR #86 merged) | None |
| Docker | plan | Installed (29.10.1) | None |
| PRD v4 M3-M5 Proposed | PRD v4 | Draft, not approved | Does not block: see section 7, question 1 |
| Vibe Host Q1/Q2 | CLAUDE.md | Unanswered | Does not block: nothing here touches the host |
| This ticket blocks SCRUM-124, SCRUM-126, SCRUM-128 | Jira links | Backlog | They build on `db/` |

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Number of migrations | 17 | 17 (local-first plan; v3 plan) | n/a | The repository has 16. Port the 16. |
| Old folder | "move" to `db/migrations/` | Local-first plan: moved, but "the old folder stays until the fallback is retired" | M11: the old app stays deployed and untouched | Copy and adapt into `db/`; leave `supabase/` untouched. |
| Fixed list of extensions | only `pg_trgm`, `pgcrypto` | Plan: a migration needing another is recorded as a Q1 item | M4: same two | Remove the need for `unaccent`; no Q1 item needed. |
| `v1 sprint plan / backlog` | D-01 (v4) | Only in `tcgdane-v4-backlog.csv` | n/a | No change to the v1 files. |

## 6. Technical approach and subtasks

Proposals, within the local-first plan:

1. `db/migrations/`: one new first file (roles, `app` schema, `app.current_user_id()`, `public.app_user` with revoke, grants, RLS and a policy), then the 16 files with `auth.users` → `public.app_user`, `auth.uid()` → `app.current_user_id()`, `email_confirmed_at` → `email_verified`, and `unaccent` replaced by Unicode decomposition (standard PostgreSQL).
2. `app_user` has a `uuid` id and the columns Better Auth's user needs (name, email unique, email verified, image, created, updated). Session and account tables belong to A-01.
3. A small runner (Node, `pg`) applies new files in order, each in its own transaction, and records them. Its record table is outside `public` and has RLS on.
4. `db:reset` = drop the volume, start, migrate. `db:migrate` and `db:test` added. `db:test` uses a scratch database so it neither needs nor harms local data.
5. `db/tests/`: the 16 pgTAP files adapted.
6. A local-only, non-superuser login role for the app (public development password, like the one in `docker-compose.yml`).
7. Docs: `CLAUDE.md`, `.env.example`.

Size: 8 points looks right.

Not in this ticket: app code (D-02a, D-02b), Better Auth (A-01), jobs (J-01), CI on plain Postgres (T-01, so the new tests run only locally until then).

## 7. Risks and open questions

1. PRD v4 M3-M5 are still Proposed, and the SCRUM-122 report asked that they be settled before D-01. Treated as settled for this ticket: the owner wrote its criteria (plain Postgres, own users table), put it in the active sprint and asked for it to be run; the work is local, free, additive and easy to undo. No action needed unless the owner disagrees.
2. Two schema copies exist until the fallback is retired. A later schema change must say which side it belongs to.
3. `service_role` bypasses RLS (as on Supabase). Creating such a role needs a superuser; a host may refuse it. That is a Q1 item for phase 8.
4. Any connection with the `authenticated` role can set `app.user_id`. The setting is trusted because only the server sends SQL; D-02a/b must set it from the verified session only.
5. Accent folding by decomposition does not fold letters such as `ø` or `æ`, which `unaccent` did. Card and set names are English; a test covers "é".

## 8. Verdict

**Ready to start.** The blocker is Done, and the open points can be settled from the plan and the repository during the work.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-23
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- 17 or 16 migrations → Port the 16 files that exist in `supabase/migrations/`; "17" is a counting error.
- Move or copy → Copy and adapt into `db/`. Leave `supabase/` (migrations and tests) untouched, because the old app stays the fallback (M11).
- PRD v4 M3-M5 still Proposed → Build D-01 as the ticket's criteria say (plain PostgreSQL 16, own `app_user` table). This does not mark M3-M5 as Confirmed.
- Names → The user function is `app.current_user_id()` and the setting is `app.user_id`. It returns null, without an error, when the setting is missing or empty.
- Shape of `app_user` → `uuid` id, name, unique email, `email_verified` (default false), image (nullable), created and updated times. Name and image are optional to fill (name defaults to empty); what sign-in collects is decided in A-01. No session or account tables here.
- Access to `app_user` → RLS on; `anon` gets nothing; `authenticated` may only read its own row; `service_role` gets explicit grants.
- Non-superuser role (Jira comment 10200) → The three group roles cannot log in. Local setup adds a login role that is not a superuser, does not bypass RLS, inherits nothing and may switch to `anon` or `authenticated`. Its public development password and its creation stay in the local setup, not in `db/migrations/`, which will later run on the host. Ownership tests switch role before asserting.
- Which pgTAP tests → Port all 16 files and all must pass, including sign-up (profile and "Main"), the verified-email rule, the default portfolio, functions and grants.
- pgTAP on a "plain" container → The local database image is PostgreSQL 16 plus the pgTAP package. The extension is created only inside rolled-back test transactions; the migrations create nothing beyond `pg_trgm` and `pgcrypto`.
- `unaccent` not allowed → Rewrite `public.search_text` with standard PostgreSQL only (Unicode decomposition, removing combining marks, lower case), and also turn the curly apostrophe `’` into `'`. A test covers "é" and the apostrophe. Letters such as `ø` and `æ` are no longer folded.
- Commands → `db:reset` empties the database and applies all migrations; `db:migrate` applies new ones once, each in its own transaction, and records them; `db:test` uses a scratch database and leaves local data alone.
- CI → The new tests run locally only; CI on plain Postgres is T-01. The existing Supabase `database` job stays as it is.

### Notes
- Sprint 1 in Jira ends on 2026-12-23 at 18:00 (UTC+7), the day it starts. It does not affect this ticket's work.
- The constitution does not yet name PRD v4. Amending it is the owner's change (T-02 lists the docs update).
- The Jira Development field shows one merged pull request on SCRUM-123, but no commit message on any local or fetched branch names SCRUM-123, and `db/` does not exist, so none of the work is done. The link is most likely from PR #86 mentioning this ticket (inferred, not checked).
- `unaccent` also folds other punctuation and symbols. Card names that use one would need the same treatment as the apostrophe.

### Owner answers
(Left for the owner. Keep whatever is written here.)
