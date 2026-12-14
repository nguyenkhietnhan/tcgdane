# Research: SCRUM-50

- **Decision**: Delete with `(await cookies()).delete(RETURN_COOKIE)` in both actions.
  **Rationale**: Same API the confirm route uses (`response.cookies.delete`); the cookie is set with `path: "/"`, which is the delete default.
  **Alternatives**: Set `maxAge: 0` (more code, same effect).
- **Decision**: In sign-up, clear only on the success path; in sign-in, clear on every success, before `redirect()` (which throws).
  **Rationale**: Auto-accepted in `planning/tickets/SCRUM-50.md` section 9. Failed attempts change nothing.
- **Decision**: Only call delete when the cookie exists is not required; deleting a missing cookie is harmless. Tests assert `delete` is called with `return-to`.
- **Decision**: No new `next/headers` mock helper shared; `sign-in-actions.test.ts` gets its own mock like the sign-up test.
