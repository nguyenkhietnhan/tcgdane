# SCRUM-30: H-01 Portfolio CRUD

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-30
- **Story ID:** H-01
- **Analyzed:** 2026-12-18
- **Verdict:** Ready to start

## 1. What the ticket asks for

A signed-in user can keep several portfolios: create, rename and delete them. Deleting one that holds something asks first. "Main", made at sign-up, cannot be deleted. There is no limit on how many.

## 2. User story analysis

- **Who:** a signed-in, verified collector. **What:** several portfolios. **Why:** not stated (PRD US-3.1 gives examples: "Binder", "Sealed", "For sale").
- **Format:** "As a user, I want several portfolios." has no "so that".

| Criterion | Mark | Reason |
|---|---|---|
| Independent | Pass | Needs only A-01, which is Done. |
| Negotiable | Pass | Layout is open. |
| Valuable | Pass | Prerequisite for H-02. |
| Estimable | Pass | The table and access rules exist. |
| Small | Pass | 3 points. |
| Testable | Partial | "Main" and "non-empty" need defining (section 3). |

**Main flow:** open Portfolio, see the list (at least "Main"), create a named one, rename it, delete it.

**Edge cases:** empty or blank name; name over 100 characters (database check); duplicate names; renaming "Main"; deleting "Main" by a direct API call; deleting a portfolio already deleted in another tab; signed out; failed read or write; an account with no portfolio (made before the sign-up trigger).

**Suggested rewrite (proposal):** "As a collector, I want several named portfolios, so that I can keep parts of my collection apart."

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Create a portfolio | Clear | Name rules come from the schema: not blank, at most 100 characters. |
| 2 | Rename a portfolio | Ambiguous | Whether "Main" can be renamed. Proposal: yes; protection follows the portfolio, not its name. |
| 3 | Delete a portfolio | Clear | Holdings go with it (database cascade; PRD 4.3 alternate). |
| 4 | Deleting a non-empty portfolio asks for confirmation | Ambiguous | "Non-empty" = has at least one holding. Proposal: an empty one is deleted without asking. |
| 5 | "Main" cannot be deleted | Ambiguous | By name or by being the sign-up portfolio. Proposal: the sign-up portfolio, marked in the database and refused there, not only hidden in the UI. |
| 6 | No limit on portfolios | Clear | No plan check (PRD US-3.1). The list must not silently cut off. |
| 7 | Signed-out, error and empty states | Missing | Signed out keeps the existing sign-in prompt (A-03). A failed read or write shows an error and keeps what was typed. |
| 8 | Data isolation | Missing | Already enforced by row-level security (F-02, A-01); tests should cover the new actions. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-18 A-01 sign-up, default "Main" | Jira link, plan, CSV | Done | None. |
| `portfolio` and `holding` tables, row-level security | repo | Present | None. |
| SCRUM-31 H-02 Add holding | Jira link | Backlog | Blocked by this ticket. No UI creates holdings yet, so non-empty cases are tested with seeded rows. |
| Migration applied to the hosted database | implied | Owner step | Needed for database protection of "Main" in production. The app must keep working before it is applied. |

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Sprint S2 dates | Active, 2026-12-16 to 12-22 | Dec 28 to Jan 8 | Silent | No effect on this ticket. |

No conflict in scope, criteria, points (3), priority or dependencies.

## 6. Technical approach and subtasks

1. Migration: `portfolio.is_default`, set by the sign-up trigger and backfilled (oldest portfolio per user), at most one per user; column grants so a user cannot set it; delete policy refuses the default. Account deletion still removes it (cascade is not subject to row-level security). pgTAP tests.
2. Data layer: list portfolios with holding counts; name validation shared by create and rename. Vitest.
3. Server actions for create, rename and delete, each checking the user. Vitest.
4. `/portfolio` UI: list, create form, rename, delete with confirmation when non-empty, errors. Vitest.
5. Browser tests from the test cases.

Size: 3 points (about 9 hours) looks right.

## 7. Risks and open questions

1. Can "Main" be renamed? Proposal: yes, it stays undeletable.
2. Are duplicate names allowed? Proposal: yes; neither the PRD nor the plan asks for uniqueness.
3. Is an empty portfolio deleted without confirmation? Proposal: yes.

Risk: production reads must not depend on the new column until the migration is applied; treat the oldest portfolio as the default when the column is absent.

Definition of Done: PRD section 13 lists no portfolio event, and there is no analytics tool.

## 8. Verdict

**Ready to start.** The only dependency is Done and the schema exists. The open points are small and have proposals that stay within the ticket.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-18
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- Can "Main" be renamed? → Yes. Protection from deletion follows the default portfolio (the sign-up one), not its name.
- Which portfolio is protected as "Main"? → The one marked `portfolio.is_default` (set by the sign-up trigger, at most one per account). The database refuses its deletion by a signed-in user, the server action refuses it too, and the UI does not offer it. A signed-in user cannot set or change the mark on insert or update. Account deletion still removes it. Another portfolio that a user names "Main" can be deleted.
- How are existing accounts marked? → The migration marks, per account, the oldest portfolio (changed in code review: the sign-up one, even if renamed). Until the column exists in a database, the app picks the default by the same rule.
- What about an account with no portfolio (made before the sign-up trigger)? → The same migration creates a default "Main" for every account that has none. Until it is applied, the page shows an empty list with the create form.
- Are duplicate names allowed? → Yes.
- Which names are valid? → Not blank and at most 100 characters, the same rule for create and rename.
- What counts as non-empty? → At least one holding. An empty portfolio is deleted without asking; a non-empty one asks first, and its holdings are deleted with it.
- How are non-empty cases tested before H-02? → With holding rows seeded by the test.
- Signed-out and error states → Signed out keeps the existing sign-in prompt. A failed read or write shows an error and keeps what was typed.
- Data isolation → Existing row-level security applies; tests cover create, rename and delete.
- Must the new migration be on the hosted database before the work is built and merged? → No. The app works without it, and the pull request lists applying it as an owner step.

### Notes
- Until the migration is applied to the hosted database, "Main" is protected only by the app; a direct API call could still delete it.
- Jira shows S2 as 2026-12-16 to 12-22; the sprint plan says Dec 28 to Jan 8. No effect on this ticket.
- PRD section 13 has no portfolio event, so none is added.

### Owner answers
(Left for the owner. Keep whatever is written here.)
