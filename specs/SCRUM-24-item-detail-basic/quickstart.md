# Quickstart: Item detail, basic

1. `npm ci`; start the local database (`npx supabase db start`) and import a set: `npm run import:catalog -- --set <id>`.
2. `npm run dev`, open a set page, select a card. The page shows image, name, set link, number, rarity, variants and "Prices coming soon".
3. Open `/cards/abc`, `/cards/0` and `/cards/999999999`: each shows the not-found page.
4. `npm run lint`, `npm run typecheck`, `npm test`.
