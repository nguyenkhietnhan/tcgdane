<!--
Sync Impact Report (remove before committing)

Version change: unfilled template -> 1.0.0 (initial ratification)

Principles added:
  I. Decisions Table Is Authoritative
  II. MVP Scope Discipline
  III. Game-Agnostic, Variant-Centric Data Model
  IV. Traceable, Pluggable Price Data
  V. Correct Money and Currency
  VI. User Data Isolation and Control
  VII. Free Tiers and Solo-Operable Simplicity

Added sections: Technology and Product Constraints; Development Workflow and Quality Gates;
Governance
Removed sections: none

Sources: CLAUDE.md, PRD Decisions table (D1-D18). The Definition of Done, board flow and money
test rule come from the sprint plan; account deletion comes from the PRD MVP list (section 12).

Follow-up TODOs: none for placeholders. Open decision D18 (price source) is tracked in the text.
-->

# TCG Dane Constitution

## Core Principles

### I. Decisions Table Is Authoritative

- The Decisions table (D1-D18) in `planning/tcgdane-prd.md` MUST override anything else in the
  PRD, including older answers in section 14.
- Where the sprint plan's MoSCoW differs from the PRD, the sprint plan MUST be followed.
- Specs and plans MUST NOT contradict a decision. A change of decision MUST be recorded in the
  table first.
- Edits to PRD claims MUST keep the `[Observed]` and `[Inferred]` distinction.

Rationale: the PRD was reverse-engineered, so assumptions must stay separable from decisions.

### II. MVP Scope Discipline

- The MVP MUST be a web app for Pokémon TCG, for users in the United States and Vietnam (D1-D3).
- The UI MUST be English only (D13). Sign-in MUST be email only (D16).
- The MVP MUST NOT include a scanner, social features, native apps, Google or Apple sign-in,
  billing or paywalls (D3, D5, D6, D16).
- When the scanner ships after the MVP, it MUST be free to all users at first (D7).

Rationale: one person delivers every role (D8), so unplanned scope directly delays launch.

### III. Game-Agnostic, Variant-Centric Data Model

- The schema MUST follow game → set → product → variant, with no Pokémon-only structure (D2).
- Prices, holdings and watches MUST attach to the variant (finish, language, grade), not the
  product.
- The user profile MUST have a `plan` field from the start, although the MVP gates nothing.

Rationale: more games and a paid tier must be addable without a rewrite or a migration.

### IV. Traceable, Pluggable Price Data

- Prices MUST be fetched automatically through APIs behind a pluggable adapter (D4).
- Every price point MUST store its `source`.
- Daily price snapshots MUST start on day one, because chart history is built from them.
- The MVP MUST work on free sources, with no paid API key required (D14).
- pokemontcg.io with embedded TCGplayer prices is the working source until spike F-03 settles
  D18. Code outside the adapter MUST NOT depend on that provider.

### V. Correct Money and Currency

- Prices MUST be stored in USD and converted to VND with a daily FX rate (D1).
- VND MUST be displayed rounded to the nearest 1,000.
- Vietnam local prices MUST be represented only by the holding-level manual price override
  (D15). The MVP MUST NOT add a local marketplace source.
- Every money calculation (value, gain/loss, conversion, rounding, override, quantity merge)
  MUST have unit tests.

Rationale: wrong price math destroys trust in a portfolio tracker.

### VI. User Data Isolation and Control

- Row-level security MUST isolate each user's data.
- Secrets MUST live in environment variables and MUST NOT be committed.
- The MVP MUST let users delete their account, removing their personal data and portfolios.

### VII. Free Tiers and Solo-Operable Simplicity

- Hosting, database and price APIs MUST run on free tiers until a budget is set (D12).
- A new service or dependency that needs payment MUST be approved by amending the Decisions
  table first.
- Designs SHOULD prefer one codebase and few moving parts, so one person can operate it (D8).

## Technology and Product Constraints

- Planned stack: Next.js on Vercel, Supabase (Postgres and email auth), a scheduled daily price
  job, and Sentry. A plan that departs from this stack MUST state why.
- Product and domain name: TCG Dane (D17).
- Free-tier limits (project pausing, database size, job limits) MUST be considered in any plan
  that adds data volume or scheduled work.

## Development Workflow and Quality Gates

- A story is Done only when its acceptance criteria are met, CI is green, it is deployed to
  preview, there are no new Sentry errors, and any analytics event listed in the PRD is added.
- Code Review means a self-review of the diff with CI lint and type check green. In Testing means
  automated tests pass and a manual smoke test on the preview deploy is done.
- A change to a story's sprint, points, dependencies or status MUST be made in both
  `planning/tcgdane-sprint-plan.md` and `planning/tcgdane-backlog.csv`.
- `README.md` MUST be updated when the product summary, stack or sprint dates change.
- Jira writes through the backlog import MUST follow a dry run and explicit approval.

## Governance

- This constitution governs how specs, plans, tasks and code are produced. The PRD Decisions
  table governs product decisions; if the two conflict, this document MUST be amended to match.
- Amendments MUST be made by the owner through a reviewed change that states the reason and
  updates the version and amendment date.
- Versioning is semantic: MAJOR for removing or redefining a principle, MINOR for adding a
  principle or materially expanding guidance, PATCH for wording and clarifications.
- Every implementation plan and self-review MUST check compliance with these principles. A
  deviation MUST be written down in the plan with its justification.
- `CLAUDE.md` holds runtime development guidance and MUST stay consistent with this document.

**Version**: 1.0.0 | **Ratified**: 2026-12-09 | **Last Amended**: 2026-12-09
