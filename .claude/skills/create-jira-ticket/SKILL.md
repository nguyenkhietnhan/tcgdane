---
name: create-jira-ticket
description: Turn a rough description (any language, plus optional screenshots or logs) into a well-written English Jira ticket in the TCG Dane project (SCRUM) and create it with the Atlassian connector, after checking for duplicates and getting the user's approval. Handles four kinds - a Bug (something is broken), an Improvement (make something that already works better) and a Story (a new user-facing capability), and a Task when the work is not user-facing. Use whenever the user asks to report, log, file, raise or create a bug, defect, issue, problem, improvement, enhancement, suggestion, story, feature request or ticket ("log a bug", "file this", "this is broken, can you ticket it", "we should improve the empty state", "create a story for X"), even if they paste only a rough note, an error message or a screenshot and never say "Jira". Not for creating epics, not for importing a whole backlog (import-backlog-into-jira), and not for analyzing an existing ticket (analyze-jira-ticket).
---

# Jira ticket (bug, improvement, story, task)

Turn a rough note into a clear Jira ticket, without inventing anything. A good ticket lets a developer start without asking the reporter a single question; an invented step, version number or acceptance criterion is worse than a blank one, because it sends the developer down the wrong path.

## Project facts (checked against Jira)

- Site: `https://nguyenkhietnhanit.atlassian.net`, cloudId `9b98c24e-0ac4-4e53-b078-2d57373e10e8`
- Project key: `SCRUM` ("TCG Dane").
- Issue types (checked in Jira): `Bug` (id 10006), `Improvement` (10009), `Story` (10004), `Task` (10003), `Epic` (10001), `Subtask` (10002). Create each kind as its own type; no fallback is needed. If a create is rejected for the type, re-list the types with `listJiraProjectIssueTypesMetadata` (through `discover`) and trust Jira over this file.
- Fields that exist: Summary, Description, Priority (Highest, High, Medium, Low, Lowest), Labels, Assignee, Reporter, Sprint, Fix versions, Parent, Linked issues, Attachment, Flagged, Team, Due date. A Story may also have Story points; do not set it unless the user gives a number.
- Fields that do **not** exist: Environment, Severity, Component. Environment and severity go in the description. Do not try to set them as fields.
- Defaults: leave the assignee empty, leave Sprint, Fix version and Parent empty (set Parent only if the user names an epic).
- Labels by kind: Bug `["bug"]`, Improvement `["improvement"]`, Story `["story"]` is not needed (the type says it), Task none.
- If the site or project looks different when you call Jira (a type missing, a new required field), trust Jira over this file, and tell the user what changed.

## Workflow

### 1. Read the input and pick the kind
Read the user's description and look at any screenshots or logs they give (use Read for image or log files). Pull out only what is actually stated or visible. The description may be in any language; you will write the ticket in English.

Decide the kind from the wording, and say which you chose in the draft:
- **Bug**: existing behaviour is wrong or broken (error, crash, wrong value, regression).
- **Improvement**: existing behaviour works but should be better (faster, clearer, easier, less clutter, better copy or layout).
- **Story**: a new capability for a collector ("as a collector I can ...").
- **Task**: technical or admin work with no direct user-facing behaviour (upgrade a dependency, set up a job, write docs).

If it is unclear, ask in step 2. A request may also contain several things; offer to split it into one ticket each rather than merging them.

### 2. Ask for what is missing, in one message
List every important gap together, so the user answers once, as a short numbered list, and say which items are optional. Never fill a gap with a guess. If the user cannot answer, write `Not provided` in that place of the draft. If the input is already complete, skip this step. The repo may hold hints (the app version in `apps/web/package.json`, the current git branch, `planning/tcgdane-sprint-plan.md` for related stories), but offer them as a question, not as fact.

What is important depends on the kind:
- **Bug**: steps to reproduce, actual vs expected result, environment (app version or commit, browser or OS, local/test/staging/production), whether a workaround exists (it decides priority).
- **Improvement**: what exists today, what is wrong or weak about it, the desired outcome, who benefits (collector, developer), and why it matters now.
- **Story**: who the user is, what they want to do and why, and the acceptance criteria (what must be true for it to be done). Ask for out-of-scope items if the story is large.
- **Task**: the goal, what done looks like, and any dependency.

### 3. Search for duplicates
Search before drafting, so the user does not file the same ticket twice. Use `searchJiraIssuesUsingJql` with the cloudId above and a query such as:

`project = SCRUM AND statusCategory != Done AND (summary ~ "keyword" OR description ~ "keyword") ORDER BY updated DESC`

Try two or three keyword sets (the screen or feature name, the error text, the key symptom or the desired capability). Search all issue types, because the same thing may be logged as another type. For stories and improvements also check `planning/tcgdane-backlog.csv`, since the capability may already be a planned story. If something is a likely duplicate, show its key, title, status and link, say why you think it matches, and ask what to do: comment on it, link the new one to it, create anyway, or stop. Wait for the answer. If nothing matches, say so in one line and move on.

### 4. Draft the ticket
Write in English. Show the draft in the chat, keep every section of the matching template, and write `Not provided` where the user gave nothing. Start with `Type: <Bug | Improvement | Story | Task>`.

**Bug**
```
Type: Bug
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

**Improvement**
```
Type: Improvement
Title: [Feature/Screen] Short description of the desired change

Current behaviour: ...
Problem or opportunity: ...
Proposed improvement: ...
Benefit: who gains and how
Acceptance criteria:
- ...
Priority: <Priority> - one-line reason
Attachments or references: ...
```

**Story**
```
Type: Story
Title: [Feature/Screen] Short description of the capability

User story: As a <user>, I want <goal>, so that <benefit>.
Context: ...
Acceptance criteria:
- Given ... when ... then ...
Out of scope: ...
Dependencies: ...
Priority: <Priority> - one-line reason
Attachments or references: ...
```

**Task**
```
Type: Task
Title: Short description of the work

Goal: ...
Scope: ...
Definition of done:
- ...
Dependencies: ...
Priority: <Priority> - one-line reason
```

Guidance for the sections:
- **Title**: `[Feature/Screen]` prefix, then a short statement, under about 90 characters. For a bug say what is wrong, not what to do ("[Portfolio] Total value shows $0 after adding a holding"). For an improvement or story say the outcome ("[Portfolio] Show daily change per holding").
- **Steps** (bug): numbered, one action each, written only from what the user said. Keep exact values, button names and error text as given.
- **Actual / Expected** (bug): quote error messages and log lines verbatim in a code block. If the expected result is not stated and cannot be taken from obvious product behaviour, ask in step 2 or mark it `Not provided`.
- **Acceptance criteria** (improvement, story): testable statements taken from what the user said. Do not invent criteria to fill the list; if the user gave none, propose at most a few clearly marked `Suggested:` and ask them to confirm. Respect the project's decisions (PRD D1-D19) when the story touches prices, currency or holdings.
- **Priority**:
  - Bug: Highest = crash, data loss or security issue, with no workaround; High = a main feature is broken; Medium = a feature is partly broken but there is a workaround; Low = cosmetic or minor. Severity is the impact in words (for example "Major: sign-up blocked"). A crash or data loss that has a workaround does not reach Highest, so choose by the rules, not by how alarming it sounds.
  - Improvement, story, task: High = blocks or is needed for the current sprint goal; Medium = valuable, not urgent (the default); Low = nice to have. Give a one-line reason. Do not assign a sprint.
  - If the user gives a priority, use theirs and note it.
- **Attachments**: list each file or log the user supplied, and say which will be attached.

### 5. Wait for approval
Show the draft and ask the user to approve or change it. Do not create anything before a clear yes. Apply edits and show the draft again if they change anything substantial.

### 6. Create the ticket
Call `createJiraIssue` with:
- `cloudId`: `9b98c24e-0ac4-4e53-b078-2d57373e10e8`, `projectKey`: `SCRUM`
- `issueType`: the type that matches the kind
- `summary`: the title
- `description`: every section other than the type and title, as markdown, with bold section headings, steps as a numbered list and acceptance criteria as a bullet list
- `priority`: the Jira name from step 4
- `labels`: per the defaults above
- no assignee, no sprint; parent only if the user named an epic

If the call is rejected, read the error and its `repairHint`, retry once with the correction, and tell the user if it still fails. Do not retry a create that may have succeeded without first searching for the key, or you will make a duplicate.

### 7. Attach files
If the user supplied screenshots or logs, try to attach them. Use `discover` to find an attachment upload operation (for example `uploadAttachmentToJiraIssue`) and run it on the new key. If no such operation exists or the upload fails, do not hide it: say which files were not attached so the user can drag them in.

### 8. Report back
Reply with the ticket key, its type and link (`https://nguyenkhietnhanit.atlassian.net/browse/<KEY>`), the priority set, and a clear list of anything you could not set or attach (for example attachments, a priority Jira refused). If a duplicate was found and the user chose to link instead of creating, report the link or comment you made.
