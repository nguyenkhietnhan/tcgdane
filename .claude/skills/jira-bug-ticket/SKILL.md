---
name: jira-bug-ticket
description: Turn a rough bug description (any language, plus optional screenshots or logs) into a well-written English Jira Bug ticket in the TCG Dane project (SCRUM) and create it with the Atlassian connector, after checking for duplicates and getting the user's approval. Use whenever the user asks to report, log, file, raise or create a bug, defect, issue or problem ("log a bug", "file this", "this is broken, can you ticket it", "report this crash"), even if they paste only a rough note, an error message or a screenshot and never say "Jira". Not for creating stories, tasks or epics, not for importing a backlog (import-backlog-into-jira), and not for analyzing an existing ticket (analyze-jira-ticket).
---

# Jira bug ticket

Turn a rough bug report into a clear, reproducible Bug ticket in Jira, without inventing anything. A good ticket lets a developer reproduce the problem without asking the reporter a single question; an invented step or version number is worse than a blank one, because it sends the developer down the wrong path.

## Project facts (checked against Jira)

- Site: `https://nguyenkhietnhanit.atlassian.net`, cloudId `9b98c24e-0ac4-4e53-b078-2d57373e10e8`
- Project key: `SCRUM` ("TCG Dane"). Issue type: `Bug` (id 10006).
- Fields that exist on a Bug: Summary, Description, Priority (Highest, High, Medium, Low, Lowest), Labels, Assignee, Reporter, Sprint, Fix versions, Parent, Linked issues, Attachment, Flagged, Team, Due date.
- Fields that do **not** exist: Environment, Severity, Component (the project has none). Environment and severity therefore go in the description. Do not try to set them as fields.
- Defaults: leave the assignee empty, set labels to `["bug"]`, leave Sprint, Fix version and Parent empty.
- If the site or project looks different when you call Jira (Bug type missing, a new required field), trust Jira over this file, and tell the user what changed.

## Workflow

### 1. Read the input
Read the user's description and look at any screenshots or logs they give (use Read for image or log files). Pull out only what is actually stated or visible: what they did, what happened, what they expected, the environment, error text. The description may be in any language; you will write the ticket in English.

### 2. Ask for what is missing, in one message
List every important gap together, so the user answers once. Important means a developer could not reproduce or judge the bug without it: steps to reproduce, actual vs expected result, environment (app version or commit, browser or OS, local/test/staging/production), and whether a workaround exists (it decides priority). Offer a short numbered list, and say which items are optional.

Never fill a gap with a guess. If the user cannot answer, write `Not provided` in that place of the draft. If the report is already complete, skip this step and go on. The repo may hold hints (for example the app version in `apps/web/package.json` or the current git branch), but offer them as a question ("is this on the current dev build?"), not as fact.

### 3. Search for duplicates
Search before drafting, so the user does not file the same bug twice. Use `searchJiraIssuesUsingJql` with cloudId above and a query such as:

`project = SCRUM AND statusCategory != Done AND (summary ~ "keyword" OR description ~ "keyword") ORDER BY updated DESC`

Try two or three keyword sets (the screen or feature name, the error text, the key symptom). Search all issue types, not just Bugs, because the same problem may be logged as a Task. If something is a likely duplicate, show its key, title, status and link, say why you think it matches, and ask what to do: comment on it, link the new one to it, create anyway, or stop. Wait for the answer. If nothing matches, say so in one line and move on.

### 4. Draft the ticket
Write in English. Show the draft in the chat in this format and keep every section, writing `Not provided` where the user gave nothing:

```
Title: [Feature/Screen] Short description of the problem

Environment: app version, OS or browser, test/staging/production
Preconditions: ...
Steps to reproduce:
1. ...
2. ...
Actual result: ...
Expected result: ...
Severity and priority: <Priority> - one-line reason
Attachments or logs: ...
```

Guidance for the sections:
- **Title**: `[Feature/Screen]` prefix, then a short problem statement that says what is wrong, not what to do ("[Portfolio] Total value shows $0 after adding a holding"). Under about 90 characters.
- **Steps**: numbered, one action each, written only from what the user said. Keep exact values, button names and error text as given.
- **Actual / Expected**: quote error messages and log lines verbatim in a code block. If the expected result is not stated and cannot be taken from obvious product behaviour, ask in step 2 or mark it `Not provided`.
- **Severity and priority**: use these rules, and give a one-line reason that names the rule.
  - Highest: crash, data loss or security issue, with no workaround
  - High: a main feature is broken
  - Medium: a feature is partly broken, but there is a workaround
  - Low: cosmetic or minor issue
  Severity is the impact in words (for example "Major: sign-up blocked"); priority is the Jira value from the rules above. If the user gives a different priority, use theirs and note it. A crash or data loss that has a workaround does not reach Highest, so choose by the rules rather than by how alarming it sounds.
- **Attachments or logs**: list each file or log the user supplied, and say which will be attached.

### 5. Wait for approval
Show the draft and ask the user to approve or change it. Do not create anything before a clear yes. Apply edits and show the draft again if they change anything substantial.

### 6. Create the ticket
Call `createJiraIssue` with:
- `cloudId`: `9b98c24e-0ac4-4e53-b078-2d57373e10e8`, `projectKey`: `SCRUM`, `issueType`: `Bug`
- `summary`: the title
- `description`: every section other than the title (Environment through Attachments or logs) as markdown, with bold section headings and the steps as a numbered list
- `priority`: the Jira name from step 4
- `labels`: `["bug"]`
- no assignee, no sprint, no parent

If the call is rejected, read the error and its `repairHint`, retry once with the correction, and tell the user if it still fails. Do not retry a create that may have succeeded without first searching for the key, or you will make a duplicate.

### 7. Attach files
If the user supplied screenshots or logs, try to attach them. Use `discover` to find an attachment upload operation (for example `uploadAttachmentToJiraIssue`) and run it on the new key. If no such operation exists or the upload fails, do not hide it: say which files were not attached so the user can drag them in.

### 8. Report back
Reply with the ticket key and its link (`https://nguyenkhietnhanit.atlassian.net/browse/<KEY>`), the priority set, and a clear list of anything you could not set or attach (for example attachments, or a priority Jira refused). If a duplicate was found and the user chose to link instead of creating, report the link or comment you made.
