# Tasks: Vibe Host builds with Node 24

## User Story 1 - The host uses the tested Node version (P1)

- [X] T001 [US1] Add `.nvmrc` and `apps/web/.nvmrc`, each containing `24`
- [X] T002 [US1] In `planning/vibehost-dry-run-steps.md`, say the build log must show Node 24 and no `EBADENGINE` warning

## User Story 2 - The declarations cannot drift apart (P2)

- [X] T003 [US2] Add `apps/web/tests/node-version.test.ts` comparing the `.nvmrc` files, the `engines.node` of the three packages and every `node-version` in `.github/workflows`; check it fails when one differs, then undo

## Polish

- [X] T004 Run `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`
- [ ] T005 Manual (owner): redeploy from `dev`; the build log shows Node 24 without `EBADENGINE`; Home, `/explore` and `/sets` show data
