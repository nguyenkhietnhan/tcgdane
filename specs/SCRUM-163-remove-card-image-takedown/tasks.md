# Tasks: Takedown removal

## Foundational

- [X] T001 Migration `db/migrations/20261230000000_image_removal.sql` (data-model.md: product.image_removed_at, product.image_removed_key, card_set.logo_removed_at, card_set.logo_removed_key)
- [X] T002 pgTAP `db/tests/image_removal.test.sql`: columns, visitors cannot change them, service_role can
- [X] T003 `Storage.delete` in `apps/web/src/lib/storage/storage.ts`, with tests in `apps/web/tests/storage/storage.test.ts`

## US1: remove for good (P1)

- [X] T004 [US1] Copy skips marked rows and blocked keys in `apps/web/src/lib/storage/copy.ts`, with tests
- [X] T005 [US1] Remove in `apps/web/src/lib/storage/takedown.ts`, with `apps/web/tests/storage/takedown.test.ts`
- [X] T006 [US1] Command `apps/web/scripts/image-takedown.ts` and `image:takedown` in both `package.json` files

## US2: restore (P2)

- [X] T007 [US2] Restore in `takedown.ts` and the command, with tests

## Polish

- [X] T008 `planning/takedown-steps.md`; note in `apps/web/CLAUDE.md` and `CLAUDE.md` data jobs line
- [X] T009 Run quickstart.md against the local database

## Review fixes (round 1)

- [X] T010 R2 delete fails on 404 (`storage.ts`)
- [X] T011 Refuse a local database with R2 (`takedown-cli.ts`)
- [X] T012 Follow holders until none is new (`takedown.ts`)
- [X] T013 Bad storage setting exits 2 (`image-takedown.ts`)
