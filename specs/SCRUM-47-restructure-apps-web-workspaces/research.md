# Research: SCRUM-47

## Decisions

- **Workspace layout**: root `package.json` with `workspaces: ["apps/*", "e2e/*"]`; app package `@tcgdane/web`. Alternatives: pnpm or Turborepo (rejected: the plan decides plain npm workspaces).
- **Root scripts**: `npm run <x> -w @tcgdane/web` forwarding for `dev`, `build`, `start`, `lint`, `typecheck`, `test`. `npm test -- tests/nav.test.ts` still reaches Vitest because npm passes arguments after `--` through the forwarding script.
- **Move method**: `git mv` for tracked files; ignored/generated files (`.next`, `next-env.d.ts`, `tsconfig.tsbuildinfo`, `node_modules`) deleted at the old place.
- **backlog-sync path**: `path.join(__dirname, "..", "..", "..", "planning", file)` (the test is at `apps/web/tests`).
- **ESLint hook**: find the nearest `eslint.config.mjs` above the edited file, run `npx eslint` from that folder with the path relative to it. Files with no config above them (for example `scripts/*.mjs`) are skipped; at implement time check what the hook did for them before and keep that behaviour.
- **Next.js workspace root**: read `apps/web/node_modules/next/dist/docs` or the root `node_modules/next/dist/docs/` guide first; add `outputFileTracingRoot` only if the build warns.
- **CI**: keep `npm ci` at the root and root script names, so the `checks` steps do not change; `database` job unchanged.
- **Vercel**: manual (Root Directory `apps/web`, include source files outside the root directory). Not done by this run.
- **`.env.local`**: documented copy step only (Clarifications).

## Unknowns

None remaining. Items checked at implement time: the hook's behaviour for files outside `apps/web`, and whether Next.js warns about the workspace root.
