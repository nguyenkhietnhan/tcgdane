# Implementation Plan: Local image storage

**Branch**: `tickets/SCRUM-130` | **Spec**: [spec.md](spec.md)

## Technical Context

Next.js 16, Node 24 scripts, PostgreSQL (`db/`). One small new dependency, `aws4fetch` (free, MIT), to sign R2 requests.

## Constitution Check

IV (our own copy of images), free and no paid service yet (N7: nothing is created at Cloudflare), secrets only as setting names. Pass.

## Design

- Migration `local_images`: `product.image_key`, `card_set.logo_key`; `search_cards` and `list_set_cards` return the key in their `image_url` column (same signature, so grants stay).
- `src/lib/storage/`: `keys.ts` (safe keys, `imageSrc`), `storage.ts` (local and R2), `copy.ts` (the copy run).
- `src/app/media/[...key]/route.ts`; `scripts/copy-images.ts`. Set logo addresses are read by the copy command from TCGdex's set list.

## Research

- aws4fetch instead of the AWS SDK (size) or hand-written signing (easy to get wrong).
- A key column instead of rewriting `image_url`: the import compares and writes `image_url`.
