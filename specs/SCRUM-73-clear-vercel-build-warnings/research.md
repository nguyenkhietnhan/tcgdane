# Research: SCRUM-73

- **Decision**: add `"type": "module"` to `apps/web/package.json` only (not the root). **Rationale**: the scripts and configs live under `apps/web`, and Node looks up the nearest package.json. The scripts already use ESM syntax (`import`, top-level `await`, `.ts` extensions). **Alternatives**: `.mts` renames (more churn); keeping the flag (hides the warning only).
- **Decision**: `__dirname` is replaced by `import.meta.dirname` only where a check fails. **Rationale**: Vitest injects `__dirname` in test files, but the config file is loaded as ESM and may not. No `require(` or `module.exports` in `apps/web` (checked).
- **Decision**: `next.config.ts`, `eslint.config.mjs` already load as ESM or are handled by Next; verified by running the checks.
- **Decision**: `cache-dir` is documented in a Jira comment, no repo change. It is not set in the repo (grep); the cause is assumed to be Vercel's build environment.
- **Decision**: Vercel Node.js Version 24.x is a manual owner step in the PR.
