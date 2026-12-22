# Implementation Plan: Trial host gate (option A or B)

**Branch**: `tickets/SCRUM-108` | **Date**: 2026-12-21 | **Spec**: [spec.md](spec.md)

**Input**: `specs/SCRUM-108-trial-host-gate/spec.md`

## Summary

A spike on the MatBao Vibe Host 7-day trial. A probe script tests the database abilities (Q1), a
temporary GitHub Actions workflow tests outside access (Q2), a throwaway app shows that the host
can run our kind of app, and a scheduled job is tested if outside access is refused (Q3). The other
answers come from the trial panel and the host's support. The owner then picks option A or B, and
the planning documents are reworded to match.

## Technical Context

**Language/Version**: Node.js 24, TypeScript or plain JavaScript for the probe, SQL

**Primary Dependencies**: Next.js 16.5.1 and React 19.3.1 (the real app's versions), `pg`; all
inside the throwaway folder only

**Storage**: the trial PostgreSQL database; made-up rows only

**Testing**: the probe's printed results and the checks in [quickstart.md](quickstart.md). No
Vitest or pgTAP tests, because no product code changes

**Target Platform**: Vibe Host trial (assumed to have the Basic plan's limits); GitHub-hosted
runners for the outside connection

**Project Type**: spike (research with throwaway code)

**Performance Goals**: none

**Constraints**: nothing paid; no real user data; no secrets in the repository, Jira or chat; 7-day
trial; decision by 2026-12-23 (proposal); `apps/web/` and `supabase/` unchanged

**Scale/Scope**: 6 questions, 1 small app, 1 decision. The ticket is 3 points (about 9 hours)

No item is left as NEEDS CLARIFICATION. What the host can do is unknown, and finding it out is the
work itself; [research.md](research.md) says how each answer is obtained and judged.

## Constitution Check

| Principle or rule | Before research | After design |
|---|---|---|
| I. Proposed decisions (N6, N7, N11): nothing bought or built on them | Pass: the trial is free and its code is thrown away | Pass |
| I. A change of decision is recorded in the table first | Pass: PRD v3 is edited before the other documents | Pass |
| II. Launch scope | Pass: nothing for collectors | Pass |
| III to V. Data model, prices, money | Not affected | Not affected |
| VI. Secrets and user data | Pass: owner enters secrets; made-up data | Pass: the probe and workflow print no connection details |
| VII. Budget | Pass: 0 VND | Pass |
| Constraints: the move depends on Q1 **and Q2**, else keep Supabase | **Deviation**, see below | Deviation, justified; amendment is part of this work |

## Project Structure

### Documentation (this feature)

```text
specs/SCRUM-108-trial-host-gate/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── checklists/requirements.md
└── tasks.md             # made by /speckit-tasks
```

No `contracts/`: the spike exposes no interface.

### Source Code (repository root)

```text
spikes/vibehost-trial/        # throwaway; not an npm workspace; own package.json and lockfile
├── app/                      # one page reading one database value
├── probe/                    # Q1 checks, outside-connection check, scheduled-job script
└── README.md                 # says it is throwaway

.github/workflows/
└── vibehost-probe.yml        # temporary; runs on pushes to tickets/SCRUM-108; removed before merge

planning/
├── vibehost-migration-plan.md   # answers Q1-Q6, decision, corrections
├── tcgdane-prd-v3.md            # N6, N7, N11 states
└── tcgdane-v3-sprint-plan.md    # fallback rule, migration count

CLAUDE.md                                  # fallback rule
.specify/memory/constitution.md            # fallback rule; owner approves
```

**Structure Decision**: the spike lives in `spikes/vibehost-trial/`, outside `apps/web/` and the
npm workspaces, so lint, tests and the Vercel build do not see it. Being a subfolder of this
repository, it also answers whether the host can build from such a layout. Whether to delete the
folder after the decision is the owner's call.

## Order of work

1. Write the probe and the app, and check them against a local database before the trial starts,
   so no trial day is spent on our own bugs.
2. Owner opens the trial (day 1). Q1 and Q4 versions first, then Q2.
3. Q3 if Q2 is "no". Deploy the app. Send support the questions on day 1.
4. Record the answers, take the decision, reword the documents, remove the workflow.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Fallback rule differs from the constitution and N11: option B survives a refused outside connection if the host runs the jobs itself | Owner's choice on 2026-12-21 (spec FR-008) | Keeping "Q1 or Q2 is no" would drop option B although the jobs can run on the host |
