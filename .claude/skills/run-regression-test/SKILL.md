---
name: run-regression-test
description: Run the Playwright regression suite for one release version on a regression-<version> branch cut from dev. If it is green (or only flaky), ask the user to confirm the version bump, merge the branch into main without review once checks are green (as a patch, minor or major release), report on the Regression Jira ticket with the report link, move it to Done and merge main back into dev. If tests fail on all 3 attempts, create a Bug ticket per failure and fix each one through the run-ticket flow into the regression branch, then re-verify.
argument-hint: "<version, e.g. 0.2.15, or latest> [patch|minor|major]"
disable-model-invocation: true
---

# Run the regression for a release

Arguments (version, then an optional bump):

```text
$ARGUMENTS
```

The first word is the version: strip a leading `v`; if it is empty or `latest` (any case), resolve it as below; otherwise use it as given. The second word is the bump: `patch` (default), `minor` or `major`, any case; turn it into lower case before saving or using it (the script and the marker accept lower case only). A single word that is `patch`, `minor` or `major` is the bump, with `latest` as the version. Stop before doing anything and show the usage if the bump is anything else, the version is neither `latest` nor `X.Y.Z`, or there are more words.

`<V>` below is the version (for example `0.2.15`), `<BR>` is the branch `regression-<V>`, `<REG>` is the Regression ticket, `<BUMP>` is the bump and `<TAG>` is the release tag it gives (step 5). `<V>` names the build that is tested; `<TAG>` names the release. They differ for a minor or major bump: `latest minor` can test build `0.2.17` and release it as `v0.3.0`.


### Resolving `latest`

Run `git fetch origin --tags`, then take the highest tag from `git tag --list "v*-dev.*" --sort=-v:refname`. Drop the leading `v` and the `-dev.N` suffix: `v0.2.16-dev.7` gives `0.2.16`. Check that tag's commit is `origin/dev` (`git rev-list -n1 <tag>` against `git rev-parse origin/dev`). If it is not, `dev` has a newer commit with no tag yet: stop and tell the user to wait for the Release workflow. If there is no dev tag, stop. State the resolved version and tag in your first message, then continue; "Before starting" still stops the run if `v<V>` already exists.

```
ticket → branch from dev → push (CI runs the suite) → read result
   green / flaky ─→ PR <BR>→main → wait for checks → user confirms the bump → merge (no review) → comment + report link → Done → merge main into dev
   red (3 attempts) → one Bug ticket per failure → each fixed with run-ticket (overrides below), merged into <BR>
                    → push <BR> → full suite again → green? continue above; red? next round (max 3 rounds)
```

## Rules for the whole run

- **Keep going; never end your turn between steps.** The user is not watching. Text without a tool call ends the run. Stop only at the end (final report) or at a stop under "Stopping". The one time you wait for the user is the bump confirmation in step 5.
- This run is **explicitly allowed** to do what `run-ticket` forbids: merge `<BR>` into `main` (step 5) and merge `main` into `dev` (step 7). It is allowed nothing else beyond that: no force-push, no branch deletion, no `--delete-branch`, no hosted-database or production changes, no secrets in files, commits or comments (the repository is public).
- **Never get to green by weakening a test**: no skip, `fixme`, deleted test, loosened assertion or higher retry count. A failure is a bug in the app or an out-of-date test that gets fixed properly.
- `CLAUDE.md` branch and commit rules apply, except where this file says otherwise.
- Skills with `disable-model-invocation` (such as `run-ticket`) cannot be started with the Skill tool: **read their `SKILL.md` and follow it**.

## State and resuming

Keep `.specify/run/regression-<V>.json` (git-ignored; create the folder if needed) as the very first action and update it after every step:

```json
{ "step": "ticket", "ticket": null, "bump": "patch", "expected_tag": null, "round": 0, "run_id": null, "bugs": [], "pr": null }
```

`step` values: `ticket`, `branch`, `run`, `result`, `bugs`, `merge`, `report`, `done`, `back-merge`. `bugs` is a list of `{ "key", "tests", "status" }`. If the file exists, continue from its step after checking Jira, git and GitHub still match it. If it stopped at `round` 3 and the user restarted it, reset `round`.

A resumed run uses the saved `bump` (say so if the command gave another one) and, once `<BR>` is merged into `main`, the saved `expected_tag`: never work it out again after the merge, or it would count its own release. If `bump` is `null` (the user declined last time), take it from this command. A state file without `bump` means `patch`. A resumed run whose pull request into `main` is already merged skips the last three checks of "Before starting" and continues at step 5.6 or later.

## Before starting

Stop if one fails:

- `gh auth status` works; Jira is reachable; `git status --porcelain` is empty (or you are already on `<BR>` / a bug branch of this run).
- `.github/workflows/regression.yml` exists on `origin/dev` (`git fetch origin`, `git cat-file -e origin/dev:.github/workflows/regression.yml`). If not, stop: it must be merged into `dev` first.
- The tag `v<V>` does not exist yet (`git ls-remote --tags origin v<V>`). If it does, that version is already released: stop and tell the user.
- The branch `<BR>` is not already merged into `main`.
- The build is not already in `main`: a minor or major release never creates `v<V>`, so take the highest tag of `git tag --list "v<V>-dev.*" --sort=-v:refname` and check `git merge-base --is-ancestor <tag> origin/main`. If it succeeds, this build is released: stop and tell the user. The same when `gh pr list --state merged --base main --head <BR>` lists a pull request.

## 1. Regression ticket

Search for an existing one first (`project = SCRUM AND summary ~ "Regression <V> Testing"`); if found and not Done, reuse it. Otherwise invoke `create-jira-ticket` for a **Task**:

- Title: `Regression <V> Testing` (override the `[Feature]` prefix rule).
- Description: goal (run the full Playwright regression suite in `e2e/web/regression` for build `v<V>` and release it to `main`), scope, definition of done (suite green or only flaky; merged into `main`; report linked; main merged back into `dev`), dependencies none. Priority High.
- **Approval is given in advance**: skip the approval wait of step 5 of that skill, but do the duplicate check.

Move it to **In Progress**. Save the key in the state file.

## 2. Branch

1. `git fetch origin`.
2. If `origin/<BR>` exists, `git switch --track origin/<BR>` (resume). Otherwise `git switch --no-track -c <BR> origin/dev` and `git push -u origin <BR>`. The push starts the `Regression` workflow.
3. Record the head SHA.

## 3. Run the suite (in CI)

The suite runs in the `Regression` workflow (`.github/workflows/regression.yml`) because it needs the local Supabase stack, and a local run without it silently skips the tests that need it. The workflow runs `--project=regression --retries=2`, so each failing test is attempted **3 times in total**; a test that fails and then passes is reported as `flaky`.

1. Find the run for the head SHA: `gh run list --workflow regression.yml --branch <BR> --json databaseId,headSha,status,url`, retrying for up to 2 minutes until one for the SHA appears. If none appears (workflow not triggered), start it: `gh workflow run regression.yml --ref <BR>`.
2. `gh run watch <id> --exit-status` (let it finish; a red result is not an error of yours).
3. Download the result: `gh run download <id> -n regression-report-<BR> -D <tmp>` (a temporary folder outside the repository). Read `results.json`: `stats` (`expected` passed, `unexpected` failed, `flaky`, `skipped`) and, by walking `suites` → `specs` → `tests`, each test with its `status` (`expected`, `unexpected`, `flaky`, `skipped`), title, file, and for failures the last error message and the results' attempts.
4. Build the report link: `gh api repos/{owner}/{repo}/actions/runs/<id>/artifacts --jq '.artifacts[] | select(.name|startswith("regression-report")) | .id'` → `https://github.com/{owner}/{repo}/actions/runs/<id>/artifacts/<artifact id>`; the run page is the run `url`.
5. Save state (`step`: `result`, `run_id`).

Decide:

- **Green**: `unexpected` is 0 (flaky tests allowed). Go to step 5.
- **Red**: `unexpected` is above 0, meaning those tests failed on all 3 attempts. Go to step 4.
- Run cancelled, infrastructure failure (no `results.json`, Supabase did not start, install failed) or `skipped` above 0 with no explanation: this is not a result. Re-run once (`gh run rerun <id>`); if it happens again, stop.

Skipped tests are not failures but must be named in the report.

## 4. Failures: one Bug ticket per failing test, then fix them

Only for a red result. Add 1 to `round`; if `round` would be above 3, stop.

### 4.1 Create the bug tickets

Group failing tests that clearly share one error and cause into one ticket; otherwise one ticket per failing test. For each, invoke `create-jira-ticket` for a **Bug**:

- Title: `Regression <V> - [Feature] what is wrong` (the prefix comes first).
- Description: failing test title(s) and file(s) with the TC ID, the error output (verbatim, in a code block, trimmed to the assertion and a few lines of call log), what the test expects against what happened (from the error), the commit SHA of `<BR>`, the Actions run URL and report link, and the key of `<REG>` (`Found in regression ticket <REG>`).
- Environment: CI, Chromium, build `v<V>` (`<BR>` at `<sha>`). Priority per the skill's rules (a main flow broken = High); do not guess a severity you cannot see.
- Approval given in advance; do the duplicate check. A likely duplicate (same failure already open) is reused instead, with a comment.
- Link each bug to `<REG>` (issue link **Relates**, `editJiraIssue` with `issuelinks`, check it afterwards) and comment on `<REG>` with the new keys.

Before filing, look at the error to tell an app bug from a stale test (a changed label or route that the test still asserts). File it as a Bug either way; say in the ticket which you think it is and why. Do not fix a test just to turn the suite green: the test's expectation is the product's agreed behaviour unless the specification says otherwise.

Save `bugs` and `step`: `bugs`.

### 4.2 Fix each bug, in order

Take the tickets one at a time in key order. For each, **read `.claude/skills/run-ticket/SKILL.md` and follow it for that ticket**, with these overrides (where they differ, this file wins):

1. **Ticket type**: a Bug is allowed (run-ticket's "story or task" check does not apply).
2. **Base branch is `<BR>`, not `dev`**:
   - Before step 1 of run-ticket, create the bug branch from the regression branch so `switch-ticket-branch` finds it: `git fetch origin && git switch --no-track -c tickets/<KEY> origin/<BR> && git push -u origin tickets/<KEY>` (if it already exists, use it).
   - Every "merge `origin/dev`" becomes "merge `origin/<BR>`". The pull request is created with `--base <BR>` (and `gh pr edit --base <BR>` if it is wrong).
   - Merge into `<BR>`: `gh pr merge <number> --merge` once checks are green (never `--delete-branch`). This is what step 9 point 5 means here.
3. **Jira flow**: the same statuses (In Progress, Code Review, In Testing, Done). The analysis and spec steps use the bug's description and the failing test as the requirement; the failing regression test is the acceptance test.
4. **QA step (replaces run-ticket steps 3b, 8 and 9 points 1-3)**: do **not** generate test cases and do **not** write or review new Playwright tests; the regression test that failed already covers the bug. Instead verify the fix:
   - run that test (and its spec file) against the fixed code on the bug branch with `npx playwright test --project=regression <file> -g "<TC id>"` from `e2e/web` (it needs the local Supabase variables if the test does; if you cannot run it locally, rely on the `regression`-branch CI run in step 4.3 and say so on the ticket);
   - confirm `npm run lint`, `npm run typecheck` and `npm test` pass;
   - comment on the PR and the ticket with the result (`Verified: <test title> passes`), then continue with run-ticket's wait-for-green-CI and merge, then **Done**.
5. **Step 11 (tickets for open items)**: still run it, but create no ticket for anything about the regression suite itself.
6. The state file for each bug is run-ticket's own (`.specify/run/<KEY>.json`); this skill's `bugs[].status` follows it (`fixing`, `merged`).

If a bug cannot be fixed within run-ticket's retry limits, stop (see "Stopping"); fixed bugs stay merged in `<BR>`.

### 4.3 Re-verify

When every bug is merged into `<BR>`:

1. `git switch <BR> && git pull --ff-only origin <BR>`. Run `git push` if it is ahead (it should not be).
2. Verify each bug on `<BR>` with the same check as the QA step in 4.2 (point 4), now on the regression branch where every fix is merged: for each bug, rerun its failing test and its whole spec file with `npx playwright test --project=regression <file> -g "<TC id>"` (then the spec file without `-g`) from `e2e/web` (same local Supabase variables; if you cannot run it locally, rely on the CI run in point 3 and say so on the ticket). The test must pass, which shows the bug does not exist after the merge. Also confirm `npm run lint`, `npm run typecheck` and `npm test` pass on `<BR>`. Comment on each bug ticket with the result (`Verified on <BR>: <test title> passes`).
3. The last merge into `<BR>` is a push that starts the `Regression` workflow; take the run for the new head SHA as in step 3 (start it with `gh workflow run` if there is none) and read the result as in step 3. The previously failing tests must pass **and** the rest of the suite must still be green. This is the regression check on the fixes.
4. Green (point 2 passed and the CI run is green): set each bug's status `verified`, comment on each bug ticket with the run link, and continue with step 5. Red (a test still fails locally or in CI): go back to the start of step 4 (new round, new bug tickets for failures that remain or are new; a bug that came back is reopened by a comment and handled again).

## 5. Merge into main (no review)

Only after a green result (flaky allowed) that is for the **current head of `<BR>`**.

1. Make sure `<BR>` is pushed and its head is the SHA the green run used.
2. Create the pull request: `gh pr create --base main --head <BR> --title "Regression <V>: release to main" --body-file <file>`. The body (a temporary file outside the repository) lists: the version, the result (`passed/flaky/skipped` counts), flaky tests by name, the bugs fixed (keys and PRs), the report link and `<REG>`. If a PR for `<BR>` is already open, reuse it.
3. **No code review and no approval.** Do not run `speckit-review` or `/code-review` and do not wait for a reviewer. Wait only for the required checks: `gh pr checks <number> --watch` (no checks yet means wait, not pass). All checks must be green; if one fails, find out why (a flaky infrastructure step is re-run once with `gh run rerun --failed`; a real failure is fixed on `<BR>`, which means going back to step 3) and do not merge.
4. **Work out the release tag and ask the user.** This is done on every run, a patch too.
   - `git fetch origin --tags`, then `git tag --list 'v*' | node apps/web/scripts/next-version.ts --branch main --bump <BUMP>` (the release workflow's own numbering). That is `<TAG>`. Save it as `expected_tag`.
   - Ask with `AskUserQuestion`: "Release build <V> to `main` as a <BUMP> release, `<TAG>`?" with the options **Release `<TAG>`** and **Do not merge**. Without that tool, ask the same in text and end your turn; a yes reply in the same conversation continues from here (work `<TAG>` out again first). In a new conversation the command asks again.
   - Only an answer from the user counts. Any answer other than a clear yes is a no: do not merge, set `bump` and `expected_tag` to `null` in the state file, comment on `<REG>` that the release as `<TAG>` was not confirmed and that `/run-regression-test <V> [patch|minor|major]` continues, leave it not Done, and stop (see "Stopping").
   - The answer can come hours later, so after a yes work `<TAG>` out again (the two commands above). If it differs from the one confirmed, save it and ask again.
   - If a later problem sends you back to step 3, ask again before merging.
5. Merge (never `--delete-branch`, never `--admin`). `<SHA>` is the commit the green run used: `--match-head-commit` refuses the merge if `<BR>` moved while you waited (then go back to step 3). The subject tells `release.yml` which part to raise, so the marker must be the end of it:
   - minor or major: `gh pr merge <number> --merge --match-head-commit <SHA> --subject "Regression <V>: release to main [bump:<BUMP>]"`
   - patch: `gh pr merge <number> --merge --match-head-commit <SHA>` (no marker)

   If it cannot merge because of conflicts, merge `origin/main` into `<BR>`, resolve only trivial conflicts, push, run the suite again (back to step 3) and retry; otherwise stop.
6. **Check the release.** Merging into `main` makes `release.yml` tag `<TAG>` and create a GitHub Release. Do not start step 7 before this check is done, because a later push to `dev` can cancel that run while it is queued.
   - Find the run for the merge commit (`gh pr view <number> --json mergeCommit`): `gh run list --workflow release.yml --branch main --commit <merge commit> --json databaseId,status,conclusion`, retrying for up to 2 minutes until it is listed. Then `gh run watch <id> --exit-status`.
   - If the run was cancelled or failed, run it again once (`gh run rerun <id>`, which reads the same commit subject) and watch it.
   - Then run `git fetch origin --tags` and `git tag --points-at <merge commit>`, keep only the stable tags (`vX.Y.Z`), and take the one case that applies:
     - **`<TAG>` is there**: `gh release view <TAG>` must work too. If it does not, the tag exists but the GitHub Release does not: run the release run again once (`gh run rerun <id>`, unless it was already re-run), watch it and check again. If it still fails, stop (see "Stopping") and say on `<REG>` that `<TAG>` is tagged but has no GitHub Release.
     - **Another stable tag is there**: say so on `<REG>` and in the final report, naming the tag, and go on.
     - **No stable tag is there**, or no run was listed: stop (see "Stopping") and say on `<REG>` what you found: `main` is merged but not released as `<TAG>`, and the next unmarked push to `main` would release a patch.
   - In every case, do not create, move or delete tags yourself.

## 6. Report on the ticket and finish it

1. Comment on `<REG>` (`addOrEditJiraIssueComment`):

   ```
   ✅ Regression <V>: PASSED
   Passed: <n>   Flaky: <n>   Failed: <n>   Skipped: <n>   Commit: <sha>
   Report (Playwright HTML, GitHub Actions artifact): <artifact URL>
   Run: <run URL>
   Merged into main: <PR URL>   Release: build <V>-dev.N released as <TAG>
   Flaky tests: <titles, or none>.   Bugs found and fixed: <keys, or none>.
   ```

   `<V>-dev.N` is the highest dev tag of this version on `<BR>` (`git tag --list "v<V>-dev.*" --merged origin/<BR> --sort=-v:refname`), for example "build 0.2.17-dev.3 released as v0.3.0". Fixes made during the run are not in that build, so when bugs were fixed write "build 0.2.17-dev.3 plus fixes <keys> released as v0.3.0". If the release check in step 5.6 found something else, write what it found.

   The artifact link needs a GitHub login with access to the repository. If bugs were fixed, the numbers are from the final run, and say that the first run had failures.
2. Try to attach the HTML report to the ticket: zip `playwright-report/` from the downloaded artifact and look for an attachment operation with `discover` (for example `uploadAttachmentToJiraIssue`). If it cannot be done, say so in the comment (the link is enough).
3. Move `<REG>` to **Done**.
4. Save state `step`: `report`.

## 7. Merge main back into dev

1. `git fetch origin && git switch dev && git pull --ff-only origin dev`.
2. `git merge origin/main` (a normal merge; no rebase, no force).
3. If it merges cleanly, run `npm run lint && npm run typecheck && npm test` and `git push origin dev`. This push is allowed by this run. If the push is refused (for example `dev` is protected), do not create an extra branch: stop and tell the user to merge `main` into `dev`.
4. Conflicts: resolve only trivial ones (for example a version or lock file); otherwise `git merge --abort` and stop.
5. Save state `step`: `done`. The `release.yml` run for `dev` tags the next dev build; nothing else is needed.

## Stopping

Stop only when this file says to, or when something fails that you cannot fix. Then: save the state file; comment on `<REG>` with what stopped the run and what is needed (never mark it Done); tell the user the same, and that `/run-regression-test <V>` continues from there.

## Final report

A few lines: version, ticket and its status, the result (counts, flaky tests by name, skipped), rounds used, bugs found (keys, fixed and merged or not), PR into `main`, the bump and the release tag `<TAG>` (and any difference from what was released), the report link, and whether `main` was merged back into `dev`.
