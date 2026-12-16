# Quickstart: validate SCRUM-73

From the repository root (Node 24):

1. `npm ci`
2. `npm run lint && npm run typecheck && npm test` - all pass.
3. `npm run build` - succeeds; output has no `MODULE_TYPELESS_PACKAGE_JSON`.
4. `git grep -n "disable-warning"` - no match in scripts or workflows.
5. `npm run import:catalog -- --bad-arg` - usage error, no warning.
6. `git tag --list 'v*' | node apps/web/scripts/next-version.ts --branch dev` - prints a tag, no warning.
7. After merge (owner): set Vercel Node.js Version to 24.x, check the next dev build log.
