# SCRUM-14: F-02 Database schema v1

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-14
- **Story ID:** F-02
- **Analyzed:** 2026-12-11
- **Verdict:** Ready to start

## Changes since last analysis

Previous: 2026-12-11, Ready to start. Verdict unchanged. Jira was not read again for this update.

- The owner answered question 1 (currency of cost and override price).
- Updated to match: M4, the "include now" note, subtask 3.
- Added: the H-02 merge conflict, changes needed outside this report, the missing-rate gap and the gain/loss note.

## 1. What the ticket asks for

Create the first version of the database, so later stories have somewhere to put cards, prices and users' collections.

- Tables for the catalog (game, set, product, variant), prices (price_point, which records where each price came from), user data (portfolio, holding, watch) and the user profile (with a `plan` field).
- Every change to the database is a numbered migration file kept in the repo.
- Database rules (row-level security) stop one user from seeing or changing another user's data.

No screens and no data import. 3 points, Sprint 0, Must, Jira priority High, status To Do, unassigned, no comments (SCRUM-14).

## 2. User story analysis

**This is a technical task, not a user story.** It is worded "As the owner, I want a game-agnostic schema", but nothing changes for a user; it is groundwork for A-01 and C-01. The format and INVEST checks are skipped.

- **What it is for:** a data model that takes more games and a paid tier later without a rewrite (PRD D2, 8.5; constitution III).
- **Main steps:** set up Supabase → write migrations → add security rules → apply to an empty database → prove with two test users that they cannot reach each other's data.
- **Edge cases:**
  - One TCGplayer product ID carries several finishes, so the product ID alone cannot identify a variant (D18 note).
  - Some cards have no TCGplayer product ID (5% of the sample), no rarity (16%) or no image (26%), so these columns must allow empty values (D18 note).
  - Sealed products have no card number or rarity (PRD 15).
  - A user tries to put a holding into someone else's portfolio.
  - A user tries to change their own `plan`.
  - A signed-out visitor must still read the catalog and prices (PRD US-1.1, plan A-03).
  - Deleting an account must remove all of that user's rows (plan S-01).

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1a | Tables game, set, product, variant, price_point, portfolio, holding, watch, user profile exist (SCRUM-14) | Clear | `set` is an SQL keyword. Proposal: name it `card_set`. |
| 1b | Columns of those tables | Ambiguous | None are listed. PRD 6 gives key attributes, all [Inferred]. Proposal: start from PRD 6 plus the additions below. |
| 1c | price_point has `source` | Clear | |
| 1d | User profile has `plan` | Clear | Proposal: not null, default `free`. |
| 2a | Migrations are versioned | Clear | Test: the files in the repo build the whole schema on an empty database. |
| 2b | Row-level security isolates each user's data | Ambiguous | Which tables, and proven how? Proposal: RLS on **every** table; profile, portfolio, holding and watch readable and writable only by their owner; catalog and price tables readable by anyone and writable only by server jobs. An automated two-user test proves it. |
| M1 | Variant stores TCGdex card ID, TCGplayer product ID and finish | Missing | Required by the D18 note ("What this changes"). C-01 and P-01 need them. |
| M2 | Uniqueness rules so imports and the price job can be re-run | Missing | C-01 and P-01 must be idempotent. Proposal: unique external IDs plus finish on variants; one price_point per (variant, date, source). |
| M3 | Prices, holdings and watches reference the variant | Missing | Constitution III. Not in the ticket. |
| M4 | Money columns are exact decimals: market prices in USD; cost and override price in both USD and VND, plus the currency the user typed | Missing | Constitution V (no floating point) and the owner's answer to question 1. |
| M5 | A user cannot change their own `plan` | Missing | A plain "owner can update own profile" rule would allow it. |
| M6 | Deleting a user removes their profile, portfolios, holdings and watches | Missing | Needed by S-01 and constitution VI. Cheapest to set now (cascading deletes). |

The Definition of Done also applies (CI green, preview deploy, no new Sentry errors). PRD 13 lists no analytics event for this work.

**Proposed to leave to later stories,** each with its own migration: FX rate table (P-03), recent searches (C-02), creating the profile and "Main" portfolio at sign-up and blocking unverified users from saving (A-01). Cheap to include now: profile currency preference (P-03, PRD 6) and the holding's override price (H-07).

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-13 F-01 Repo, CI/CD, hosting | Jira link, plan, CSV | Done; CI workflow is in the repo | None |
| SCRUM-15 F-03 Price source decision | Implied (D18 note changes F-02) | Done | None. Its output feeds M1. |
| Supabase account and project | Implied by the stack | Unknown. No Supabase variables in `.env.example`, no `supabase/` folder | Does not block writing migrations. Blocks completion. |
| Docker, for a local Supabase | Implied, for local testing | Not installed (`docker` and `supabase` commands not found) | Neither, if tests run in CI or against a hosted project. |
| SCRUM-18 A-01 Email sign-up | Jira link, plan | Backlog | Blocked by this ticket |
| SCRUM-21 C-01 Catalog import | Jira link, plan | Backlog | Blocked by this ticket |

The `tickets/SCRUM-14` branch exists and has no commits beyond `main`.

## 5. Conflicts between Jira, sprint plan and PRD

Points, sprint, dependency (F-01), priority and acceptance criteria agree between Jira, the sprint plan and the CSV.

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| External IDs on variant | Not mentioned | Not mentioned | D18 points to the decision note, which says F-02 needs them | Follow the note. Add M1 to the ticket and plan. |
| Where grade lives | Not mentioned | P-06 shows prices by company and grade | PRD 6 puts grade on Variant; PRD 4.3 lists grade company and grade among holding fields | Variant only (constitution III, `CLAUDE.md`). Fix PRD 4.3. |
| Sprint 0 end date | Ends Dec 14, 00:00 (UTC+7) | Dec 7-11 | 12.1: week 1 | Keep the plan's dates; correct the Jira sprint if it matters. |
| When holdings merge (against the owner's answer to question 1) | H-02 not read; the plan says same variant and condition | H-02: same variant and condition merges quantity | 4.3: same variant and condition merges [Inferred] | Follow the owner: merge only when variant, condition, purchase date and cost all match. |

**Resolved on 2026-12-11:** the answer to question 1 is recorded as PRD D19 and reflected in constitution V, `CLAUDE.md`, and H-02 and P-03 (sprint plan, and Jira SCRUM-31 and SCRUM-27). The merge conflict above no longer exists. Still to check: whether P-03's 5-point estimate covers past FX rates.

## 6. Technical approach and subtasks

Supabase CLI with SQL migrations in `supabase/migrations/`. No app code or Supabase client library yet.

1. **Set up Supabase.** Create the free project, add the CLI as a dev dependency, run `supabase init`, add variable names to `.env.example`. *Check:* the CLI links to the project.
2. **Catalog and price migration:** game, card_set, product (type card or sealed), variant, price_point. Include M1-M4 and seed the Pokémon game row. *Check:* applies to an empty database; a duplicate price point is rejected.
3. **User data migration:** profile, portfolio, holding, watch, with cascading deletes. Holding has a purchase date (default today), cost and override price each in USD and VND with the entered currency, and no unique rule on (portfolio, variant). The converted amount may be empty (proposal, see question 1). *Check:* deleting a test user leaves no rows behind; two rows of the same variant with different purchase dates are accepted.
4. **Security rules** for every table, including protection of `plan` and the check that a holding's portfolio belongs to the user. *Check:* Supabase's security advisor reports no table without RLS.
5. **Database tests** (`supabase test db`) for two users and a signed-out visitor, run in a new CI job, where Docker is available. *Check:* the job fails if a policy is removed.
6. **Apply to the hosted project and document:** commands in `CLAUDE.md`/README, status in the sprint plan and CSV.

**Size:** 3 points (about 9 hours) looks tight with first-time Supabase setup and tests in CI; 5 would not surprise me. Estimate not changed.

## 7. Risks and open questions

1. **Answered by the owner: in which currency are cost per unit and the override price stored?** Both USD and VND, plus the currency the user typed.
   - The holding has a purchase date, defaulting to today. The entered amount is converted at that date's FX rate, in either direction (VND to USD or USD to VND), and both amounts are saved. Later rate changes do not alter them.
   - Editing the amount or the purchase date converts again.
   - A portfolio can hold several rows of the same variant when purchase date, cost or condition differs, so the holding table has no unique rule on (portfolio, variant). H-02 merges quantity only when all of them match.
   - Proposed details: if a date has no rate, use the latest earlier one; the override price uses the rate of the day it is set.
   - Follow-ups: P-03 needs historical daily rates (no source checked yet), and constitution V should mention the stored VND amounts.
   - Gap (proposal, not yet agreed): "latest earlier rate" fails when the purchase date is older than every stored rate, such as a card bought in 2019. Choose an FX source with long history; if a date still has no rate, save only the entered amount, so the converted column must allow empty values.
   - For H-05: cost is fixed at the purchase-date rate while market value uses today's, so gain/loss percent will differ between USD and VND. This follows from the answer; cover it with a unit test and consider a note in the UI.
2. **How long will price history fit in the free database?** D18 measured 45,837 price rows for one day, about 16.7 million a year. At an assumed 100-150 bytes per row with index, that is 5-7 MB a day, which would fill a 500 MB limit in roughly 2.5-3.5 months. Both the row size and the Supabase limit are unverified. Proposal: keep price_point narrow (no surrogate ID), measure after the first real runs, and decide on thinning old data in P-02. It also limits any backfill from TCGCSV archives.
3. **Does a Supabase project already exist, and is one project enough for both preview and production?** Proposal: one project until beta.
4. **Which condition values does a holding allow?** The PRD lists none. Proposal: NM, LP, MP, HP, DMG. Note that the chosen price source gives prices per finish, not per condition, so condition will not change market value.

**Other risks**
- Supabase can pause idle free projects (plan risk 4).
- A table created without RLS in Supabase is reachable with the public key, hence "RLS on every table".
- Sprint 0 ends today by the plan, so this may spill into Sprint 1, where A-01 and C-01 wait on it.

## 8. Verdict

**Ready to start.** The only recorded dependency, F-01, is done, and the price source is decided. The gaps are column-level details with sensible proposals that can be settled while writing the migrations. Question 1 is answered, so the holding table can be written.
