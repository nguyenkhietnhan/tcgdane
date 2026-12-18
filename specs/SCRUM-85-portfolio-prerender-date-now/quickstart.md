# Validate

1. Start the dev server against the local Supabase (override `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
2. Create a verified local account, sign in, wait for `/portfolio`; also open `/reset-password`.
3. Server log: before the fix the `Date.now()` error for `/portfolio` appears; after it, none.
4. `npm run lint`, `npm run typecheck`, `npm test`, `npm run e2e -w @tcgdane/e2e-web -- regression/portfolio regression/sign-in`.
