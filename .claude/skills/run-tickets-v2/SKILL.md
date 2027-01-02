---
name: run-tickets-v2
description: Run one Jira ticket automatically from analysis to merged-into-dev - analyze, gate, specify, clarify, plan, tasks, implement, commit locally, code review, fix, move the ticket to In Testing, implement and review the Playwright tests, push once and open the PR, wait for CI, merge the PR into dev, move the ticket to Done and create tickets for the open items.
argument-hint: "<ticket key, e.g. SCRUM-18> [no test for QA | no run test for QA | only regression test for QA]"
disable-model-invocation: true
---

# Run a ticket

Take one ticket from analysis to **Done** without waiting for the user: code, code review, **In Testing**, automated Playwright tests, merge into `dev`, and tickets for the open items. The run ends once the ticket is merged into `dev`; the regression run and the merge into `main` are not part of it.

```
analyze → gate → [In Progress] → specify → clarify → test cases → plan → tasks → implement
        → commit locally → [Code Review] → review ─ good ──→ [In Testing]
                                            └─ needs fixes → [In Progress] → implement → commit → review again
[In Testing] → implement Playwright tests → commit → review Playwright tests ─ pass ──→ sync with dev → push once → open PR + review comment
                                                  └─ fail → fix → commit → rerun (max 3)
             → wait for CI → merge PR into dev → [Done] → final report → create-jira-ticket for each ticket-worthy open item (step 11; skipped if this ticket was itself made by step 11) → checkout latest dev (step 12) → end
No automation test cases, or qa_mode "none" → skip the Playwright steps (8, 9.1-9.3), still push once, wait for CI and merge into dev → [Done]
qa_mode "regression" → steps 8-9 only for cases labelled automation + regression
qa_mode "no-run" → steps 8-9 as usual, but the Playwright specs are only written, type-checked and code-reviewed, never run
```

Ticket:

```text
$ARGUMENTS
```

If no ticket key is given, ask for one. One ticket per run.

### QA option (optional, after the key)

Read the rest of the argument, after the key, as the QA option (case-insensitive, wording may vary slightly):

| Argument | `qa_mode` | Effect |
| --- | --- | --- |
| none | `full` | Steps 8 and 9 as written: every case labelled `automation` or `regression`. |
| `no test for QA` | `none` | Do **not** run steps 8 and 9.1-9.3. No Playwright is implemented, reviewed or run. Still do 9.4-9.6 (sync with `dev`, push once, open the PR, green CI, merge into `dev`), then step 10 and on. |
| `no run test for QA` | `no-run` | Run steps 8 and 9 for every case labelled `automation` or `regression`, but **never run a Playwright spec** (not in step 8, not in the review, not after a merge from `dev`). The specs are still written, type-checked (`npm run typecheck -w @tcgdane/e2e-web`) and code-reviewed, to save time. |
| `only regression test for QA` | `regression` | Run steps 8 and 9 only for cases labelled **both** `automation` and `regression`. Cases that are only `automation` (ticket-only specs under `e2e/web/tickets/<KEY>/`) are not implemented, reviewed or run. |

If the option is anything else, ask which of the four is meant. Save `qa_mode` in the state file, and keep it when resuming (a new option given on resume replaces it). Name the mode in the PR comment, the Jira comment in step 10 and the final report.

## Rules for the whole run

- **Keep going. Never end your turn between steps.** The user is not watching. The run ends only after step 12, or at a stop listed under "Stopping". A finished sub-skill is not the end of the run.
  - When a sub-skill says "reply in chat", "give the user a summary", "ask which to do next" or "suggested next command" (`analyze-jira-ticket` step 6 does this), do not treat that as your final message. Skip the chat reply, or keep it to at most one line, and in the same turn save the state file and make the next tool call.
  - Every message you write while a step is still ahead must be followed by a tool call in that same turn. Text with no tool call ends the turn and stops the run, so write progress notes only together with the next tool call.
  - Before you write any text without a tool call, check: is the run finished (step 12 done) or stopped under "Stopping"? If not, go on to the next step instead.
  - The only text-only ending is the final report (or a stop message).
- **Invoke each step with the Skill tool** and follow it, except where this file says otherwise. Where they differ, this file wins.
- **Each retry loop runs at most 3 times.** Then stop (see "Stopping"). Never get past a loop by weakening it: no ticking unfinished tasks, deleting or skipping tests, or dropping a requirement.
- **Merges**: the ticket's pull request may be merged into `dev` only in step 9, once the required checks are green. Never merge anything else (in particular, never merge `dev` into `main`), force-push, delete a branch, use `--delete-branch`, apply anything to the hosted database or production settings, spend money, or put a secret in a file, commit or comment (the repository is public).
- **One push.** Nothing is pushed before step 9.4, which pushes once and opens the pull request. Later pushes are only to fix a failing CI check or a merge conflict. Commit locally in between.
- `CLAUDE.md` rules for branches and commits apply throughout.

## State and resuming

Keep `.specify/run/<KEY>.json` up to date (it is ignored by git):

```json
{ "step": "implement", "analysis_retries": 0, "implement_retries": 0, "review_retries": 0, "e2e_fix_retries": 0, "qa_mode": "full", "pr": null }
```

Create it (and the `.specify/run/` folder) as the very first action of the run, before step 1, with `step` set to `analyze`, and write it after every step and after every sub-skill returns, before starting the next one. Use these `step` values in order: `analyze`, `gate`, `specify`, `clarify`, `testcases`, `plan`, `tasks`, `implement`, `commit`, `code-review`, `in-testing`, `e2e-review`, `merged-dev`, `open-items`, `done`. If it exists when the run starts, continue from that step with those counts, after checking that the branch, files, PR (`pr` is null until step 9.4) and Jira status still match it. If the run stopped because a counter reached 3 and the user has started it again, reset that counter.

## Before starting

Check these, and stop if one fails:

- Jira is reachable and the ticket is a story or task that is not already Done. If it is In Testing, continue from step 8 (check that no PR of this branch is already merged).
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

## 3a. Generate test cases

Invoke `generate-testcases` with the path of `specs/<KEY>-*/spec.md` as its input file (not the Jira key). It writes `planning/testcases/<KEY>_TestCases.md`, which is committed with the ticket's work in step 6. Overwrite an existing file. Mention the file in the PR description.

## 4. Plan and tasks

Invoke `speckit-plan`, then `speckit-tasks`. If the plan fails its constitution check and cannot be changed to pass, stop.

## 5. Implement

Invoke `speckit-implement`. If it asks whether to continue with unchecked checklist items, read them: fix what you can in the spec; continue if what remains would not change what gets built; otherwise stop.

Then check the result yourself:

- unticked tasks in `tasks.md`
- `npm run lint`, `npm run typecheck`, `npm test` (and the database commands in `CLAUDE.md` if `supabase/` changed and Docker is available)

While there are unfinished tasks or failing checks, add 1 to `implement_retries` and invoke `speckit-implement` again, telling it what is left.

**Manual tasks** (need the hosted database, a dashboard, an account or a physical device) are not retried and stay unticked. List them for the PR. If merging without one would break production, such as code that needs a migration that is not applied yet, stop before moving the ticket to In Testing in step 7, and say so on the ticket.

## 6. Commit locally

Nothing is pushed in steps 6 to 9.3. The pull request does not exist yet; the one push of a normal run is in step 9.4.

1. Commit the ticket's work on `tickets/<KEY>`. Check `git status` first so nothing unrelated or secret is included.
2. Move the ticket to **Code Review**.

## 7. Code review

The review runs on the local branch. Do not wait for CI here: step 5 already ran lint, type check and tests, and CI is waited for once, in step 9.5.

1. Note the head commit: `git rev-parse HEAD`.
2. Invoke `speckit-review` with the Skill tool for the ticket, in this session (no agent). It returns the verdict and, for each blocker, the file path, line number, problem and suggested fix.
3. `speckit-review` is read-only and waits for the user afterwards. Do not wait: in the same turn, go on to "Decide" below, which does the commenting and fixing. Nothing in this skill merges the pull request.

Decide:

- **Good**: verdict is Ready to merge.
- **Needs fixing**: verdict is Fix first.
- **Cannot tell**: stop.

### If good

1. **Do not push or merge yet.** The push and the pull request are in step 9.4, the merge in step 9.5, after the Playwright tests are reviewed.
2. Comment on the ticket: `Code review passed. Looks good to me. Reviewed commit <sha> (local; the pull request is opened in step 9)`, plus what was checked, any non-blocking findings and manual steps still to do.
3. Keep the review report (verdict, what was checked, findings of every round and how each was fixed) for the pull request comment in step 9.4.
4. Move the ticket to **In Testing**.
5. Save the state file with `step` set to `in-testing` and go on to step 8.

### If it needs fixing

1. If `review_retries` is already 3, comment on the ticket with the findings (step 2) and then stop.
2. Comment on the ticket with the round, the number of issues, and one line each: `path:line`, the problem and the suggested fix. There is no pull request to review yet, so nothing is posted on GitHub.
3. Move the ticket back to **In Progress**.
4. Add 1 to `review_retries`. Add the findings to `tasks.md` as unticked tasks under `## Review fixes (round <n>)`.
5. Run step 5 (implement, with its own retry count reset), then step 6 (commit locally, move the ticket to Code Review), then step 7 again.

## 8. Implement the Playwright tests

**Skip check.**
- If `qa_mode` is `none`: do not run `implement-playwright-tests` or `review-playwright-tests` and do not run any Playwright spec. Note "Playwright skipped (qa_mode: no test for QA)" for the PR comment and the final report, save the state file with `step` set to `e2e-review`, and go to step 9 points 4-6 (sync with `dev`, push once, open the PR, wait for green CI, merge into `dev`), then step 10 and on.
- Otherwise read `planning/testcases/<KEY>_TestCases.md`. If `qa_mode` is `full` and no case is labelled `automation` and none is labelled `regression`, or `qa_mode` is `regression` and no case is labelled both `automation` and `regression`, there is nothing to automate: skip exactly as above, with the note "No automation or regression test cases, Playwright skipped" (for `regression`: "No regression test cases, Playwright skipped").
- Otherwise continue below.

1. Invoke `implement-playwright-tests` with `planning/testcases/<KEY>_TestCases.md`. If `qa_mode` is `regression`, tell it to implement only the cases labelled `automation` and `regression` (to `e2e/web/regression/<folder>/`) and to leave the ticket-only `automation` cases alone. Its run of the new specs must pass; if a test fails because of an app bug rather than a test mistake, do not weaken the test (see step 10 for how failures are handled). If `qa_mode` is `no-run`, tell it to write the specs and type-check them only: it must not run any spec (skip its run and per-case result steps) and must report the cases as "written, not run".
2. Commit the specs and anything else the skill produced on `tickets/<KEY>` (`<KEY>: add Playwright tests`). Do not push.
3. Save the state file with `step` set to `e2e-review`.

## 9. Review the Playwright tests, push once, merge into dev

If step 8 was skipped, do only points 4-6 here. If `qa_mode` is `regression`, point 1 reviews only the regression cases (the agent must not report the skipped ticket-only cases as missing) and the Playwright run covers only the regression specs written for this ticket. If `qa_mode` is `no-run`, no Playwright spec is run anywhere in this step: the review is a code review of the specs, and "Playwright run green" and "run the specs again" below do not apply (type-check the specs instead).

1. Note the head commit (`git rev-parse HEAD`). Start a fresh `general-purpose` agent to run `review-playwright-tests` for the ticket, so the tests are not judged by whoever wrote them. Ask it to return the verdict, the test run result (for `no-run`, tell it not to run any spec and to report "not run (qa_mode: no run test for QA)"), and for each problem the file path, line number, problem and suggested fix. The skill's "read-only" and "ask the user" rules apply to that agent only; you do the fixing. Skip its Jira report step 10 (you post the report yourself).
2. **If there are failures or lines to fix**:
   - If `e2e_fix_retries` is already 3, comment on the ticket with the full report (see "If still failing" below) and stop.
   - Add 1 to `e2e_fix_retries`, fix every finding and failing test (never skip, loosen or delete a test to make it pass), run the specs again (`no-run`: type-check them instead), commit (`<KEY>: fix Playwright tests (round <n>)`), do not push, and review again from point 1.
   - **If still failing after 3 fix rounds**: comment on the ticket with the full report, leave the ticket In Testing and stop, showing the user the report. The commits are only local on `tickets/<KEY>`.
3. **If the review passes** (all cases covered, no findings, Playwright run green; for `no-run`: all cases covered, no findings, specs type-check): keep the report for the pull request comment in point 4, headed by a pass block, for example:

   ```
   ✅ PASS - Playwright review
   Cases automated: <n>/<n>   Run: <passed> passed, 0 failed (no-run: "not run, code review only")   Commit: <sha>
   ```

   then the per-case verdicts and any non-blocking notes.
4. **Sync with `dev`, push once, open the pull request.**
   1. `git fetch origin`. If the branch is behind `origin/dev`, `git merge origin/dev`, then rerun `npm run lint`, `npm run typecheck`, `npm test` (and the database commands in `CLAUDE.md` if `supabase/` changed and Docker is available) and, unless Playwright was skipped or `qa_mode` is `no-run`, the Playwright specs of this ticket. Resolve only trivial conflicts; otherwise abort the merge and stop.
   2. Check `git status` shows nothing unrelated or secret, then `git push -u origin tickets/<KEY>`. In a normal run this is the only push.
   3. Invoke `write-pr-description`. Add a "Manual steps" section if there are manual tasks.
   4. If the branch has no open PR, create one: `gh pr create --base dev --head tickets/<KEY> --title "<KEY>: <title>" --body-file <file>`. Put the body file in a temporary folder, not the repository. If a PR is already open, update its body with `gh pr edit`, and if its base is not `dev`, change it with `gh pr edit <number> --base dev`. Save the number in the state file (`pr`).
   5. Post one comment on the PR: the code review report from step 7 (every round, with the findings and how each was fixed), then the Playwright report from point 3 or the skip note, and the `qa_mode`.
5. Wait for CI: `gh pr checks <number> --watch`. If no checks have appeared yet, wait and try again; no checks is not the same as passing. If one fails, fix it like in step 7 (counts against `review_retries`), commit, push and wait again; a CI fix or a conflict (below) is the only reason for a second push. When all required checks are green, merge into `dev`: `gh pr merge <number> --merge` (never `--delete-branch`). If it cannot be merged because of conflicts, merge `origin/dev` into the branch, resolve only trivial conflicts, rerun the checks and the Playwright specs (not for `no-run`), push and try again; otherwise stop.
6. Save the state file with `step` set to `merged-dev`.

## 10. Move the ticket to Done

Move the ticket to **Done** and comment: `Pull request merged into dev: <PR URL>. Playwright tests reviewed and passing.` (If Playwright was skipped, say `No automation test cases, Playwright skipped.` or, when `qa_mode` is `none`, `Playwright skipped (no test for QA).` instead of the second sentence. If `qa_mode` is `regression`, say `Regression Playwright tests reviewed and passing (ticket-only tests not run).` If `qa_mode` is `no-run`, say `Playwright tests written and code-reviewed, not run (no run test for QA).`) Save the state file with `step` set to `open-items`.

## 11. Tickets for the open items

Run this only after the ticket's pull request has been merged into `dev` and the ticket is Done, and after the final report below has been given to the user. Skip it if the run stopped earlier or the report lists no ticket-worthy items (step 12 still runs after a finished run).

**No chains.** Skip this step, and say so in the report, if `<KEY>` is itself a ticket made by this step. It is one when its description has the line `Found in <OTHER-KEY> (run-tickets-v2 open items)` (written in step 2 below) or an issue link of type Relates to the ticket where it was found. Its open items stay in the final report and in a comment on `<KEY>`; they do not become tickets. This ends the chain after one level.

1. List the open items from the final report: non-blocking review findings, known gaps, follow-ups, and anything left for later. Leave out manual steps that belong to the ticket itself. Then keep only the **ticket-worthy** items: something broken (Bug), a real gap against the spec or acceptance criteria, or technical or user-facing work that needs an owner's decision or real effort. Do not create tickets for style nits, naming, small refactors, wording, "could be nicer" ideas or anything fixed in minutes; list them in the final report as "not ticketed" with one line each, and leave them there. One kept item is one ticket; do not merge unrelated items.
2. For each kept item invoke `create-jira-ticket` with the item's facts: what happens today, why it is a problem, a suggested fix, the files, and the key of this ticket (`<KEY>`) and its PR as the place it was found. The description must contain the line `Found in <KEY> (run-tickets-v2 open items)`, which the no-chains rule above checks. Pick the type from the item, usually **Improvement**; **Bug** for something broken, **Task** for technical work, **Story** only for a new user-facing capability. Priority follows the skill's rules; a small edge case is Low.
3. Approval is given in advance for these tickets: run the duplicate check and, if there is no duplicate, create the ticket without asking. If there is a likely duplicate, do not create it; comment on the existing ticket instead and say so in the report. Do not set a sprint, assignee or parent.
4. Put in the ticket only the decision that explains the item (for example why a design was chosen). Do not copy the whole list of decisions made on the user's behalf; those stay in the analysis report, the spec's Clarifications and the pull request.
5. Link each new ticket to `<KEY>` as an issue link (type **Relates**; for example SCRUM-51, SCRUM-52 and SCRUM-53 are linked to SCRUM-23). Do it right after creating the ticket, with the Atlassian connector (`editJiraIssue` with an `issuelinks` update, or `discover` for a create-issue-link operation if that fails). A mention in a comment is not a link. Check the link on the new ticket afterwards. If the connector cannot create it after one retry, say so in the report instead of skipping it silently. Also comment on `<KEY>` with the new keys. Then tell the user the keys, types and links.
6. Make no changes to the repository in this step. Go on to step 12.

## 12. Back to the latest dev

Run this as the last action of a run that finished (ticket merged into `dev` and Done), also when step 11 was skipped. Do not run it when the run stopped under "Stopping": the user may need the ticket branch.

1. `git status --porcelain` must be empty. If it is not, do not switch and do not stash, commit or discard anything; say so in one line and end the run.
2. `git fetch origin`, then `git switch dev` (if `dev` does not exist locally: `git switch --track origin/dev`), then `git pull --ff-only origin dev`.
3. Check `git branch --show-current` prints `dev` and that `git log -1 --format=%H` equals `git rev-parse origin/dev`. Save the state file with `step` set to `done`, and end the run.

## Stopping

Stop only when this file says to, or when something fails that you cannot fix (a tool, login or permission problem). Then:

1. Save the state file.
2. If the ticket is already past the gate, comment on it with what stopped the run and what is needed. Leave its status as it is.
3. Tell the user the same, and that `/run-tickets-v2 <KEY>` continues from there after they have dealt with it. If they answered questions, write the answers under "Owner answers" in the report first.

## Final report

A few lines: ticket status, PR link (merged into `dev`), the Playwright test results, retries used in each loop, decisions made on the user's behalf (from section 9 and the spec's Clarifications), manual steps left, and the open items (number them). Ticket-worthy ones become tickets in step 11, unless this ticket was itself made by step 11; the rest are listed as "not ticketed".
