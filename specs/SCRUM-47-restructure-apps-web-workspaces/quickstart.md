# Quickstart: validate SCRUM-47

Prerequisites: Node.js 24; Docker for the database commands.

1. From the root: `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` all pass.
2. Copy `.env.local` into `apps/web/`, run `npm run dev`, open `/` and `/sign-up`.
3. `npx supabase db start` then `npx supabase test db` (needs Docker).
4. `git log --follow --oneline -- apps/web/src/lib/nav.ts` shows older commits.
5. Hook check: write a file under `apps/web/src` with a deliberate lint error; it is blocked; remove it.
6. Docs: search current docs (not `specs/`) for old root paths; none.
7. CI: `gh pr checks <PR>` shows `checks` and `database` green.
8. Manual (owner): set Vercel Root Directory to `apps/web`, run `scripts/check-preview.sh <PR>`.

Test cases: `planning/testcases/SCRUM-47_TestCases.md`.
