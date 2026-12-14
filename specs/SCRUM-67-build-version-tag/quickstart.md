# Quickstart: validating SCRUM-67

Prerequisites: Node.js 24, `npm ci`.

1. Unit tests: `npm test -- tests/release` (next tag, version lookup, monitoring release).
2. Lint, types: `npm run lint`, `npm run typecheck`.
3. CLI: `printf 'v0.2.14\nv0.2.15-dev.3\n' | node apps/web/scripts/next-version.ts --branch main` prints `v0.2.15`; with `--branch dev` prints `v0.2.15-dev.4`.
4. Footer: `npm run dev`, open `/`; the footer shows `dev`. After a build with `NEXT_PUBLIC_APP_VERSION=0.2.15` it shows `0.2.15`. Browser test: `npm run e2e` (footer spec).
5. Backfill dry run: `bash scripts/backfill-version-tags.sh` prints 36 stable and 19 pre-release tag commands and creates nothing.
6. After merge (manual): merge a ticket into `dev` and see `v0.2.15-dev.1`; merge `dev` into `main` and see `v0.2.15` and its Release; compare with the footers of the preview and production deployments.
