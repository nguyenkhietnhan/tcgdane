# Validation

1. `npm run lint && npm run typecheck && npm test`
2. `npm run e2e -w @tcgdane/e2e-web -- tickets/SCRUM-32 regression/portfolio` with the app pointed at a local Supabase.
3. By hand: edit a quantity on a portfolio page and see the total change; remove a holding with one confirmation.
