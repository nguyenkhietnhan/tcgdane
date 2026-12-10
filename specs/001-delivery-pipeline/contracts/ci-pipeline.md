# Contract: CI Pipeline

The interface between the repository and its automation.

## npm scripts (repository `package.json`)

| Script | Behavior | Exit code |
|---|---|---|
| `dev` | Start the local dev server | n/a |
| `build` | Production build | Non-zero on failure |
| `lint` | ESLint over the source | Non-zero on any error |
| `typecheck` | Generate Next.js route types (`next typegen`), then TypeScript check with no output files | Non-zero on any type error |
| `test` | Vitest, single run | Non-zero on a failing test or when no tests are found |

## GitHub Actions workflow (`.github/workflows/ci.yml`)

- **Triggers**: `pull_request`, and `push` to `main`.
- **Steps**: install with `npm ci`, then `lint`, `typecheck`, `test`, each as its own step.
- **Result**: The workflow fails if any step fails. Its check name is stable, so it can be required by a branch rule.
- **Secrets**: None needed in F-01.

## Hosting (Vercel)

- **Production**: Each merge to `main` builds and deploys. A failed build leaves the previous deployment live.
- **Preview**: Each pull request gets an address, shown on the pull request and updated on each push.
- **Plan**: Free (Hobby).

## Repository rules

- `.env*` is ignored, except `.env.example`.
- Changes reach `main` through a pull request merged on green checks.
