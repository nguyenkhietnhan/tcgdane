# Check it

1. `npm run db:up`, `npm run db:test` (includes `account_deletion.test.sql`), `npm test`.
2. `npm run dev`; sign up, verify at http://localhost:8025, add a card, open Account menu → Delete account, tick, delete. The home page confirms; signing in again is refused.
