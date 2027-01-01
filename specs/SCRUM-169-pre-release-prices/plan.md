# Implementation Plan: Chart starts at the set's release

## Summary

A `chartSeries` function in `lib/browse/history.ts` picks the chart's days; `getCard` returns the set's release date, which reaches `PriceChart`. No migration, no new dependency.

## Constitution Check

Pass: no data changes, new logic has tests.

## Files

`apps/web/src/lib/browse/{history,card}.ts`, `apps/web/src/components/browse/{CardDetail,CardView,PriceChart}.tsx`, tests in `apps/web/tests/browse/`.
