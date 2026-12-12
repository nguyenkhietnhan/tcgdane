# Research: SCRUM-48

No unknowns were left as NEEDS CLARIFICATION. These decisions fill the gaps.

## Decisions

1. **Playwright package and version**
   - Decision: `@playwright/test` ^1.66 as a devDependency of `e2e/web` only.
   - Rationale: current release (`npm view @playwright/test version` gave 1.66.0). One workspace owns it, so the web app's install is unaffected.
   - Alternatives: Cypress (heavier, not named by the ticket); root devDependency (mixes concerns).

2. **Finding the right files**
   - Decision: `testDir: "./specs"`, `testMatch: "**/*.spec.ts"`. Vitest keeps its include `tests/**/*.test.{ts,tsx}` inside `apps/web`, so neither sees the other's files by path or by suffix.
   - Alternatives: shared naming only (fragile).

3. **Web server**
   - Decision: `webServer` with `url` = base URL and `reuseExistingServer: !process.env.CI`. Locally the command is `npm run dev -w @tcgdane/web`; in CI it is `npm run build -w @tcgdane/web && npm run start -w @tcgdane/web`. The `cwd` is the repository root (`../..`).
   - Fallback (agreed in analysis section 9): if the build fails without `NEXT_PUBLIC_*` values, CI uses the dev server too. Confirmed when implementing (T008): with `CI=1` and the Supabase and Sentry variables set empty, `npm run build` succeeds and both tests pass on the production build, so CI uses build and start; the Supabase client reads its variables only when `createClient()` runs (`apps/web/src/lib/supabase/server.ts`), so the build is expected to work.
   - Rationale: a production build is closer to what ships; the dev server is simpler locally.

4. **Retries and evidence**
   - Decision: `retries: process.env.CI ? 1 : 0`, `trace: "on-first-retry"`, `screenshot: "only-on-failure"`, `reporter: [["html", { open: "never" }], ["list"]]`, `forbidOnly: !!process.env.CI`.

5. **What the spec asserts**
   - Decision: submit the sign-up form with a 7-character password (TC-008) and a malformed email (TC-009) and read the alert text. Messages come from `MESSAGES` in `apps/web/src/lib/auth.ts` ("Use at least 8 characters.", "Enter a valid email address."). Hard-coded strings in the spec, so a copy change in the app is caught as a failure, not hidden by sharing the constant.
   - Checked: the form uses `noValidate` and the server action validates before it creates a Supabase client, so no Supabase variables are needed.
   - Alternatives: import `MESSAGES` (couples the spec to app source; needs path alias setup).

6. **TypeScript for the e2e project**
   - Decision: its own small `tsconfig.json`; type check by `npx tsc --noEmit -p e2e/web` as part of the `e2e` workflow notes (not added to the existing `typecheck` script, to keep `checks` unchanged).
   - Alternatives: skip type checking (Playwright still transpiles).

7. **CI job**
   - Decision: job `e2e-web`: checkout, Node 24 with npm cache, `npm ci`, `npx playwright install --with-deps chromium`, `npx supabase db start`, `npm run e2e`, then `actions/upload-artifact@v4` with `if: failure()` for `e2e/web/playwright-report/` and `e2e/web/test-results/`. No browser cache. Not added to required checks.

8. **Variables**
   - Decision: `.env.example` gets `E2E_BASE_URL` (default noted as `http://localhost:3000`) and the names the later email helper needs: `E2E_SUPABASE_URL`, `E2E_SUPABASE_SERVICE_ROLE_KEY`, `E2E_MAILBOX_URL` (names only; local values come from `npx supabase status`).
