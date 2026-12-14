# Research: Automatic build version tag

## R1. Where the next-version logic lives
- **Decision**: a pure TypeScript function `nextTag({ tags, branch, bump })` in `apps/web/src/lib/release/next-tag.ts`, run in the workflow by `node apps/web/scripts/next-version.ts` (Node 24 strips types; the repo already does this for `import-catalog.ts`). The module has no imports.
- **Rationale**: unit testable with Vitest, one source of truth, no shell version math.
- **Alternatives**: bash with `sort -V` (hard to test); a third-party action (new dependency, less control).

## R2. Bump semantics
- Base = highest tag matching `^v\d+\.\d+\.\d+$`; pre-release tags are ignored. No stable tag: fail with a clear message.
- On `main`: `patch` (default) gives base+0.0.1; `minor` gives `v<major>.<minor+1>.0`; `major` gives `v<major+1>.0.0`.
- On `dev`: the target is always base with patch +1 (`v0.3.1-dev.1` after `v0.3.0`), N = existing `v<target>-dev.*` count + 1. The `bump` input applies to `main` only; on `dev` it is accepted and ignored. This keeps the spec's example (`v0.3.1-dev.1` after a minor bump) true, because the minor bump is made on `main` first.
- Version ordering uses numeric comparison of the three parts, not string sort.

## R3. Idempotence and concurrency
- `concurrency: { group: release, cancel-in-progress: false }` serializes runs.
- On `push`, if the commit already has a tag of the right kind (stable on `main`, `-dev` on `dev`), skip creating a tag and only create a missing Release. Manual runs always create a new tag.

## R4. Tag creation
- Annotated tag by `git tag -a` with the Actions bot identity, pushed with the built-in `GITHUB_TOKEN` (`permissions: contents: write`). Tags pushed this way do not start other workflows.
- Release by `gh release create <tag> --verify-tag --generate-notes` on `main` only; `--latest` only for stable tags.

## R5. Version at build time
- `apps/web/scripts/build.ts` runs before `next build`: asks `GET /repos/{owner}/{repo}/git/matching-refs/tags/v` (one page, public repo, optional `GITHUB_TOKEN`), finds tags whose object is `VERCEL_GIT_COMMIT_SHA` (annotated tags: resolve through the tag object), picks the stable tag on `main` builds and the highest dev tag on `dev` builds. Any error, timeout (5 s) or no match gives the first 7 characters of the SHA. Locally (no SHA) the value is empty and the footer shows `dev`.
- It sets `NEXT_PUBLIC_APP_VERSION` for the child `next build`; `next.config.ts` passes it into `env` so it is inlined in the browser bundle.
- **Alternatives**: reading `git describe` (Vercel does a shallow clone without tags); writing a file (extra moving part).

## R6. Redeploy when the build beat the tag
- The release job, after pushing the tag, asks `gh api repos/{repo}/deployments?sha=<sha>`; if a deployment for the commit already exists, the build started before the tag and the job POSTs the branch's deploy hook (`VERCEL_DEPLOY_HOOK_PROD` on `main`, `VERCEL_DEPLOY_HOOK_DEV` on `dev`). Without the secret the step is skipped with a `::warning::`. The hook URL is never printed.
- **Alternative**: always redeploy (simpler, one extra build per merge; rejected to save free-tier build minutes).

## R7. Sentry release
- `monitoringOptions()` gets a `release` parameter defaulting to `process.env.NEXT_PUBLIC_APP_VERSION`, kept as a direct `process.env.NEXT_PUBLIC_*` reference so Next inlines it. All three runtimes already call it. An empty value is passed as `undefined`.

## R8. Footer
- A server component rendering `<footer>` with the version (`dev` when empty), added to the root layout after `{children}`. Plain small text, using existing CSS variables.

## R9. Backfill
- `scripts/backfill-version-tags.sh` holds the 36 + 19 `tag commit` pairs. Default prints, per tag, `git tag -a ... <commit>` commands and `git push origin <tag>` (dry run, no side effects); it checks each commit exists locally. The owner runs the printed commands after review. Releases for the historical tags are optional and left to the owner.
