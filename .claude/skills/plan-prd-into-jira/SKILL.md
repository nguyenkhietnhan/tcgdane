---
name: plan-prd-into-jira
description: Turn a requirement/PRD file into an Agile delivery plan (epics, user stories with acceptance criteria, MoSCoW MVP, story points, sprints with goals, backlog table, top 5 risks). Acts as Product Owner and Scrum Master. Asks clarifying questions first and waits for answers. Use when the user gives a PRD or requirements doc and asks for sprint planning, a backlog, or a breakdown into epics and stories.
---

# Plan PRD into Jira (Product Owner + Scrum Master)

Input: a path to a requirement file (the skill argument). If no path is given, ask for one. Optional inputs the user may also give: team size and roles, sprint length, velocity, board workflow. Default board: Backlog, To Do, In Progress, Code Review, In Testing, Done. Default sprint length: 2 weeks.

This is a two-phase workflow. Never run phase 2 before the user has answered phase 1.

## Phase 1: Clarify (stop after this)

1. Read the requirement file fully. Also read any decisions, open questions, and constraints it contains. Do not re-ask what the document already answers.
2. Ask **at most 10** clarifying questions, in one message, and then stop. Each question gets a proposed **default** so the user can reply "yes" or "OK" to accept all. Tailor the questions to the document. Cover these areas, skipping any already settled:
   - **Team and velocity.** If the team is one person, convert "devs, QAs, designers" into capacity: hours per sprint, and a rough points-per-sprint guess. Ask if real velocity data exists.
   - **Board workflow.** If there is no separate reviewer or QA, propose that Code Review = self-review plus CI, and In Testing = automated tests plus a manual smoke test.
   - **Start date and fixed dates** (holidays, launch targets).
   - **Sprint 0** content and length.
   - **Blocking decisions** the document leaves open (data source, vendor, platform).
   - **MoSCoW disagreements**, such as a "Should" item that other features depend on.
   - **Horizon.** MVP only in detail, or later phases too.
   - **Compliance and legal** stories (privacy, terms, deletion, licensing).
   - **Non-functional targets** to convert into acceptance criteria.
   - **Output format.** A Markdown file, plus a CSV for Jira/Trello/GitHub Projects.

## Phase 2: Plan (after the user answers)

Treat "yes" or "OK" as accepting the defaults. Produce, in order:

1. **Assumptions.** Team, cadence with real dates, velocity, point scale (Fibonacci, state what 1 point means in hours), board column meanings, definition of done, stack and data-source assumptions.
2. **Epics and user stories.** Each story has an ID, a title, points, a one-line "As a ... I want ... so that ..." and 2 or 3 testable acceptance criteria. Reuse the requirement document's own IDs where they exist. Include foundation, compliance, and test or launch stories even when the document does not list them.
3. **MVP scope and MoSCoW.** Must / Should / Could / Won't. Call out every change from the source document's priorities and why. Give a **cut order** for when time runs short.
4. **Estimates.** Fibonacci. Name the biggest estimates and the reason each is large or uncertain.
5. **Sprint allocation.** Sprint 0 plus enough sprints for the MVP. Each sprint has a **Sprint Goal** (one sentence, user-visible outcome), a point total near the stated velocity, and dependencies that never point to a later sprint. Leave unscheduled Should items in a clearly labeled row.
6. **Backlog table** with exactly these columns: `Sprint | Epic | Story | Points | Status | Dependencies`. Sprint 0 stories start as To Do, everything else as Backlog.
7. **Top 5 risks.** For each: likelihood or impact, what breaks, and a mitigation. Rank by severity. Be specific to this project, not generic.

## Output

- Write the full plan to a Markdown file next to the requirement file (for example `planning/<project>-sprint-plan.md`). If the user agreed, also write `<project>-backlog.csv` with columns `Sprint,Epic,ID,Story,Points,MoSCoW,Status,Dependencies`.
- In chat, show the sprint goals, the backlog table, the biggest risks, and any change to the source priorities. Do not paste the acceptance criteria again. Link the files.
- Check that the sprint totals add up and that no dependency points forward before reporting.
- Do not commit the files unless asked.

## Rules

- Do not invent requirements. If something is not in the document or the user's answers, mark it as an assumption.
- Stay within the stated scope. Later phases are an outline only.
- Keep estimates honest: say when velocity is a guess and recommend re-measuring after Sprint 1.
