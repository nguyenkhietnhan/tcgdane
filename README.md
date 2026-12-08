# TCG Dane

A portfolio tracker for Pokémon TCG collectors, modelled on the feature set of Collectr. It answers two questions: "What do I own?" and "What is it worth?"

## Status

Planning phase. The repo holds the product requirements, sprint plan and backlog, and no application code yet.

## Product summary

- **Users:** collectors in the United States and Vietnam, with prices in USD or VND.
- **Platform:** responsive web app, English only. iOS and Android come later.
- **MVP:** email sign-up, Pokémon catalog search and set browsing, daily-updated prices with history charts, portfolios with cost basis and gain/loss, manual price override, a dashboard, and account deletion.
- **Not in the MVP:** card scanner, trade analyzer, social features, paid plan, other games, Google and Apple sign-in.
- **Vietnam prices:** US market prices converted to VND. Local prices are entered with the manual override.

## Planned stack

Next.js on Vercel, Supabase (Postgres and email auth), a scheduled daily price job and Sentry, all on free tiers. The planned price source is pokemontcg.io with its embedded TCGplayer prices, still to be confirmed in Sprint 0.

## Timeline

One person, full time.

| Sprint | Dates | Goal |
|---|---|---|
| S0 | Dec 7-11, 2026 | Deployed empty app, database schema, price source decided |
| S1 | Dec 14-25, 2026 | Sign up, sign in, search and browse the catalog |
| S2 | Dec 28, 2026 - Jan 8, 2027 | Daily prices in USD or VND with charts, portfolios |
| S3 | Jan 11-22, 2027 | Holdings, value and gain/loss, dashboard, price override |
| S4 | Jan 25 - Feb 5, 2027 | Compliance, testing, private beta with 20-50 users |

## Documents

- [Product requirements document](planning/tcgdane-prd.md)
- [Sprint plan](planning/tcgdane-sprint-plan.md)
- [Backlog (CSV)](planning/tcgdane-backlog.csv)
