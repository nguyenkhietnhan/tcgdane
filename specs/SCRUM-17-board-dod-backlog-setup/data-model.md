# Data Model: SCRUM-17

No stored data. Two records are compared:

- **Story** (plan row, CSV row, Jira issue): ID (for example `F-05`), title, points, sprint, dependencies, criteria text (plan and Jira). Identity: the story ID is the prefix of the Jira summary.
- **Definition of Done item**: name, how it is checked, applies-from (now, or once analytics exists).
