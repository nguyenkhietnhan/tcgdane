# Implementation Plan: Tailwind, design tokens and base components

**Spec**: [spec.md](spec.md)

## Constitution check

Pass: free packages, no data or money change, 360px supported.

## Design

- `next.config.ts`: `@tailwindcss/turbopack` rule for CSS.
- `globals.css`: layer order, theme and utilities, tokens (light and dark), element rules in `@layer base`.
- `layout.tsx`: Inter via `next/font/google`.
- `src/components/ui/`: Button, Input, Select, Pills, SegmentedControl, Table, Dialog; `states/EmptyState` restyled.
