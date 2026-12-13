# Quickstart: validating SCRUM-19

Prerequisites: Node.js 24, `npm ci`. Without Docker only the first two checks run.

1. `npm run lint && npm run typecheck && npm test` from the repository root: all green.
2. `npm run build` compiles the pages and proxy.
3. With local Supabase (Docker): `npx supabase db start`, copy `apps/web/.env.example` to `apps/web/.env.local`, fill the local values, `npm run dev`.
   - Sign up at `/sign-up`, open the mail in the local inbox (port 54324), verify.
   - `/sign-in`: wrong password shows one error; the right one lands on `/portfolio`; reload keeps the session; account menu shows sign-out.
   - `/forgot-password`: request a link, open it, set a password; the old password fails; the new one works. Open the link again: expired-link message.
4. Hosted project (owner, manual): add the `recovery` template from `supabase/templates/recovery.html`, confirm the site URL and the one-hour link lifetime.

Test cases: `planning/testcases/SCRUM-19_TestCases.md`.
