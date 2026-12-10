# Research: Delivery Pipeline (F-01)

No `NEEDS CLARIFICATION` remained in the Technical Context. The items below record decisions and the points to verify.

## R1. Test runner

- **Decision**: Vitest, with `npm test` running it once (non-watch).
- **Rationale**: Light setup for TypeScript with Next.js, and the constitution needs unit tests for money math later. Readiness report open question 3 proposed it.
- **Alternatives**: Jest (heavier config for TypeScript), Node's built-in runner (fewer features for later component tests).
- **Failure on empty**: Vitest exits non-zero when no test files are found, which satisfies FR-006. Plan verifies this once.

## R2. CI service

- **Decision**: GitHub Actions, one workflow with lint, typecheck and test steps, triggered on `pull_request` and on `push` to `main`.
- **Rationale**: The repository is already on GitHub, so there is nothing new to operate. Free minutes for private repositories should cover this load.
- **Alternatives**: Running checks only inside Vercel's build (checks would not be separate and would not show per step).
- **To verify**: The current free minutes allowance for private repositories.

## R3. Hosting and previews

- **Decision**: Vercel Hobby plan, repository imported through its GitHub integration. `main` is the production branch and every pull request gets a preview.
- **Rationale**: Matches the stack in the constitution and D12.
- **To verify**: Hobby plan terms (non-commercial use) against later PRO or affiliate income. This does not block the MVP, since D6 has no billing. Also confirm the owner has a Vercel account linked to GitHub.
- **Preview access**: A sign-in requirement is acceptable because only the owner opens previews.

## R4. Keeping failed checks out of production

- **Decision**: Work through pull requests and merge only on green. Turn on a branch rule requiring the check if the free plan allows it on a private repository. Otherwise record it as the owner's rule in `README.md`.
- **Rationale**: Vercel deploys independently of GitHub Actions, so only the merge step gates production. This resolves readiness open question 1.
- **Alternatives**: Make Vercel wait for the GitHub check before promoting (available on some plans, so verify), or have the workflow itself deploy (adds a second deploy path and secrets).
- **To verify**: Whether branch protection with required checks works on a private repository on the free plan.

## R5. Scaffolding into a non-empty repository

- **Decision**: Run the Next.js scaffold in a temporary folder outside the repository, copy the files in, and keep the existing `README.md`, `CLAUDE.md`, `planning/`, `.claude/` and `.specify/`. Merge the scaffold's `.gitignore` entries into the existing one.
- **Rationale**: The scaffold tool refuses non-empty folders and may overwrite the README.
- **Alternatives**: Scaffold in place with prompts (risks overwriting).

## R6. Secrets

- **Decision**: `.gitignore` covers `.env*` except `.env.example`. `.env.example` lists variable names only (empty at first, with a comment on where values are set). Real values live in Vercel and GitHub settings.
- **Rationale**: Constitution principle VI. F-01 has no real secret yet, so the rule is set up for F-02 and later stories.
- **Order**: The ignore rules are committed before any env file can exist.

## R7. Quality of the check run

- **Decision**: `package.json` scripts `lint`, `typecheck` (`next typegen && tsc --noEmit`, because the route types are generated, not committed) and `test`. CI runs `npm ci` and then the three scripts as separate steps, so each result is visible.
- **Rationale**: One command per check is easy to document and run locally.
