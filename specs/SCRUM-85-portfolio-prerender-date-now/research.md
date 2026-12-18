# Research

- **Decision**: `await connection()` at the start of the page's content component, outside the `try`/`catch`.
- **Rationale**: `cookies()` alone can be resolved in a runtime prerender (partial prefetching), after which the session load calls `Date.now()`. `connection()` waits for a real request. Same fix as SCRUM-49.
- **Alternatives considered**: turning off `partialPrefetching` (changes the whole app); replacing `getUser()` (still reads the time, and weakens the check).
- **To verify**: reproduce before and after on the dev server (quickstart.md).
