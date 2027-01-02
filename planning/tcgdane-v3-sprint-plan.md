# TCG Dane v3: sprint plan (move to Vibe Host)

> **SUPERSEDED (2026-12-23)** by `planning/tcgdane-local-first-plan.md` and `planning/tcgdane-v4-backlog.csv`. The Jira issues named here (SCRUM-102 to 115) were deleted and replaced by SCRUM-116 to 147. Kept for history only; do not plan from it.

Source: `planning/tcgdane-prd-v3.md` and `planning/vibehost-migration-plan.md`. Status: draft until the owner approves. Written 2026-12-21.

## 1. Assumptions

- **Team:** one person (the owner) plus Claude, about 6 hours a day, about 24 hours over 21-25/12. Velocity is a guess; re-measure after Sprint 1.
- **Points:** Fibonacci. 1 point is about 1 hour of focused work.
- **Cadence:** one sprint, Sprint 1, 2026-12-21 to 2026-12-25 (not 2 weeks). No Sprint 0; the trial host is story H-01.
- **Board:** Backlog, To Do, In Progress, Code Review (self-review plus CI), In Testing (automated tests plus a manual smoke test), Done.
- **Stack:** Next.js, PostgreSQL on Vibe Host Basic, Cloudflare, R2, GitHub Actions, Sentry. The Vercel and Supabase app stays live as the fallback until cutover.
- **Gate:** Q1 and Q2 of the migration plan decide whether option B works. If either is "no", fall back to option A (keep Supabase, move only the web app) and re-plan EP-D, EP-A and EP-J.
- **Out of scope** (not in this plan): Tailwind and the UI redesign (needs the owner's sign-in mock UI), Apple sign-in, everything in PRD section 3. Existing user data is not moved (N10).
- **Compliance:** Terms, privacy and account deletion already exist in the current app; they are re-checked inside C-01.
- Epic names are labels `EP-H`, `EP-D`, `EP-A`, `EP-J`, `EP-T`, `EP-C`.

## 2. Epics and stories

### EP-H Host gate
**H-01 Trial host: answer Q1-Q6, run empty Next.js and Postgres, decide option A or B** (3 pts, Must)
As the owner, I want the host's limits answered on the 7-day trial so that I know option B is possible before writing code.
- Q1 to Q6 are answered in writing in `planning/vibehost-migration-plan.md`.
- An empty Next.js app and a Postgres database run on the trial host.
- The owner confirms N6, N7, N11 (option B) or chooses option A.

### EP-D Database and data access
**D-01 Schema on host Postgres: 17 migrations, roles, own users table, session-user function, RLS and pgTAP green** (8 pts, Must)
As a collector, I want my data isolated so that nobody else can read or change it.
- The schema is built from empty by the 17 migrations, with `auth.users` replaced by the app's users table and `auth.uid()` by a function reading the session's user id.
- Roles `anon`, `authenticated` and `service_role` exist and row-level security is on every table.
- The pgTAP tests (ownership, access coverage) pass on plain Postgres.

**D-02 Data access layer: replace Supabase client with a Postgres client across the app** (13 pts, Must)
As a collector, I want every page to work the same after the move so that nothing is lost.
- `@supabase/supabase-js` and `@supabase/ssr` are no longer imported in `apps/web/src`.
- Catalog, search, collections and holdings pages read and write through the Postgres client; each query runs as the signed-in user so RLS applies.
- Money rules (D19) and a dash for a missing price are unchanged.

### EP-A Sign-in
**A-01 Sign-in: Google and email with verification, password reset, session handling, email sender** (8 pts, Must)
As a collector, I want to sign up with Google or email and password so that I can save my cards.
- Google and email plus password sign-up work; email accounts must verify before saving data (N5, N9).
- Password reset works by email; one account per verified email.
- A guest who tries to add is asked to sign in and returns to the same card.
- Assumption: the email sender depends on Q6.

### EP-J Data jobs and images
**J-01 Catalog, price and FX jobs write to host Postgres and run daily** (5 pts, Must)
As a collector, I want fresh prices every day so that my totals are right.
- `import:catalog`, `ingest:prices` and `ingest:fx` write to the host database.
- The daily `Prices` workflow runs from GitHub Actions (Q2) or on the host (Q3) and stores `source` on every price.
- Prices older than 48 hours show as stale.

**J-02 Card and set images copied to R2, pages use our own storage** (3 pts, Should)
As a collector, I want images to load fast from our own storage.
- Card and set images are copied once to R2.
- Pages read only our own database and storage, with no outside calls.

### EP-T Tests and CI
**T-01 Rewrite Supabase mocks, CI database job on plain Postgres, tests for sign-in, ownership and money** (8 pts, Must)
As the owner, I want the tests green so that I can switch safely.
- The Vitest tests that mocked Supabase are rewritten or removed with the code they covered.
- The CI `database` job runs pgTAP on a plain Postgres container.
- Automated tests cover at least sign-in, data ownership and money calculations.

### EP-C Cutover
**C-01 Cutover: Cloudflare, Sentry, analytics, backup restore tested, domain switch** (5 pts, Must)
As the owner, I want a safe switch so that the old app is the fallback until the new one is proven.
- The host backup is restored once and checked before the domain moves.
- Cloudflare is in front of the domain; Sentry and analytics are on and send no personal data.
- Catalog pages answer in under 1 second from Vietnam, and the 360px layout works.
- The Vercel and Supabase app stays ready as the fallback until the check passes.

## 3. MVP scope and MoSCoW

Must: H-01, D-01, D-02, A-01, J-01, T-01, C-01. Should: J-02. Won't (here): Tailwind redesign, Apple sign-in, post-launch features.
Change from the PRD: none in priority; the PRD's L-features are kept by the current app and are not re-planned.

**Cut order:** C-01 domain switch last (keep fallback), then J-02, then the non-required parts of T-01. H-01, D-01, D-02 and A-01 cannot be cut.

## 4. Estimates

Biggest: D-02 (13), because 237 Supabase call sites in 58 files change; D-01 (8), because RLS and roles depend on Q1; A-01 (8), because the email sender depends on Q6; T-01 (8), because about 25 test files mock Supabase.

## 5. Sprint allocation

| Sprint | Dates | Goal | Points |
|---|---|---|---|
| Sprint 1 | 2026-12-21 to 2026-12-25 | The host answers are known and the database and data layer run on host Postgres. | 24 |
| Sprint 2 | 2026-12-28 to 2027-01-01 | A collector can sign in with Google or email, prices update daily on the host, and the app is ready to switch over. | 29 |

Sprint 1 is 24 points against about 24 hours of capacity, with no buffer. Sprint 2 (dates assumed: the week after Sprint 1) is 29 points, about 20% over the same capacity; if the gate fails or D-02 overruns, cut in the order of section 3. C-01 cannot be done before the trial answers and the Q5 price are known.

## 6. Backlog table

| Sprint | Epic | Story | Points | Status | Dependencies |
|---|---|---|---|---|---|
| Sprint 1 | EP-H Host gate | H-01 Trial host | 3 | To Do | |
| Sprint 1 | EP-D Database and data access | D-01 Schema on host Postgres | 8 | To Do | H-01 |
| Sprint 1 | EP-D Database and data access | D-02 Data access layer | 13 | To Do | D-01 |
| Sprint 2 | EP-A Sign-in | A-01 Sign-in | 8 | Backlog | D-01 |
| Sprint 2 | EP-J Data jobs and images | J-01 Data jobs on host Postgres | 5 | Backlog | D-01 |
| Sprint 2 | EP-J Data jobs and images | J-02 Images on R2 | 3 | Backlog | J-01 |
| Sprint 2 | EP-T Tests and CI | T-01 Tests and CI | 8 | Backlog | D-02, A-01 |
| Sprint 2 | EP-C Cutover | C-01 Cutover | 5 | Backlog | T-01, J-01 |

## 7. Top 5 risks

1. **Host refuses roles, RLS or outside access (Q1/Q2).** Likely: unknown. Impact: option B stops. Mitigation: H-01 first; fall back to option A.
2. **Not all done by 25/12.** Likely: certain. Impact: Sprint 2 (29 points) is over capacity. Mitigation: cut order in section 3; the old app stays live.
3. **D-02 is larger than 13.** Likely: medium. Impact: Sprint 1 spills over. Mitigation: move one feature area at a time; re-estimate after the first 15 files.
4. **No email sender (Q6).** Likely: medium. Impact: no verification or reset, so sign-in is blocked. Mitigation: choose a sending service during H-01.
5. **Backup restore untested or promo price ends 2026-12-31.** Likely: medium. Impact: data loss risk, cost unknown. Mitigation: restore once before cutover; ask for the renewal price (Q5).
