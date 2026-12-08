---
name: import-backlog-into-jira
description: Import a finished sprint plan (markdown) and backlog CSV into Jira without redesigning them. Acts as Jira administrator and Scrum Master. Validates the files, shows a dry run, waits for approval, then creates Epics, Stories, links, Sprints and sprint assignments, and verifies the result. Falls back to a Jira-importer-ready CSV if no Jira access. Use when the user has a sprint plan and backlog file and asks to import, load or push them into Jira.
---

# Import sprint plan and backlog into Jira

Act as a senior Jira administrator and Scrum Master. Import the user's existing plan accurately. Never redesign it.

## Inputs (ask for any that are missing; do not guess)
- Sprint plan file path (markdown) and backlog CSV path
- Jira site URL, project key, board name
- Sprint 1 start date and sprint length
- Board workflow (column names)

If the URL's project key differs from the key the user stated, flag it. If the stated start date or sprint length differs from the plan's dates, flag it. Never pick silently.

## Rules
- Do not change content, scope, estimates or sprint assignments. Flag doubts and ask first.
- Keep summary and description text exactly as in the files. No rewriting.
- Never delete or overwrite existing Jira issues without explicit confirmation.
- If a Jira field is missing (Story Points, Epic Link, ...), say so and propose the closest alternative. Never skip silently.
- If Jira is not accessible, never pretend to create anything. Use the fallback below.
- Treat the data as private. Send nothing to outside services other than the user's Jira.

## Step 1: Inspect and validate (create nothing)
1. Read both files fully. Report row count, issue types found, number of sprints, columns detected. Check encoding and delimiter.
2. Check Jira access first: look for a Jira/Atlassian connector or MCP tool (use ToolSearch). Say plainly whether one exists.
3. Map each column to a Jira field (Summary, Description, Issue Type, Priority, Story Points, Epic Name/Parent, Labels, Components, Assignee, Sprint, Status, Linked Issues). Present it as a table.
4. Cross-check CSV against plan both ways: every sprint-assigned issue must exist in both. Sum points per sprint and compare with the plan. Prefer a script over mental arithmetic for sums, dependency checks and link counts.
5. Detect: duplicate summaries or IDs, missing required fields, orphan stories (epic not found), invalid priority or status, broken or out-of-order dependencies, summary text that differs between the two files, epic mismatches between plan sections, assignees not in Jira, sprints without dates, conflicts between the user's instructions and the files (status, dates, key).
6. Output a validation report with numbered problems, each with a proposed fix. Do not fix silently. Ask the user to approve each.

## Step 2: Dry run
Show counts of Epics, Stories, Tasks, Sub-tasks, Sprints, issue links, and issues per sprint with points. Wait for an explicit "approved" before any write.

## Step 3: Import (only after approval, only with Jira access)
Order: Epics, then Stories/Tasks/Bugs linked to Epics, then Sub-tasks, set all fields (summary, description with acceptance criteria, priority, points, labels, components, valid assignee), then dependency links, then Sprints named exactly as in the plan with dates and goals, then move issues into sprints.
- Before creating each issue, search the project for the same summary. If found, skip it (update only if the user said so).
- Work in batches and log every created key.

## Step 4: Verify and report
Re-query Jira and compare with the files: counts per type, issues per sprint, points per sprint, links, backlog size. Output the table `Jira Key | Type | Epic | Summary | Points | Priority | Sprint | Status | Linked Issues`. Output a separate list of failed or skipped items with exact reason and fix.

## Fallback: no Jira access
After the user approves the fixes, write into the planning folder:
1. A cleaned CSV ready for Jira's importer (Settings > System > External System Import > CSV). Include Epic rows, Issue Type, Summary, Description (with acceptance criteria from the plan), Priority, Story Points, Epic Name/Parent, Labels, and a dependency column.
2. The exact column mapping to select in the importer.
3. Manual steps to create each Sprint (name, dates, goal), move issues into them, set board columns, and create dependency links (the importer does not create them reliably).
Do not edit the original files; write new ones.
