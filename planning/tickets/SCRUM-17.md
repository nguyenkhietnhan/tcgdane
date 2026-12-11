# SCRUM-17: F-05 Board, DoD, backlog setup

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-17
- **Story ID:** F-05
- **Analyzed:** 2026-12-12
- **Verdict:** Ready to start

## 1. What the ticket asks for

Three things, all about how the work is managed, not the product:

- The Jira board has six columns.
- All stories exist in Jira with acceptance criteria and points.
- The Definition of Done (DoD) is written down.

1 point, Sprint 0 (ends 2026-12-13, tomorrow), priority High, labels Must and EP0, epic SCRUM-5. Jira status is **To Do**. No comments, no links. Plan and CSV agree with Jira (1 point, S0, no dependencies).

## 2. User story analysis

**Type: setup chore (technical task), typed "Story".** It has no user-facing outcome. The INVEST check is skipped. The description has no "As a..." line.

- **What it is for:** the owner and every later ticket rely on a known board, a complete backlog and an agreed DoD. The `run-ticket` pipeline moves tickets between these exact columns.
- **Main steps:** check the board columns, check the 34 stories against the plan, write the DoD in a place the repository holds.
- **Edge cases:**
  - Much of this already exists. The plan (section 0) defines the six columns and the DoD, and Jira already holds 34 stories (SCRUM-13 to SCRUM-46) with points and sprints that match the plan. The work is to verify, fix gaps and make the DoD durable, not to build from scratch.
  - Jira shows the status "To Do" with status category "In Progress". This is probably a workflow setting worth a look. It does not block anything.
  - Sprint 0 ends tomorrow. The ticket is small, but there is little slack.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Board has the 6 columns | Ambiguous | Which six? Plan section 0 names them: Backlog, To Do, In Progress, Code Review, In Testing, Done. Columns also need statuses mapped to them. Unknown today: the board configuration cannot be read through the tools used here. The owner must check it in Jira. |
| 2 | All stories exist | Clear | The plan lists 34 stories, and Jira has 34 story issues. P-06 is unscheduled (no sprint) by design. |
| 3 | Each story has acceptance criteria | Ambiguous | Some Jira descriptions carry a story line and "Acceptance criteria:" (SCRUM-18). Others, such as SCRUM-32, hold only the criteria text. "Has criteria" needs a test: a non-empty description that states testable conditions, matching the plan. |
| 4 | Each story has points | Clear | Checked: all 34 have points, and they match the plan and CSV. |
| 5 | DoD is written down | Ambiguous | One line already exists in plan section 0. "Written down" does not say where. Proposal: a standalone document linked from `README.md` and `CLAUDE.md`. |
| Missing | DoD is usable | Missing | The DoD says "no new Sentry errors" and "analytics event added where the PRD lists one" (PRD section 13). No analytics tool exists yet, so that part cannot be checked today. The DoD should say so. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| None | Plan, CSV | n/a | No blockers. |
| F-01 to F-04 (SCRUM-13 to 16) | Context | Done | Nothing needed from them. |
| Owner access to Jira board settings | Implied | Unknown | Blocks only criterion 1, if columns are wrong. |

This ticket blocks nothing in the plan. In practice the `run-ticket` pipeline depends on the board's column names.

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Story count, points, sprints | 34 stories, points and sprints match | Same | n/a | None needed |
| Status of F-05 | To Do (category In Progress) | To Do | n/a | Expected progress. Check the category setting. |
| DoD wording | Not in Jira | One line in plan section 0 | PRD 12 and 13 mention analytics events | Copy the plan's DoD, and add how each item is checked |
| Sprint names | "Sprint 0", then "S1" to "S4" | S0 to S4 | n/a | Cosmetic. Rename if the owner wants. |
| Stray issue | SCRUM-4 "Subtask 2.1", Backlog, no parent | Not in plan | n/a | Probably a leftover from project creation. Owner decides: delete or ignore. Not deleted by this work. |

## 6. Technical approach and subtasks

Proposal, not agreed. Mostly documentation. Roughly 1 to 2 hours, so 1 point looks right.

1. **Verify the backlog against the plan.** Compare Jira stories with the plan and CSV (key, title, points, sprint, criteria present). Fix any gap in Jira, or in the plan and CSV together (CLAUDE.md rule). Check: a written result in the PR, with zero differences.
2. **Write the DoD.** Create `planning/definition-of-done.md`: the plan's DoD, the meaning of *Code Review* and *In Testing*, and how each item is checked (CI jobs, preview deploy, Sentry, analytics event when one exists). Link it from `README.md`, `CLAUDE.md` and plan section 0. Check: links resolve, and the text matches plan section 0.
3. **Board columns.** The owner checks Jira (Board settings, Columns) for the six columns and statuses. Manual task. If the columns differ, the owner fixes them. Check: a comment on the ticket stating the result.
4. **Optional guard test.** A Vitest test that parses the CSV and the plan's backlog table and checks that they agree on story, points, sprint and dependencies. Check: `npm test`. This is the only code, and only if cheap.

## 7. Risks and open questions

1. Where should "written down" live? Proposal: `planning/definition-of-done.md`, linked from README and CLAUDE.md. A different place would change only the file path.
2. Are the board columns right? Unknown. Only the owner can check this (manual task, subtask 3).
3. What to do with the stray SCRUM-4? Proposal: leave it and mention it to the owner. Deleting Jira issues is outside this ticket.
4. The "analytics event" DoD item has no tool behind it yet. Proposal: keep the item and mark it "applies once analytics exists".

Risk: Sprint 0 ends 2026-12-13. A manual board check may slip. Low impact.

## 8. Verdict

**Ready to start.** There are no blockers, the scope is small, and the open questions have sensible proposals that can be settled during the work. The board-column check is manual and does not stop the documentation work.

## 9. Auto review

- **Gate:** ASK
- **Reviewed:** 2026-12-12
- **Round:** 1

### Defects
None. Form is complete, verdict agrees with section 8, and the Jira facts (1 point, Sprint 0 ending 2026-12-13, To Do, no comments, parent SCRUM-5, plan section 0 wording for columns and DoD) match the sources.

### Needs owner
1. Does the Jira board (Board settings, Columns) have exactly the six columns Backlog, To Do, In Progress, Code Review, In Testing, Done, each mapped to a status? Proposal: the owner checks it and states the result (or fixes the columns) in a comment on SCRUM-17. Why you: acceptance criterion 1 needs an action in Jira board settings that the tools here cannot read, it is not done yet, and the ticket cannot be finished without it.

### Auto-accepted
- Where the DoD lives → `planning/definition-of-done.md`, linked from `README.md`, `CLAUDE.md` and plan section 0; it holds the plan's DoD, the meaning of Code Review and In Testing, and how each item is checked.
- "Analytics event added" DoD item has no tool yet → keep it and mark it "applies once analytics exists".
- How to test "each story has acceptance criteria" → non-empty description with testable conditions matching the plan; verify and fix gaps in Jira (or in plan and CSV together).
- Optional CSV-versus-plan guard test → build it only if cheap.

### Notes
- Stray issue SCRUM-4 "Subtask 2.1": leave it, do not delete; mention it to the owner.
- Status "To Do" with category "In Progress", and the "Sprint 0" / "S1" sprint names, are cosmetic and do not affect the work.

### Owner answers
1. Board columns: the owner confirmed on 2026-12-12 that the board has exactly the six columns Backlog, To Do, In Progress, Code Review, In Testing, Done, each mapped to a status. Criterion 1 is met; no board change is needed.
