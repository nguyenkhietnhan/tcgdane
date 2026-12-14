---
name: run-ticket
description: Run one Jira ticket automatically from analysis to release - analyze, gate, specify, clarify, plan, tasks, implement, open the PR, code review, fix, move the ticket to In Testing, implement and review the Playwright tests, merge the PR into dev, move the ticket to Done, run the regression suite on dev and merge dev into main through a pull request, without review.
argument-hint: "<ticket key, e.g. SCRUM-18>"
disable-model-invocation: true
---

# Run a ticket

Take one ticket from analysis to **Done** without waiting for the user: code, code review, **In Testing**, automated Playwright tests, merge into `dev`, regression run on `dev`, a pull request from `dev` to `main`, merged without review, and tickets for the open items.

```
analyze → gate → [In Progress] → specify → clarify → update Jira ticket → test cases → plan → tasks → implement
        → pull request → [Code Review] → review ─ good ──→ [In Testing]
                                            └─ needs fixes → [In Progress] → implement → review again
[In Testing] → implement Playwright tests → commit, push → review Playwright tests ─ pass ──→ PR comment (pass)
                                                  └─ fail → PR line comments → fix → rerun (max 3)
             → merge PR into dev → [Done] → regression suite on dev ─ pass ──→ create PR dev → main, merge it without review → end
                                                  └─ fail → rerun up to 3 times → still failing → Jira bug
No automation test cases → skip the Playwright steps (8, 9.1-9.3), still wait for CI and merge into dev → [Done]
No specs under e2e/web/regression → skip the regression run, create and merge the PR dev → main
dev merged into main, clean dev → final report → create-jira-ticket for each open item (step 12) → end
```

Ticket:

```text
$ARGUMENTS
```

If no ticket key is given, ask for one. One ticket per run.

## Rules for the whole run

- **Keep going. Never end your turn between steps.** The user is not watching. The run ends only after step 12, or at a stop listed under "Stopping". A finished sub-skill is not the end of the run.
  - When a sub-skill says "reply in chat", "give the user a summary", "ask which to do next" or "suggested next command" (`analyze-jira-ticket` step 6 does this), do not treat that as your final message. Skip the chat reply, or keep it to at most one line, and in the same turn save the state file and make the next tool call.
  - Every message you write while a step is still ahead must be followed by a tool call in that same turn. Text with no tool call ends the turn and stops the run, so write progress notes only together with the next tool call.
  - Before you write any text without a tool call, check: is the run finished (step 12 done) or stopped under "Stopping"? If not, go on to the next step instead.
  - The only text-only ending is the final report (or a stop message).
- **Invoke each step with the Skill tool** and follow it, except where this file says otherwise. Where they differ, this file wins.
- **Each retry loop runs at most 3 times.** Then stop (see "Stopping"). Never get past a loop by weakening it: no ticking unfinished tasks, deleting or skipping tests, or dropping a requirement.
- **Merges**: the ticket's pull request may be merged into `dev` only in step 9, and the pull request from `dev` to `main` only in step 11, without a review, once the required checks are green. Never merge anything else, force-push, delete a branch, use `--delete-branch`, apply anything to the hosted database or production settings, spend money, or put a secret in a file, commit or comment (the repository is public).
- `CLAUDE.md` rules for branches and commits apply throughout.

## State and resuming

Keep `.specify/run/<KEY>.json` up to date (it is ignored by git):

```json
{ "step": "implement", "analysis_retries": 0, "implement_retries": 0, "review_retries": 0, "e2e_fix_retries": 0, "regression_reruns": 0, "pr": null }
```

Create it (and the `.specify/run/` folder) as the very first action of the run, before step 1, with `step` set to `analyze`, and write it after every step and after every sub-skill returns, before starting the next one. Use these `step` values in order: `analyze`, `gate`, `specify`, `clarify`, `jira-update`, `testcases`, `plan`, `tasks`, `implement`, `pr`, `code-review`, `in-testing`, `e2e-review`, `merged-dev`, `regression`, `open-items`, `done`. If it exists when the run starts, continue from that step with those counts, after checking that the branch, files, PR and Jira status still match it. If the run stopped because a counter reached 3 and the user has started it again, reset that counter.

## Before starting

Check these, and stop if one fails:

- Jira is reachable and the ticket is a story or task that is not already Done. If it is In Testing, continue from step 8 (check the PR is still open and unmerged).
- `gh auth status` succeeds.
- `git status --porcelain` is empty, or the current branch is already `tickets/<KEY>`.

## 1. Analyze and gate

1. Invoke `analyze-jira-ticket` with the key. (It switches to `tickets/<KEY>`.) When it finishes, its three-item chat reply is not your answer: ignore it, save the state file (`step`: `gate`) and do point 2 straight away in the same turn.
2. Invoke `review-ticket-analysis` in a fresh `general-purpose` agent, so the report is not judged by whoever wrote it.
3. Act on the gate:
   - **PASS**: continue.
   - **FIX**: add 1 to `analysis_retries`, run `analyze-jira-ticket` again, review again.
   - **ASK**: stop, and give the user the questions.

On PASS, move the ticket to **In Progress** (`transitionJiraIssue` with `targetStatus`).

The auto-accepted lines and owner answers in section 9 of `planning/tickets/<KEY>.md` are agreed requirements for every later step.

## 2. Specify

Invoke `speckit-specify` with the key, the ticket's description and acceptance criteria, and the path of the report, including section 9.

Do not present its clarification questions or wait. Leave the `[NEEDS CLARIFICATION]` markers and assumptions in the spec for the next step.

## 3. Clarify

Invoke `speckit-clarify`. Answer each of its questions yourself, one at a time, and let it record the answers:

1. If section 9, the PRD, the constitution or `CLAUDE.md` already answers it, use that.
2. Otherwise take its recommended or suggested answer, after checking it against those sources and choosing the simplest option that meets the ticket.

Also settle every remaining `[NEEDS CLARIFICATION]` marker and any assumption that contradicts those sources.

One exception: if a question is "owner only" as defined in `review-ticket-analysis` (money, legal risk, more personal data or access, scope change, going against a PRD decision, risk to real data, an action only the owner can take), do not answer it. Stop and ask.

## 3a. Update the Jira ticket after specify

`spec.md` is now final, so make the ticket carry the full requirements. Take the `## User Scenarios & Testing` section of `specs/<KEY>-*/spec.md` (user stories with their acceptance scenarios, and Edge Cases), exactly as the spec words it, and put it in the ticket description with `editJiraIssue`:

1. Read the current description with `getJiraIssue`. Keep all of it.
2. Append one section headed `User Scenarios & Testing (from spec.md after clarify)`. If a section with that heading is already there (a rerun), replace it instead of adding a second one.
3. Do not change other fields, the status or the acceptance criteria field. Do not add anything the spec does not say.
4. Read the ticket again and check the section is there and complete. If the edit fails, retry once, then stop (see "Stopping").

## 3b. Generate test cases

Invoke `generate-testcases` with the path of `specs/<KEY>-*/spec.md` as its input file (not the Jira key). It writes `planning/testcases/<KEY>_TestCases.md`, which is committed with the ticket's work in step 6. Overwrite an existing file. Mention the file in the PR description and in the ticket comment in step 6.

## 4. Plan and tasks

Invoke `speckit-plan`, then `speckit-tasks`. If the plan fails its constitution check and cannot be changed to pass, stop.

## 5. Implement

Invoke `speckit-implement`. If it asks whether to continue with unchecked checklist items, read them: fix what you can in the spec; continue if what remains would not change what gets built; otherwise stop.

Then check the result yourself:

- unticked tasks in `tasks.md`
- `npm run lint`, `npm run typecheck`, `npm test` (and the database commands in `CLAUDE.md` if `supabase/` changed and Docker is available)
- invoke `speckit-converge`, which adds any unbuilt work to `tasks.md` as new tasks

While there are unfinished tasks or failing checks, add 1 to `implement_retries` and invoke `speckit-implement` again, telling it what is left.

**Manual tasks** (need the hosted database, a dashboard, an account or a physical device) are not retried and stay unticked. List them for the PR. If merging without one would break production, such as code that needs a migration that is not applied yet, stop before moving the ticket to In Testing in step 7, and say so in the PR and on the ticket.

## 6. Pull request

1. Commit the ticket's work on `tickets/<KEY>`. Check `git status` first so nothing unrelated or secret is included.
2. `git fetch origin`; if the branch is behind `origin/dev`, `git merge origin/dev` and rerun the checks. The `dev` branch is where finished tickets are merged, so the pull request targets `dev`, not `main`. Resolve only trivial conflicts; otherwise abort the merge and stop.
3. `git push`.
4. Invoke `write-pr-description`. Add a "Manual steps" section if there are manual tasks.
5. If the branch has no open PR, create one: `gh pr create --base dev --head tickets/<KEY> --title "<KEY>: <title>" --body-file <file>`. Put the body file in a temporary folder, not the repository. If a PR is already open, update its body with `gh pr edit`, and if its base is not `dev`, change it with `gh pr edit <number> --base dev`.
6. Move the ticket to **Code Review**.
7. Comment on the ticket: `Pull request ready for code review: <PR URL>` plus a one-line summary and the path of the test cases file.

## 7. Code review

1. Wait for CI: `gh pr checks <number> --watch`. If no checks have appeared yet, wait and try again; no checks is not the same as passing.
2. Note the head commit: `gh pr view <number> --json headRefOid`.
3. Start a fresh `general-purpose` agent to run `speckit-review` for the ticket, so the code is not judged by whoever wrote it. Ask it to return the verdict and, for each blocker, the file path, line number, problem and suggested fix.
4. `speckit-review` is read-only and waits for the user afterwards. That applies to the agent; you do the commenting and fixing below. Nothing in this skill merges the pull request.

Decide:

- **Good**: verdict is Ready to merge **and** all CI checks are green.
- **Needs fixing**: verdict is Fix first, or a CI check failed.
- **Cannot tell**: stop.

### If good

1. Comment on the PR (`gh pr comment`): `Looks good to me.` plus what was checked, the reviewed commit SHA and any non-blocking findings.
2. **Do not merge yet.** The merge happens in step 9, after the Playwright tests are reviewed.
3. Comment on the ticket: `Code review passed. Looks good to me. Pull request (not merged yet): <PR URL>, reviewed commit <sha>`, plus manual steps still to do.
4. Move the ticket to **In Testing**.
5. Save the state file with `step` set to `in-testing` and go on to step 8.

### If it needs fixing

1. If `review_retries` is already 3, post the findings (steps 2-3) and then stop.
2. Post one review on the PR with a comment at each place that needs fixing. Write this JSON to a temporary file:

   ```json
   {
     "commit_id": "<sha>",
     "event": "COMMENT",
     "body": "Code review round <n>: <count> issues to fix.",
     "comments": [
       { "path": "src/example.ts", "line": 12, "side": "RIGHT", "body": "<problem>. Suggested fix: <fix>" }
     ]
   }
   ```

   Then run `gh api repos/{owner}/{repo}/pulls/<number>/reviews --input <file>`. GitHub only accepts lines that are part of the diff, so put any other finding (such as a missing file or a CI failure) in `body` with its path and line.
3. Comment on the ticket with a general summary: the round, the number of issues, one line each, and the PR URL.
4. Move the ticket back to **In Progress**.
5. Add 1 to `review_retries`. Add the findings to `tasks.md` as unticked tasks under `## Review fixes (round <n>)`.
6. Run step 5 (implement, with its own retry count reset), then step 6, which commits, pushes, moves the ticket to Code Review and comments, then step 7 again.

## 8. Implement the Playwright tests

**Skip check.** Read `planning/testcases/<KEY>_TestCases.md`. If no case is labelled `automation` and none is labelled `regression`, there is nothing to automate: do not run `implement-playwright-tests` or `review-playwright-tests` and do not run any Playwright spec. Note "No automation or regression test cases, Playwright skipped" in the PR comment and the final report, save the state file with `step` set to `e2e-review`, and go to step 9 points 4-6 (wait for green CI, merge into `dev`), then step 10 and on. Otherwise continue below.

1. Invoke `implement-playwright-tests` with `planning/testcases/<KEY>_TestCases.md`. Its run of the new specs must pass; if a test fails because of an app bug rather than a test mistake, do not weaken the test (see step 10 for how failures are handled).
2. Run `npm run lint` and `npm run typecheck` and fix what they report.
3. Commit the specs and anything else the skill produced on `tickets/<KEY>` (`<KEY>: add Playwright tests`), then `git push`.
4. Save the state file with `step` set to `e2e-review`.

## 9. Review the Playwright tests, then merge into dev

If step 8 was skipped, do only points 4-6 here.

1. Note the head commit (`gh pr view <number> --json headRefOid`). Start a fresh `general-purpose` agent to run `review-playwright-tests` for the ticket, so the tests are not judged by whoever wrote them. Ask it to return the verdict, the test run result, and for each problem the file path, line number, problem and suggested fix. The skill's "read-only" and "ask the user" rules apply to that agent only; you do the commenting and fixing. Skip its Jira report step 10 (you post the report yourself).
2. **If there are failures or lines to fix**:
   - If `e2e_fix_retries` is already 3, post the report (see "If still failing" below) and stop.
   - Post one review on the PR with a comment on the exact line of each problem, using the same `gh api repos/{owner}/{repo}/pulls/<number>/reviews` JSON as in step 7 (`"event": "COMMENT"`). Put findings that are not on a line of the diff in `body` with their path and line.
   - Add 1 to `e2e_fix_retries`, fix every finding and failing test (never skip, loosen or delete a test to make it pass), run the specs again, commit (`<KEY>: fix Playwright tests (round <n>)`), push, and review again from point 1.
   - **If still failing after 3 fix rounds**: comment on the PR and on the ticket with the full report, leave the ticket In Testing and stop, showing the user the report.
3. **If the review passes** (all cases covered, no findings, Playwright run green): comment on the PR with the report, headed by a pass block, for example:

   ```
   ✅ PASS - Playwright review
   Cases automated: <n>/<n>   Run: <passed> passed, 0 failed   Commit: <sha>
   ```

   then the per-case verdicts and any non-blocking notes.
4. Wait for the PR's CI checks to be green (`gh pr checks <number> --watch`). If one fails, fix it like in step 7 (counts against `review_retries`), push, and wait again.
5. Merge into `dev`: `gh pr merge <number> --merge` (never `--delete-branch`). If it cannot be merged because of conflicts, merge `origin/dev` into the branch, resolve only trivial conflicts, rerun the checks and the Playwright specs, push and try again; otherwise stop.
6. Save the state file with `step` set to `merged-dev`.

## 10. Move the ticket to Done

Move the ticket to **Done** and comment: `Pull request merged into dev: <PR URL>. Playwright tests reviewed and passing.` (If Playwright was skipped, say `No automation test cases, Playwright skipped.` instead of the second sentence.) Save the state file with `step` set to `regression`.

## 11. Regression on dev, then merge into main

1. `git fetch origin`, check out `dev` and `git pull`. **If there are no spec files under `e2e/web/regression`, skip the regression run** and go straight to point 2 (merge `dev` into `main`), saying in the ticket comment that there was no regression suite to run. Otherwise run the regression suite (the specs under `e2e/web/regression`, using the project's e2e command from `e2e/web/CLAUDE.md`).
2. **If it passes (or was skipped)**: create a pull request to merge `dev` into `main` (`gh pr create --base main --head dev`; if one is already open, reuse it), then **merge it without a review**: no code review and no waiting for an approval (`gh pr merge --merge`; no force-push, no `--delete-branch`). Wait only for the required checks to be green first. Comment on the ticket with the result, the pull request link and that `dev` was merged into `main`. Switch back to a clean state (on `dev`, no changes) and go to step 12.
3. **If it fails**: run the failing tests again, up to 3 times in total (`regression_reruns`), to tell a flaky test from a real bug.
   - If any rerun passes the failing test, and the suite is green overall, treat it as flaky: note it in the report, and continue as in point 2.
   - If it still fails on all 3 runs, do **not** merge into `main`. Invoke `create-jira-ticket` with the failing test names, the error output, the commit of `dev`, and a link to the ticket. Approval is given in advance for this bug only: create it without asking, after the duplicate check. Link it to `<KEY>`, comment on `<KEY>` with the bug key, and stop.

## 12. Tickets for the open items

Run this only after `dev` has been merged into `main` and the working tree is clean on `dev`, and after the final report below has been given to the user. Skip it if the run stopped earlier or the report lists no open items.

1. List the open items from the final report: non-blocking review findings, known gaps, follow-ups, and anything left for later. One item is one ticket; do not merge unrelated items. Leave out manual steps that belong to the ticket itself.
2. For each item invoke `create-jira-ticket` with the item's facts: what happens today, why it is a problem, a suggested fix, the files, and the key of this ticket (`<KEY>`) and its PR as the place it was found. Pick the type from the item, usually **Improvement**; **Bug** for something broken, **Task** for technical work, **Story** only for a new user-facing capability. Priority follows the skill's rules; a small edge case is Low.
3. Approval is given in advance for these tickets: run the duplicate check and, if there is no duplicate, create the ticket without asking. If there is a likely duplicate, do not create it; comment on the existing ticket instead and say so in the report. Do not set a sprint, assignee or parent.
4. Put in the ticket only the decision that explains the item (for example why a design was chosen). Do not copy the whole list of decisions made on the user's behalf; those stay in the analysis report, the spec's Clarifications and the pull request.
5. Link each new ticket to `<KEY>` as an issue link (type **Relates**; for example SCRUM-51, SCRUM-52 and SCRUM-53 are linked to SCRUM-23). Do it right after creating the ticket, with the Atlassian connector (`editJiraIssue` with an `issuelinks` update, or `discover` for a create-issue-link operation if that fails). A mention in a comment is not a link. Check the link on the new ticket afterwards. If the connector cannot create it after one retry, say so in the report instead of skipping it silently. Also comment on `<KEY>` with the new keys. Then tell the user the keys, types and links.
6. Make no changes to the repository in this step. End the run.

## Stopping

Stop only when this file says to, or when something fails that you cannot fix (a tool, login or permission problem). Then:

1. Save the state file.
2. If the ticket is already past the gate, comment on it with what stopped the run and what is needed. Leave its status as it is.
3. Tell the user the same, and that `/run-ticket <KEY>` continues from there after they have dealt with it. If they answered questions, write the answers under "Owner answers" in the report first.

## Final report

A few lines: ticket status, PR link (merged into `dev`), the link to the merged `dev` → `main` pull request (or the bug key if the regression failed), the Playwright test and regression results, retries used in each loop, decisions made on the user's behalf (from section 9 and the spec's Clarifications), manual steps left, and the open items (these become tickets in step 12; number them).
