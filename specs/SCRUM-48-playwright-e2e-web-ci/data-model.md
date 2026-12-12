# Data Model: SCRUM-48

No database tables, columns or migrations are added or changed. The feature has no stored data.

Files the feature creates and their roles:

- **Spec** (`e2e/web/specs/*.spec.ts`): test titles start with `<TICKET> TC-nnn:` where the ID exists in `planning/testcases/<TICKET>_TestCases.md`.
- **Page object** (`e2e/web/pages/*.page.ts`): one class per page; holds locators and actions, no assertions about test intent.
- **Report output** (`e2e/web/playwright-report/`, `e2e/web/test-results/`): generated, git-ignored, uploaded by CI on failure only.
