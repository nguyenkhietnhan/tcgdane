# SCRUM-160: [Host] Keep regular database backup copies off Vibe Host once collectors have data

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-160
- **Story ID:** No matching story (task found in SCRUM-146)
- **Analyzed:** 2026-12-26
- **Verdict:** Decided by the owner on 2026-12-26 (see section 9)

## 1. What the ticket asks for

Decide how often a database copy is taken off the host, where it is kept and for how long; make copies that way; try one restore from such a copy.

## 2. User story analysis

An operations task, so no story format or INVEST check. Edge cases: a copy holds collectors' personal data; the computer is off on the day; a restore needs the roles the dump does not hold.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Frequency, place and retention decided and recorded in `planning/` | Clear | Owner's decision: where personal data is stored |
| 2 | Copies made that way, no password in the repository | Clear | |
| 3 | One restore from an off-host copy tried | Clear | Needs a copy from the host, so the owner |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| Decision on place and retention | Ticket | Not made | Blocks the work |
| A downloaded host backup | `vibehost-deploy-steps.md` section 6 | Owner step | Blocks criterion 3 |

## 5. Conflicts between Jira, sprint plan and PRD

None found. The constitution (line 113) requires a downloadable backup, a copy off the host and a tested restore before the domain switch.

## 6. Technical approach and subtasks

**Proposal, not agreed:** written steps, weekly: download the host's latest automatic PostgreSQL backup from the dashboard into an encrypted folder on the owner's computer (outside the repository); keep the last 8 weekly copies and delete older ones; once, restore one copy into the local Docker database and compare row counts. A scheduled job is the alternative, but needs outside database access switched on and a stored password.

## 7. Risks and open questions

1. Is weekly, on your own computer in an encrypted folder, kept for 8 weeks, acceptable? Up to a week of collectors' changes can be lost that way.
2. Old copies keep the data of deleted accounts until they expire; the privacy text (SCRUM-154) should say so.

## 8. Verdict

Not ready. Needed: your answer to question 1. The steps can then be written; the restore is yours to run. Not urgent: the ticket says it is needed once real people sign up. The automatic gate was not run for the same reason.

## 9. Owner decision (2026-12-26)

The owner accepted question 1: weekly, on their own computer in an encrypted folder, kept for 8 weeks. Recorded in `planning/decisions/D21-database-backups.md`. Criterion 1 is met. Criterion 2 is a weekly manual download (no password is stored anywhere). Criterion 3, the restore test, stays with the owner and needs a copy from the host.

- Open: the privacy text (SCRUM-154) must say old copies keep deleted accounts' data for up to 8 weeks.
