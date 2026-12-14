# Implementation Plan: Item detail, basic (C-04)

**Branch**: `tickets/SCRUM-24` | **Date**: 2026-12-14 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/SCRUM-24-item-detail-basic/spec.md`

## Summary

One public server-rendered page, `/cards/[id]`. It reads one card product with its set and variants in a single query, and shows image, name, set (linked to `/sets/<code>`), number, rarity, a variants list and a "Prices coming soon" placeholder section. A bad id, an unknown id or a sealed product calls `notFound()`. No database change.

## Technical Context

**Language/Version**: TypeScript, Next.js 16 (App Router, `cacheComponents` on), React 19

**Primary Dependencies**: existing `@supabase/ssr` server client. No new packages. Dynamic params need a Suspense boundary under `cacheComponents` (as in `/sets/[code]`); read `node_modules/next/dist/docs/` before writing the page.

**Storage**: Postgres, read-only (`product`, `card_set`, `variant`), all readable by `anon`. No migration.

**Testing**: Vitest (id parser, row mapping, components with `renderToStaticMarkup`); Playwright later (TC-001 to TC-008).

**Target Platform**: Web, Vercel plus Supabase free tier

**Project Type**: web-app

**Performance Goals**: one query per page view; same speed as set pages.

**Constraints**: free tiers only; guests allowed; English only; no prices.

**Scale/Scope**: 1 route, 1 query function, 2 small components, 1 helper.

## Constitution Check

| Principle | Result |
|---|---|
| I Decisions table | Pass. |
| II MVP scope | Pass. Web, English, no prices yet. |
| III Data model | Pass. Reads game → set → product → variant; variants are shown, not the product price. |
| IV Price data | Pass. Placeholder only. |
| V Money | Pass. No money. |
| VI Isolation | Pass. Public catalog data only. |
| VII Free tiers | Pass. No new service. |

Post-design re-check: still passes.

## Project Structure

```text
specs/SCRUM-24-item-detail-basic/   spec.md plan.md research.md data-model.md quickstart.md tasks.md
apps/web/src/lib/browse/card.ts     parseCardId, getCard
apps/web/src/app/cards/[id]/page.tsx
apps/web/src/components/browse/CardDetail.tsx   image, facts, variants, prices placeholder
apps/web/src/components/browse/browse.module.css (extend)
apps/web/tests/browse/card*.test.ts(x)
apps/web/CLAUDE.md, CLAUDE.md       document the feature
```
