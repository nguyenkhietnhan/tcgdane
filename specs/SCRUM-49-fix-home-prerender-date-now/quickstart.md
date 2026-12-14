# Quickstart: validate SCRUM-49

1. `export NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 NEXT_PUBLIC_SUPABASE_ANON_KEY=<any>`; `npm run build`. Expect no "unstable value `Date.now()`" text.
2. `npm run start -w @tcgdane/web`, open `/`, `/sets`, `/explore`, `/sign-in`, `/portfolio`. Expect 200 and none of that error in the log; the account menu shows the signed-out links.
3. `grep '"node"' package.json apps/web/package.json e2e/web/package.json`: each `24.x`.
4. `npm run lint`, `npm run typecheck`, `npm test`.
