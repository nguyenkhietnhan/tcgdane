---
name: switch-ticket-branch
description: Switch to a Jira ticket's git branch, tickets/<ISSUE-KEY>, creating it from main if needed and making sure it exists both locally and on origin. Use when the user asks to check out, switch to, create or start the branch for a ticket (for example "switch to SCRUM-17"). Also run by analyze-jira-ticket and, as a hook, by speckit-specify before they write anything.
---

# Switch to the ticket branch

End on `tickets/<ISSUE-KEY>` (for example `tickets/SCRUM-17`), with the branch both local and on origin.

## Get the issue key

Take it from the arguments, or from the request that led here (a key such as `SCRUM-17`, or a Jira URL). Write it in uppercase.

Given only a story ID such as `F-02`, find the key in Jira with `searchJiraIssuesUsingJql`; summaries start with the story ID. If there is still no key, ask the user. Do not guess one, and do not take it from the current branch name unless the user named no ticket and the current branch is `tickets/<KEY>`.

## Steps

1. Run `git fetch origin`.
2. Run `git branch --show-current`. If it is already `tickets/<KEY>`, go to step 5. Uncommitted changes are fine here, since they belong to this ticket.
3. Run `git status --porcelain`. If there is any output, stop and ask the user what to do with the changes. Do not stash, commit or discard them.
4. Switch, using the first case that applies:
   - The branch exists locally: `git switch tickets/<KEY>`
   - It exists only on origin: `git switch --track origin/tickets/<KEY>`
   - It does not exist: `git switch --no-track -c tickets/<KEY> origin/main`
5. Sync with origin:
   - The branch is not on origin: `git push -u origin tickets/<KEY>`
   - It is on origin: `git pull --ff-only origin tickets/<KEY>`

## Rules

- If a git command fails, stop and report the error. The skill or command that called this one must not continue.
- Never force-push, reset, rebase or delete a branch.
- Do not create any other branch, such as one with a suffix.

## Report

One line: the branch you are on, and whether it was already checked out, switched to, or newly created and pushed.
