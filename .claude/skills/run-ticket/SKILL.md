---
name: run-ticket
description: Run one Jira ticket automatically from analysis to an approved, unmerged pull request - analyze, gate, specify, clarify, plan, tasks, implement, open the PR, code review, fix, and move the ticket to In Testing. The merge happens after QA, not in this skill.
argument-hint: "<ticket key, e.g. SCRUM-18>"
disable-model-invocation: true
---

# Run a ticket

Take one ticket from analysis to **In Testing** without waiting for the user. The pull request is **not merged** here: it is merged into `dev` only after QA finishes testing. QA and the merge come after and are not part of this skill (a separate QA workflow will handle them).

```
analyze → gate → [In Progress] → specify → clarify → update Jira ticket → test cases → plan → tasks → implement
        → pull request → [Code Review] → review ─ good ──→ [In Testing] → stop (PR stays open)
                                            └─ needs fixes → [In Progress] → implement → review again
```

Ticket:

```text
$ARGUMENTS
```

If no ticket key is given, ask for one. One ticket per run.

## Rules for the whole run

- **Keep going.** The user is not watching. When a step ends with a question or "suggested next command", handle it as described here and start the next step. A finished sub-skill is not the end of the run.
- **Invoke each step with the Skill tool** and follow it, except where this file says otherwise. Where they differ, this file wins.
- **Each retry loop runs at most 3 times.** Then stop (see "Stopping"). Never get past a loop by weakening it: no ticking unfinished tasks, deleting or skipping tests, or dropping a requirement.
- **Never** merge the pull request, force-push, delete a branch, use `--delete-branch`, apply anything to the hosted database or production settings, spend money, or put a secret in a file, commit or comment (the repository is public).
- `CLAUDE.md` rules for branches and commits apply throughout.

## State and resuming

Keep `.specify/run/<KEY>.json` up to date (it is ignored by git):

```json
{ "step": "implement", "analysis_retries": 0, "implement_retries": 0, "review_retries": 0, "pr": null }
```

Write it after every step. If it exists when the run starts, continue from that step with those counts, after checking that the branch, files, PR and Jira status still match it. If the run stopped because a counter reached 3 and the user has started it again, reset that counter.

## Before starting

Check these, and stop if one fails:

- Jira is reachable and the ticket is a story or task that is not already In Testing or Done.
- `gh auth status` succeeds.
- `git status --porcelain` is empty, or the current branch is already `tickets/<KEY>`.

## 1. Analyze and gate

1. Invoke `analyze-jira-ticket` with the key. (It switches to `tickets/<KEY>`.)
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
2. **Do not merge.** Leave the PR open. The merge is done after QA finishes testing.
3. Comment on the ticket: `Code review passed. Looks good to me. Pull request (not merged, waiting for QA): <PR URL>, reviewed commit <sha>`, plus manual steps still to do, which the tester needs to know.
4. Move the ticket to **In Testing**.
5. Save the state file with `step` set to `in-testing`, then **stop the run** and give the final report. If a later run finds the ticket In Testing with an open PR, it does nothing.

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

## Stopping

Stop only when this file says to, or when something fails that you cannot fix (a tool, login or permission problem). Then:

1. Save the state file.
2. If the ticket is already past the gate, comment on it with what stopped the run and what is needed. Leave its status as it is.
3. Tell the user the same, and that `/run-ticket <KEY>` continues from there after they have dealt with it. If they answered questions, write the answers under "Owner answers" in the report first.

## Final report

A few lines: ticket status, PR link (open, not merged, waiting for QA), retries used in each loop, decisions made on the user's behalf (from section 9 and the spec's Clarifications), and manual steps left.
