# TCG Dane Constitution

## Core Principles

### I. Decisions Tables Are Authoritative

- The Decisions tables override anything else in their PRD: D1-D19 in `planning/tcgdane-prd.md`
  (including older answers in section 14) and N1-N11 in `planning/tcgdane-prd-v3.md`.
- Where the two tables differ, the v3 table MUST win for the move to Vibe Host (for example N5
  replaces D16, N7 replaces D12). `planning/tcgdane-prd.md` keeps governing the current Next.js app
  until it is retired. A decision v3 does not replace is kept (see "Kept from v1" in the v3 PRD).
  The earlier Rails and MatBao Cloud Server decisions are replaced in v3 (N3, N6); the stack is
  the one in "Technology and Product Constraints".
- A decision in state **Proposed** (N6, N7, N11 today) is not binding. Nothing MUST be bought or built
  on it until the owner confirms it and the table says Confirmed.
- Where the sprint plan's MoSCoW differs from the PRD, the sprint plan MUST be followed.
- Specs and plans MUST NOT contradict a decision. A change of decision MUST be recorded in the
  table first.
- Edits to PRD claims MUST keep the `[Observed]` and `[Inferred]` distinction.

Rationale: the PRD was reverse-engineered, so assumptions must stay separable from decisions.

### II. Launch Scope Discipline

- The launch MUST be a web app for Pokémon TCG (English catalog only), for users in the United
  States and Vietnam (D1-D3, N8).
- The UI MUST be English only (D13).
- Sign-in MUST be Google or email and password with email verification (N5, N9). Apple sign-in
  MUST NOT be in the first launch; it is added later, after the owner decides on Apple's
  membership. One account per verified email.
- The launch MUST NOT include a scanner, social features, native apps, billing or paywalls
  (D3, D5, D6).
- When the scanner ships after launch, it MUST be free to all users at first (D7).
- Existing user data from the old app MUST NOT be migrated (N10).

Rationale: one person delivers every role (D8), so unplanned scope directly delays launch.

### III. Game-Agnostic, Variant-Centric Data Model

- The schema MUST follow game → set → product → variant, with no Pokémon-only structure (D2).
- Prices, holdings and watches MUST attach to the variant (finish, language, grade), not the
  product.
- The user profile MUST have a `plan` field from the start, although the launch gates nothing.

Rationale: more games and a paid tier must be addable without a rewrite or a migration.

### IV. Traceable, Pluggable Price Data

- Prices MUST be fetched automatically through APIs behind a pluggable adapter (D4).
- Every price point MUST store its `source`.
- Daily price snapshots MUST start on day one, because chart history is built from them. History
  before that MAY be backfilled once from TCGCSV's daily archive, downloaded slowly.
- The launch MUST work on free data sources, with no paid API key required (D14).
- TCGCSV is the price source and TCGdex the catalog source and price fallback (D18).
  Code outside the adapter MUST NOT depend on a specific provider.
- Pages MUST read only our own database; they MUST NOT call price, catalog or image sources.
  Card and set images MUST be copied once to our own storage.

### V. Correct Money and Currency

- Market prices MUST be stored in USD and converted to VND with a daily FX rate (D1).
- An amount a user enters (cost per unit, price override) MUST be stored in both USD and VND,
  together with the currency it was entered in. It MUST be converted at the FX rate of the
  purchase date, or for a price override, of the day it is set. If that date has no rate, the
  rate of the nearest earlier date MUST be used, or if there is none, of the nearest later
  date. Later rate changes MUST NOT alter the stored amounts (D19).
- VND MUST be displayed rounded to the nearest 1,000.
- Vietnam local prices MUST be represented only by the holding-level manual price override
  (D15). The launch MUST NOT add a local marketplace source.
- A missing price MUST show as a dash and be left out of profit/loss, with a note.
- Every money calculation (value, gain/loss, conversion, rounding, override, quantity merge)
  MUST have unit tests.

Rationale: wrong price math destroys trust in a portfolio tracker.

### VI. User Data Isolation and Control

- Only the owner of a collection MUST be able to read or change it. Ownership checks MUST be
  enforced on the server (and by row-level security wherever the database offers it) and MUST
  have automated tests.
- Passwords MUST be hashed. Secrets MUST live in the server's environment or secret settings and
  MUST NOT be committed or sent to the browser.
- Errors MUST be reported to Sentry without personal data.
- The launch MUST let users delete their account, removing their personal data and collections.

### VII. Budget and Solo-Operable Simplicity

- Price and catalog sources MUST be free (D14). Hosting MAY carry a monthly fee within the
  budget the owner has confirmed (N7, replaces D12). Until N7 is Confirmed, no paid service
  MUST be bought.
- A new service or dependency that needs payment MUST be approved by amending the Decisions
  table first.
- Designs SHOULD prefer one codebase, one server and few moving parts, so one person can operate
  it (D8).

## Technology and Product Constraints

- Stack in the code on `dev`: Next.js; PostgreSQL with the schema and row-level security in `db/`;
  sign-in in the app with Better Auth (email and password with verification, and Google); mail over
  SMTP, to a local inbox in development; images through a storage adapter (a local folder, or
  Cloudflare R2); daily jobs on GitHub Actions; Sentry. Every address and secret comes from an
  environment variable.
- Planned hosting (`planning/vibehost-migration-plan.md`, a draft until the owner approves it): the
  app and PostgreSQL on the MatBao Vibe Host Basic plan, Cloudflare in front for DNS, TLS and
  caching, R2 for images, Tailwind for the interface, web analytics. A plan that departs from this
  stack MUST state why.
- The move depends on the host allowing database roles and row-level security and outside access
  for the jobs (questions Q1 and Q2 of the plan). If it does not, the fallback is to keep Supabase
  and move only the web app.
- Until the move is done and checked, the older Next.js on Vercel and Supabase app (on `main`)
  stays deployed as the fallback (the domain can be switched back). `supabase/` is its schema and
  is not changed.
- The host runs the server; we MUST still keep a database backup we can download, store a copy
  off the host, and test one restore before the domain is switched. Files the app writes at
  runtime are not backed up by the host, so images MUST live on our own object storage.
- Verification and reset emails MUST go through a separate sending service.
- Product and domain name: TCG Dane (D17).
- Page response SHOULD be under 1 second for catalog pages from Vietnam, and screens MUST work
  from a 360px phone up. Prices older than 48 hours MUST be marked stale.
- Limits of the chosen server and services (memory, disk, outbound traffic, job runtime) MUST be
  considered in any plan that adds data volume or scheduled work.
- Images and card text belong to their owners: source terms MUST be checked before launch, and
  content MUST be removed on a valid request.

## Development Workflow and Quality Gates

- A story is Done only when its acceptance criteria are met, CI is green, it is deployed to the
  preview or the server, there are no new Sentry errors, and any analytics event listed in the
  PRD is added.
- Code Review means a self-review of the diff with CI lint and type check green. In Testing means
  automated tests pass and a manual smoke test on the deployed app is done.
- The per-ticket process (spec, plan, tasks, review) applies to the move. Automated tests MUST
  cover at least sign-in, data ownership and money calculations.
- A change to a story's sprint, points, dependencies or status MUST be made in both
  `planning/tcgdane-sprint-plan.md` and `planning/tcgdane-backlog.csv`.
- `README.md` MUST be updated when the product summary, stack or sprint dates change.
- Jira writes through the backlog import MUST follow a dry run and explicit approval.

## Governance

- This constitution governs how specs, plans, tasks and code are produced. The PRD Decisions
  tables govern product decisions; if they conflict, this document MUST be amended to match.
- Amendments MUST be made by the owner through a reviewed change that states the reason and
  updates the version and amendment date.
- Versioning is semantic: MAJOR for removing or redefining a principle, MINOR for adding a
  principle or materially expanding guidance, PATCH for wording and clarifications.
- Every implementation plan and self-review MUST check compliance with these principles. A
  deviation MUST be written down in the plan with its justification.
- `CLAUDE.md` holds runtime development guidance and MUST stay consistent with this document.

**Version**: 2.2.0 | **Ratified**: 2026-12-09 | **Last Amended**: 2026-12-23

Amendment 2.2.0 (2026-12-23, SCRUM-133): the stack description follows the code (plain
PostgreSQL, Better Auth, local inbox, storage adapter). No principle changes.

Amendment 2.1.0 (2026-12-21): drops the Rails rebuild and the MatBao Cloud Server (N3, N6). The
stack is Next.js on MatBao Vibe Host with the database and sign-in moved off Supabase (draft plan
in `planning/vibehost-migration-plan.md`); the shorter task-list process is removed; the backup
and email rules are reworded for a managed host. Principles II to VI are unchanged.

Amendment 2.0.0 (2026-12-20): adds the v2 Decisions table (N1-N10) and the Rails rebuild; redefines
principles I (two tables), II (Google and email sign-in, Apple later; no data migration) and VII
(paid hosting within a confirmed budget, replaces D12); replaces the Next.js stack with Rails on
MatBao; adds server operation, backup and email rules; allows a shorter process for the rebuild.
