# Quickstart: SCRUM-53

Prerequisites: Docker, `npx supabase start`, env variables from `npx supabase status` (see `e2e/web/CLAUDE.md`).

1. `npm run lint` and `npm run typecheck` pass.
2. From `e2e/web`: `npx playwright test regression/sets tickets/SCRUM-23` passes.
3. `npx playwright test regression/sets tickets/SCRUM-23 --repeat-each=3 --retries=0` passes.
4. Make a seed request fail on purpose (temporary change, not committed) and check no `e2e-*` game or sets remain.
5. CI: the `e2e-web` job shows the normal run and the repeat step, both green.
