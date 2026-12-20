# Plan: rebuild on Rails and go live in 5 days (by Dec 24, starting Dec 20)

Requirements: `planning/tcgdane-prd-v2.md` (decisions N1-N10). Reference survey: `planning/hobbyai-gap-analysis.md`.

## Launch scope
- Pokémon English only, free, with USD and VND.
- Home, Explore with filters, sets with logos, card page with price chart, search.
- Sign-in and sign-up with Continue with Google, or email and password with verification, plus password reset (N5, N9). Screens follow your mock UI. **Apple sign-in is added after launch**, once you decide on the Apple membership.
- Collections, holdings, cost, gain/loss, manual price, dashboard chart.
- Terms, privacy, takedown contact, account deletion.
- **After launch, in this order:** watchlist, quick add from search, trending, sealed products, price alerts, Japanese catalog, email reports, public showcase, AI assistant connector, other games.

## Stack
- Rails, Turbo, Stimulus, Vite, Tailwind; PostgreSQL on one MatBao Cloud Server (Linux VPS, CS3 or CS4); Cloudflare in front for DNS, TLS and caching; R2 for images. The MatBao plan and budget are **proposed (N6, N7)** until you say yes.
- Reuse the current database schema and search functions.
- Keep the TypeScript catalog, price and FX jobs for launch.

## Needed from you on Day 1
- A yes on the monthly budget and the MatBao plan (N6, N7).
- A MatBao Cloud Server (Ubuntu 22.04 or 24.04, root SSH access). Confirm first: data center location (Vietnam is best for speed from Vietnam), and no limits on outbound traffic to TCGCSV, TCGdex and the FX source.
- Cloudflare with R2, and an email-sending service (needed for verification emails; the VPS's own mail is not used).
- A Google OAuth client. Apple (Developer membership, Sign in with Apple) is not needed for launch.
- The mock sign-in UI by Day 2; until then I use a plain layout.
- Keys entered by you in the server's secret settings, not in chat.
- Existing user data is not moved (N10).

## Days
1. **Dec 20:** Rails app; MatBao server setup (firewall, PostgreSQL, deploy), HTTPS; schema; design tokens and shell.
2. **Dec 21:** import catalog and prices, copy images to R2; Explore, sets, card page, search.
3. **Dec 22:** accounts (email with verification, Google; one account per verified email); collections and holdings. **Checkpoint.**
4. **Dec 23:** gain/loss, dashboard, home, mobile layout (360px and up), legal pages; price history backfill.
5. **Dec 24:** tests, nightly `pg_dump` backup copied off the server and a restore check, speed check, bug fixes; you approve the domain switch.

## To hit the date
- One short task list replaces the per-ticket spec, test case and browser test process.
- Automated tests cover sign-in, data ownership and money calculations only.
- Update the constitution and `CLAUDE.md` for the new stack and process.
- Keep the PRD v2 rules visible in the work: prices older than 48 hours are marked stale; a missing price shows a dash and is left out of profit/loss, with a note.

## Risks
- Five days is very tight; polish and mobile will be rougher than hobbyai.
- A late server or email setup moves the date.
- We run the MatBao server ourselves (updates, firewall, TLS, backups). Shared Cloud Host is not used; it does not suit Rails.
- Apple sign-in is not in the first launch, so its membership timing no longer affects the date.
- Email-and-password sign-up depends on the email-sending service working by Day 3.
- Sign-in with Google and Apple replaces the email-only rule (D16): PRD v2 (N5) says so, and the constitution and `CLAUDE.md` still need the change.
- Price and image sources may limit or refuse public use; check their terms before launch.
- If the Day 3 checkpoint fails, we launch the current app instead and finish Rails afterwards.
- The old app stays available, so the domain can be switched back.
