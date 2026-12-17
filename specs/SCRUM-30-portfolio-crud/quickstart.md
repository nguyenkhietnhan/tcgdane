# Validation

1. `npx supabase db reset` then `npx supabase test db`.
2. `npm run lint`, `npm run typecheck`, `npm test`.
3. With the app pointed at the local Supabase, sign in and open `/portfolio`: walk the scenarios in [spec.md](spec.md).

Owner step for the hosted database: apply the new migration (`npx supabase db push`).
