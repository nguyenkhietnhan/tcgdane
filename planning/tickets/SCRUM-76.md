# SCRUM-76: [Release] Let /run-regression-test release to main as a minor or major version

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-76
- **Story ID:** No matching story
- **Analyzed:** 2026-12-16
- **Verdict:** Ready to start

## 1. What the ticket asks for

A sprint-end regression should be able to release `main` as the next minor or major version instead of the next patch. The owner picks the bump when starting `/run-regression-test`; the skill confirms it and marks the merge commit (`[bump:minor]` or `[bump:major]`); the release workflow reads the marker and tags accordingly.

## 2. User story analysis

This is a technical task (release tooling for the owner), not a user story: it has no user-facing outcome in the app. INVEST is skipped.

- Who and why: the owner, so a sprint-end release needs one tag and no second manual workflow run.
- Main flow:
  1. `/run-regression-test latest minor`.
  2. Green suite; the skill asks the owner to confirm the bump; PR into `main` merged with a subject ending `[bump:minor]`.
  3. `release.yml` on the push reads the marker and tags `vX.(Y+1).0` with a GitHub Release.
  4. The skill checks that tag, reports it on the Regression ticket and merges `main` back into `dev`; dev builds follow as `vX.(Y+1).1-dev.N`.
- Edge cases: no marker (patch); marker text mentioned in a body or in the middle of a subject (must not bump); unknown marker such as `[bump:huge]` (patch); workflow run again on an already tagged commit (no second tag); manual `workflow_dispatch` (its `bump` input still decides); push to `dev` with a marker, for example a fast-forward of `main` into `dev` (ignored); the owner declines the confirmation.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | No marker gives the next patch | Clear | |
| 2 | `[bump:minor]` gives vX.(Y+1).0, `[bump:major]` gives v(X+1).0.0 | Ambiguous | "head commit message" vs "a subject ending in": where the marker may stand. Proposal: only at the end of the first line (the subject) |
| 3 | A re-run on a tagged commit creates no second tag | Clear | Already in `release.yml`; must be kept |
| 4 | After a sprint-end regression, `main` has one new tag; dev follows | Clear | Only observable at the next real regression run |
| 5 | lint, typecheck and tests pass | Clear | |
| 6 | Skill asks the user to confirm the bump before merging | Ambiguous | Always, or only for minor and major? Proposal: only minor and major, so a default patch run stays unattended. Declining: do not merge, stop |
| 7 | Skill step 5.5 checks the resulting tag | Clear | Expected tag = highest stable tag raised by the bump |
| 8 | Root `CLAUDE.md` describes the new flow | Clear | |

The example numbers are dated: `v0.2.16` is already released (PR #59) and the current dev build is `v0.2.17-dev.1`, so the next minor is still `v0.3.0` but the next patch is `v0.2.17`. This does not change the behaviour.

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-67 build versions | Ticket | Done | Met; `release.yml`, `next-tag.ts` and tests exist on `dev` |
| `run-regression-test` skill | Repository | Exists | Met |

No blockers. This ticket blocks nothing.

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Planned work | Task in sprint S1, no story ID | No matching story | Silent | Leave the plan and CSV unchanged, as for other tooling tickets (SCRUM-67, SCRUM-73) |

## 6. Technical approach and subtasks

1. `apps/web/src/lib/release/next-tag.ts`: add `bumpFromMessage(message): Bump` (marker at the end of the subject line; otherwise patch), still with no imports. Vitest tests in `apps/web/tests/release/next-tag.test.ts`.
2. `apps/web/scripts/next-version.ts`: accept the commit subject (for example `--message`) and use it when no `--bump` is given.
3. `.github/workflows/release.yml`: on push, pass `git log -1 --format=%s HEAD` through a quoted shell variable (never interpolated into the script text); `workflow_dispatch` keeps its `bump` input. The re-run guard stays.
4. `.claude/skills/run-regression-test/SKILL.md`: bump argument (default patch), state file field, confirmation before the merge, `gh pr merge --merge --subject "... [bump:x]"`, expected-tag check in step 5.5, ticket comment in step 6, final report.
5. Root `CLAUDE.md`, "Build versions": the new flow.

Size: small, well under 1 point.

## 7. Risks and open questions

1. Confirm the bump always or only for minor and major? (Proposal: minor and major only.)
2. Marker position: end of the subject line only? (Proposal: yes.)

Risks: the workflow change is only proven on a real push to `main`, which this ticket does not do; unit tests of the parsing and a local run of `next-version.ts` cover the logic.

## 8. Verdict

**Ready to start.** The only dependency is done, and both open questions have a safe, simple default that can be settled while specifying.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-16
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- Is the bump confirmed always, or only for minor and major? → Always, including the default patch, right before the PR is merged into `main`, as the ticket text says ("Before merging into main, ask the user to confirm the bump"). This replaces the proposal in sections 3 and 7. The skill states the version tag it expects and waits for the answer; this is an explicit exception to its "keep going, never end your turn" rule, and the run resumes from the state file.
- What happens if the user declines the confirmation? → Do not merge. Save the state, comment on the Regression ticket with what is needed, leave it not Done, and stop.
- Where may the marker stand? → Only at the end of the first line (subject) of the head commit message, ignoring trailing whitespace, exactly `[bump:minor]` or `[bump:major]`. A marker in the body or in the middle of the subject, or any other value, gives patch.
- How does the workflow choose the bump? → On push to `main`, pass the head commit subject to `next-version.ts` through a quoted environment or shell variable and pass no `--bump` (today the workflow always passes `--bump patch`). `workflow_dispatch` keeps using its `bump` input. Pushes to `dev` ignore the marker.
- How is the skill argument given? → Optional second argument after the version: `patch` (default), `minor` or `major`; for example `/run-regression-test latest minor`. The chosen bump is kept in the state file so a resumed run uses it.
- Which tag does step 5.5 expect? → The highest stable tag before the merge raised by the chosen bump. That tag, not `v<V>`, is used in step 5.5, the Regression ticket comment and the final report. The comment says, for example, "build 0.2.16-dev.N released as v0.3.0".
- How is "one new tag on main after a sprint-end regression" tested in this ticket? → Unit tests of the marker parsing and a local run of `next-version.ts`; the live check happens at the next real sprint-end regression.

### Notes
- To keep patch runs unattended (confirm only minor and major), the owner can record that under Owner answers; it then overrides the first auto-accepted line.
- After a minor or major release the tag `v<V>` is never created, so the skill's "Before starting" check on `v<V>` no longer detects that this version was released. The "`<BR>` is not already merged into `main`" check still does.
- The sprint plan's Jira release versions (v0.2.0, v0.3.0, ...) are separate from the git build tags; this ticket changes neither the plan nor the CSV.

### Owner answers
(Left for the owner. Keep whatever is written here.)
