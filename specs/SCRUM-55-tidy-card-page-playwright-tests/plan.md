# Implementation Plan: Tidy the SCRUM-24 card page Playwright tests

**Branch**: `tickets/SCRUM-55` | **Date**: 2026-12-14 | **Spec**: [spec.md](spec.md)

## Summary

Four small edits to existing Playwright specs and the e2e guide. No app code. The Prices section is a `<section aria-labelledby="prices-heading">` in `CardDetail.tsx`, so it has the `region` role named "Prices"; the page object gets a `pricesSection` locator from that.

## Technical Context

**Language/Version**: TypeScript (e2e workspace `@tcgdane/e2e-web`)
**Primary Dependencies**: `@playwright/test`
**Storage**: N/A (seeded through `helpers/browse-seed.ts`)
**Testing**: Playwright; `npm run typecheck -w @tcgdane/e2e-web`, `npm run lint`
**Target Platform**: Chromium against the web app
**Project Type**: Test suite maintenance
**Constraints**: One spec per case under `e2e/web/tickets/<KEY>`; no skip/loosen of other tests (`e2e/web/CLAUDE.md`)

## Constitution Check

No data, money, scope, or access changes. Free tiers, MVP scope and data isolation are not touched. Pass.

## Design

- `e2e/web/pages/card.page.ts`: add `pricesSection = main.getByRole("region", { name: "Prices" })`.
- TC-004 (`regression/card-detail/card-page.spec.ts`): keep the "Prices coming soon" check; add `not.toContainText` for `$`, `USD`, `VND` and a regex `/\d/` on `pricesSection`.
- TC-006: remove the file-level `test.skip`. Test A "SCRUM-24 TC-006: /cards/abc and /cards/0 give a not-found page" (steps 1-2, no skip). Test B "SCRUM-24 TC-006: an unknown id gives a not-found page" (step 3) with `test.skip(!seedConfigured, ...)` inside the test.
- TC-005: comment above the step 3 assertions: the case allows "omitted or a dash"; the test accepts only omission.
- `e2e/web/CLAUDE.md`: one line after the set browsing line.

## Phases 0 and 1

No unknowns, no data model, no contracts. Validation steps are in [quickstart.md](quickstart.md). Research and data model: not needed.
