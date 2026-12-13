<!--
Jira comment templates for the review-playwright-tests skill: one short comment per test case.
Use the PASS block when the case passed on every run, the FAIL block otherwise.
Fill every <placeholder>, then post only the filled block (not this comment, not the other block, not the "## ... block" heading).
Each block is a headline plus a two-column table, so the labels line up in Jira.
-->

## PASS block

**✅ PASS: <TC-ID> <test case title>**

| | |
|---|---|
| **Env** | <Local / Vercel preview / Production>, <browser, e.g. Chromium> |
| **Build** | <branch or commit, e.g. tickets/SCRUM-21 @ 491b590> |
| **Date** | <YYYY-MM-DD>, tested by <name> |
| **Result** | All steps ran and the actual result matched the expected result. |
| **Evidence** | <Playwright report / screenshot / CI run link> |
| **Notes** | No defects found. No further action. |

## FAIL block

**❌ FAIL: <TC-ID> <test case title>**

| | |
|---|---|
| **Env** | <Local / Vercel preview / Production>, <browser, e.g. Chromium> |
| **Build** | <branch or commit, e.g. tickets/SCRUM-21 @ 491b590> |
| **Date** | <YYYY-MM-DD>, tested by <name> |
| **Failed at step** | <step number and action> |
| **Expected** | <what should happen> |
| **Actual** | <what happened, plus the error message if any> |
| **Steps to reproduce** | <1-2 lines, or "see test case steps"> |
| **Evidence** | <screenshot / Playwright trace / CI run link> |
| **Severity** | <High / Medium / Low> |
| **Defect** | <SCRUM-XXX bug link, or "to be raised"> |
