# Quickstart

1. `npm run typecheck -w @tcgdane/e2e-web` and `npm run lint` pass.
2. Without seed variables: `npx playwright test tickets/SCRUM-24/TC-006` (from `e2e/web`) runs the invalid-address test and skips the unknown-id one.
3. With `E2E_SUPABASE_URL` and `E2E_SUPABASE_SERVICE_ROLE_KEY` set (CI `e2e-web` job): the SCRUM-24 specs and `regression/card-detail` pass.
