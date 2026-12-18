# Check it works

1. `npx supabase db start` (or the full local stack), then `npm run dev`.
2. `npm test -- tests/search` for the rules.
3. `npx playwright test tickets/SCRUM-29` from `e2e/web` with the `E2E_SUPABASE_*` variables set (see `e2e/web/CLAUDE.md`).
4. Type a card name: each row shows finish, price and change, or dashes.
