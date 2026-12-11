---
name: speckit-review
description: Review a ticket's implementation against its Spec Kit documents (spec, plan, tasks), the constitution and the project rules, run /code-review for bugs, and give one merge verdict. Use after /speckit-implement, before opening or merging a pull request, or when the user asks to review a ticket's work (for example "review SCRUM-14", "is this ready to merge?"). Not for analyzing a ticket before work starts (analyze-jira-ticket) or checking the documents against each other before coding (speckit-analyze).
argument-hint: "[ticket key] [low|medium|high]"
---

# Spec Kit Review

Answer two questions about a ticket's branch: did we build what the spec says, and is the code correct?

This review is read-only. Do not edit files, tick tasks, commit, push or comment on the pull request. Offer fixes after the report and wait for the user.

## User input

```text
$ARGUMENTS
```

Both parts are optional:

- Ticket key (for example `SCRUM-14`). Default: taken from the current branch `tickets/<KEY>`.
- Effort level for `/code-review`: `low`, `medium` or `high`. Default: `medium`.

## 1. Find the feature and the changes

1. Find the folder `specs/<KEY>-*/`. If there is no key, use `feature_directory` from `.specify/feature.json`. If no folder is found, or the branch and the folder belong to different tickets, say so and ask which one to review.
2. `spec.md`, `plan.md` and `tasks.md` must exist. If one is missing, name it and stop.
3. Collect the changes: `git diff main...HEAD -M --stat`, then the diff itself, plus uncommitted work from `git status --short` and `git diff HEAD`. If there are no changes, say so and stop.

## 2. Check the code against the spec

Read `spec.md`, `plan.md`, `tasks.md`, `.specify/memory/constitution.md`, and `data-model.md` and `contracts/` if they exist.

Judge from the code, not from the checkboxes: a ticked task is a claim to verify.

- **Requirements**: for every functional requirement, success criterion and acceptance scenario, mark it Met, Partial, Missing or Not verifiable here (needs a preview, hosted database or manual test). Give `file:line` evidence for Met and Partial.
- **Tasks**: report tasks ticked without matching code or tests, and tasks still unticked.
- **Plan**: report where the code departs from the plan, data model or contracts without the plan saying why.
- **Scope**: report changes that no requirement or task asks for.

## 3. Check the project rules

Check the diff against every MUST in the constitution and every rule in `CLAUDE.md` that applies to it. A broken MUST is always a blocker. Rules that are easy to miss:

- A new table needs `revoke all` from `anon` and `authenticated`, explicit grants including `service_role`, row-level security and a policy, in the same migration.
- A migration already applied to the hosted database must not be edited.
- Money calculations need unit tests.
- No committed secrets; new environment variable names are in `.env.example`.
- A story status change is made in both the sprint plan and the backlog CSV.

## 4. Run the checks

Run `npm run lint`, `npm run typecheck` and `npm test`. If `supabase/` changed and Docker is available, run `npx supabase db start`, `npx supabase db reset` and `npx supabase test db`; otherwise say the database tests were not run locally and check the `database` CI job with `gh pr checks`.

## 5. Look for bugs with /code-review

Invoke the Skill tool with `skill: "code-review"` and the effort level as `args`. Do not pass `--fix` or `--comment`. Do not use `max` or `ultra` unless the user asked for it. Let it do the bug hunting instead of repeating it yourself.

Its findings are input to your report, not the end of the task: continue to step 6 after it finishes, and include the findings there even if they were already shown. If it cannot run, say so in the report; do not present your own reading as its result.

## 6. Report

Reply in the user's language, in this shape:

**Verdict**: one of
- **Ready to merge**: no blockers.
- **Fix first**: at least one blocker.
- **Cannot tell**: something essential could not be checked; say what.

A blocker is a Missing or Partial requirement, a broken constitution MUST, a failing check, or a real bug from `/code-review`.

Then:

1. **Blockers**, most serious first, each with `file:line` and what goes wrong.
2. **Requirement coverage**: a table of ID, status and evidence.
3. **Other findings** that do not block.
4. **Checks**: what was run and the result, and what was not run.

Leave out empty sections. Report only what you verified.

If work is unbuilt, suggest `/speckit-converge` to add it to `tasks.md`.
