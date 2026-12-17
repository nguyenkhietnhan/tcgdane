# Tasks: USD to VND and currency selector

## Phase 1: Foundation

- [X] T001 Migration `fx_rate` (data-model.md: `fx_rate.rate_date`, `fx_rate.usd_vnd`, `fx_rate.source`) in `supabase/migrations/`
- [X] T002 pgTAP tests in `supabase/tests/database/fx_rate.test.sql`; add `fx_rate` to `public_read` in `access_coverage.test.sql`
- [X] T003 [P] `apps/web/src/lib/currency.ts` and `apps/web/src/lib/money.ts` (conversion, rounding, formatting) with tests in `apps/web/tests/money.test.ts`

## Phase 2: US3 rates saved daily (P1)

- [X] T004 [US3] Adapter `apps/web/src/lib/fx/source.ts`, `currency-api.ts`; `NotFoundError` in `apps/web/src/lib/http/paced-fetch.ts`
- [X] T005 [US3] `apps/web/src/lib/fx/ingest.ts`, `store.ts`, `apps/web/scripts/ingest-fx.ts`, script `ingest:fx` in both `package.json` files (contracts/cli.md)
- [X] T006 [US3] D19 lookup `apps/web/src/lib/fx/rate.ts`
- [X] T007 [US3] Tests in `apps/web/tests/fx/`
- [X] T008 [US3] FX step in `.github/workflows/prices.yml`, test in `apps/web/tests/prices/workflow.test.ts`

## Phase 3: US1 selector (P1)

- [X] T009 [US1] `apps/web/src/lib/currency-server.ts`, `apps/web/src/app/currency-actions.ts`
- [X] T010 [US1] `apps/web/src/components/shell/CurrencySelect.tsx`, use it in `TopBar.tsx`; tests in `apps/web/tests/top-bar.test.tsx`, `currency.test.ts`

## Phase 4: US2 note (P2)

- [X] T011 [US2] Note in `apps/web/src/components/browse/CardDetail.tsx` and `apps/web/src/app/cards/[id]/page.tsx`; test in `CardDetail.test.tsx`

## Phase 5: Polish

- [X] T012 Docs: `CLAUDE.md`, `apps/web/CLAUDE.md`
- [X] T013 Run lint, typecheck, tests, database tests

## Review fixes (round 1)

- [X] T014 Catch a rejected save in `CurrencySelect.tsx` so no error page appears
- [X] T015 Fetch missing days newest first in `apps/web/src/lib/fx/ingest.ts`
- [X] T016 Use the mirror when the CDN file is unusable in `currency-api.ts`
- [X] T017 Keep the selector disabled until mounted
- [X] T018 Add tests for `setCurrency` and `getCurrency` in `apps/web/tests/currency.test.ts`

## Review fixes (round 2)

- [X] T019 Report an auth failure in `setCurrency`
- [X] T020 Reset the failure count on a stored day in `apps/web/src/lib/fx/ingest.ts`
