# Research: SCRUM-57

No unknowns. Decisions (analysis section 9, spec Clarifications):

- **Decision**: two short guard blocks, no shared helper. **Why**: two call sites, different wording; simplest. **Alternative**: a `safeCookie()` helper; rejected as more code than it saves.
- **Decision**: report the error name only. **Why**: matches the existing `captureException` calls and keeps personal data out.
- **Decision**: keep `redirect` outside the guard. **Why**: it throws on purpose.
