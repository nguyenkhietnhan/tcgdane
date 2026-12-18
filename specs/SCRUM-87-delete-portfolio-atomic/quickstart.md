# Quickstart

Needs Docker and `npx supabase db start`.

```sh
npx supabase db reset
npx supabase test db
bash scripts/check-delete-portfolio-race.sh   # ends with "All race checks passed"
npm test -- tests/portfolio/actions.test.ts
```

Owner step after merge: apply the new migration to the hosted database.
