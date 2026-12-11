# Implementation Plan: Board, Definition of Done and Backlog Setup

**Branch**: `tickets/SCRUM-17` | **Date**: 2026-12-12 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/SCRUM-17-board-dod-backlog-setup/spec.md`

## Summary

Mostly documentation and a consistency check. (1) Write `planning/definition-of-done.md` from the sprint plan and the constitution's quality gates, and link it from the README, `CLAUDE.md` and the sprint plan. (2) Compare the 34 stories in plan, CSV and Jira, and fix gaps (Jira descriptions get the plan's criteria). (3) Add a small Vitest test that keeps the plan's backlog table and the CSV in agreement. The board columns were confirmed by the owner, so no board work remains.

## Technical Context

**Language/Version**: TypeScript (Node.js 24), Markdown

**Primary Dependencies**: none new (Vitest already present)

**Storage**: files in `planning/`; Jira is read, and its story descriptions are edited only where a gap is found

**Testing**: Vitest, one new file `tests/backlog-sync.test.ts` (reads `planning/tcgdane-sprint-plan.md` and `planning/tcgdane-backlog.csv`, no DOM)

**Target Platform**: repository and CI (the existing lint, type check and test job)

**Project Type**: web app repository; this ticket touches no app code

**Performance Goals**: N/A

**Constraints**: free tiers only; no secrets; no deletion of Jira issues; no board changes

**Scale/Scope**: 34 stories, 1 new document, 3 link edits, 1 test file

## Constitution Check

| Principle | Result |
|---|---|
| I Decisions table authoritative | Pass. No product decision is touched. |
| II MVP scope | Pass. Nothing added to the product. |
| III to V Data, prices, money | Not affected. |
| VI User data | Pass. No user data, no secrets. |
| VII Free tiers, simplicity | Pass. No new service or dependency. |
| Workflow gates | The DoD document MUST repeat the constitution's gates (Done, Code Review, In Testing) without changing them. A change to a story's sprint, points, dependencies or status MUST be made in both the plan and the CSV; the new test enforces this. |

No violations. Re-checked after design: still no violations.

## Project Structure

```text
planning/definition-of-done.md          new
planning/tcgdane-sprint-plan.md         link to the DoD (section 0)
README.md                               link to the DoD
CLAUDE.md                               link to the DoD (Source of truth list)
tests/backlog-sync.test.ts              new
specs/SCRUM-17-board-dod-backlog-setup/ spec, plan, research, data-model, quickstart, tasks
```

No `contracts/`: the ticket exposes no interface.

## Design

- **DoD document**: sections for the Definition of Done items with how each is checked, the six board columns with the meaning of Code Review and In Testing, and a note that the analytics item applies once analytics exists. Wording follows the constitution (Development Workflow and Quality Gates) and plan section 0. If they ever differ, the constitution wins.
- **Backlog comparison**: read Jira with the search tool (key, summary, points, sprint, description), compare with the plan and CSV, record the table of differences for the PR. Fix: update the Jira description from the plan's criteria; points or sprint differences are fixed in Jira if the plan is right.
- **Guard test**: parse the plan's backlog table (section 6) and the CSV; check same story IDs, and same points, sprint and dependencies per story. Status is ignored (the plan and CSV may differ in notation only if they already do; the test compares what both hold).
