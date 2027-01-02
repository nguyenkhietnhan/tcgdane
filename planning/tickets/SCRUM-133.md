# SCRUM-133: T-03 Update CLAUDE.md, README and .env.example for the new stack

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-133
- **Story ID:** T-03 (local-first plan: "T-02 Update docs")
- **Analyzed:** 2026-12-23
- **Verdict:** Ready to start

## 1. What the ticket asks for

The root and app `CLAUDE.md`, `README.md`, the constitution and `apps/web/.env.example` describe the stack the
code on `dev` runs on: PostgreSQL, Better Auth, the local mail inbox and the image storage adapter.

## 2. User story analysis

Documentation task worded as a story; no INVEST check. Main flow: compare each document with the code and
rewrite what is out of date. Edge case: the old Supabase app is still deployed from `main` as the fallback, so
the docs must say which code is which.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | The four documents describe Postgres, Better Auth, local inbox and storage adapter | Clear | |
| 2 | `.env.example` matches the variables the code reads | Clear | Proposal: list variables a person may set; leave out those the platform or a script sets for itself. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-132 CI on plain Postgres | plan | Done | None; its commands are documented here |

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Story ID | T-03 | T-02 in the local-first plan | - | Follow Jira |
| Plan status | The new stack | Local-first plan and PRD v4 are drafts | Drafts | Describe what the code does; do not mark any draft approved |

The constitution says amendments are made by the owner through a reviewed change. The owner's ticket asks for
this one, so it is limited to describing the stack; no principle changes.

## 6. Technical approach and subtasks

Edit the five files; check `.env.example` against `process.env` reads; lint, type check, tests.

## 7. Risks and open questions

1. (Settle during work) Project skills still mention Supabase; they are outside the listed documents.

## 8. Verdict

Ready to start.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-23
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- Which variables does `.env.example` list? → Every variable that code, scripts, Docker Compose or workflows on this branch read and a person may set (including `TCGDANE_SMTP_PORT` and `TCGDANE_INBOX_PORT`). Leave out those the platform or a script sets itself. Remove names nothing reads any more (the `NEXT_PUBLIC_SUPABASE_*`, `SUPABASE_SERVICE_ROLE_KEY` and `E2E_SUPABASE_*` entries and `E2E_MAILBOX_URL`, after confirming by search).
- How is the constitution amended? → The ticket is the owner's request. Change only the description of the stack, change no principle and no decision, mark no draft as approved, raise the version to 2.2.0 with the amendment date and a short note giving the reason.
- How do the docs treat the two code bases? → The docs describe the code on `dev` (PostgreSQL, Better Auth, local inbox, storage adapter) and say that `main` still deploys the Supabase app as the fallback; `supabase/` stays while that app needs it.
- Project skills still mention Supabase → Leave them unchanged; they are outside the listed documents. Note it for the owner in the pull request.

### Notes
- Section 3 says "four documents" and section 6 "five files": four documents plus `.env.example`.
- The constitution's line that `apps/web/CLAUDE.md` rules apply to the fallback app needs rewording when that file describes only the `dev` code; the third auto-accepted line covers it.

### Owner answers
(Left for the owner. Keep whatever is written here.)
