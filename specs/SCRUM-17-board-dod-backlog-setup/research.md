# Research: SCRUM-17

No unknowns in the technical context. Decisions:

- **Decision**: DoD lives in `planning/definition-of-done.md`. **Rationale**: agreed in the analysis report (section 9); `planning/` already holds the plan documents. **Alternatives**: a section in the sprint plan only (rejected: not linkable as one document; this is today's state).
- **Decision**: the constitution stays the authority for the gates; the DoD document restates them with how each is checked. **Rationale**: avoids two sources that drift apart. **Alternatives**: amend the constitution (rejected: no rule changes).
- **Decision**: guard test in Vitest, parsing Markdown table and CSV with plain string code, no new dependency. **Rationale**: the project already runs Vitest in CI. **Alternatives**: a script run by hand (rejected: not enforced).
- **Decision**: Jira gaps fixed by editing descriptions only. **Rationale**: stays in scope and reversible. **Alternatives**: recreate issues (rejected: breaks links and history).
