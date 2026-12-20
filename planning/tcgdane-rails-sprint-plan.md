# TCG Dane Rails rebuild: sprint plan

Source: `planning/tcgdane-prd-v2.md` (N1-N10) and `planning/rails-rebuild-plan.md`. Fewest tickets: one Epic and five Stories, one Story per plan day.

## Assumptions
- Team: one owner plus Claude. Sprint "Rails Launch", 2026-12-20 to 2026-12-24 (5 days). The sprint is started on Dec 21, so Day 1 is already running.
- Points: Fibonacci, 1 point is about 2 hours. Velocity is a guess (45 points in 5 days); measure it again after Day 3.
- Board: Backlog, To Do, In Progress, Code Review (self-review plus CI), In Testing (automated tests plus a manual smoke test), Done.
- Done means: the work runs on the server, the automated tests that apply pass, and the PRD v2 rules in the Story hold.
- N6 and N7 (MatBao plan and budget) are Proposed: Story R-01 depends on the owner's yes. Keys and secrets are entered by the owner, never in chat or the repository.
- Apple sign-in, watchlist and everything in PRD v2 section 3 are out of this plan.

## Epic EP-R: Rails rebuild live by 2026-12-24

| ID | Story | Points | MoSCoW | Day | Depends on |
|---|---|---|---|---|---|
| R-01 | Day 1: Rails app, MatBao server, HTTPS, schema, app shell | 8 | Must | Dec 20 | none |
| R-02 | Day 2: Catalog and prices import, Explore, sets, card page, search | 8 | Must | Dec 21 | R-01 |
| R-03 | Day 3: Accounts, collections and holdings (checkpoint) | 13 | Must | Dec 22 | R-02 |
| R-04 | Day 4: Gain/loss, dashboard, home, mobile layout, legal pages, price history | 8 | Must | Dec 23 | R-03 |
| R-05 | Day 5: Tests, backups, speed check, bug fixes, domain switch | 8 | Must | Dec 24 | R-04 |

### Acceptance criteria
**R-01** As the owner I want the Rails app running on the MatBao server so that every later day has somewhere to deploy.
- The app answers over HTTPS through Cloudflare, with PostgreSQL on the same server and secrets set only in the server's secret settings.
- The schema (game, set, product, variant, prices, collections, holdings) and the L1 shell (sidebar, breadcrumb, search, currency menu) exist.
- A deploy from the main branch works without manual file edits.

**R-02** As a guest I want to browse and search the catalog so that I can see card prices without an account.
- Catalog, daily prices and FX rates are imported; card and set images are copied to R2 and pages read only our own database.
- Explore (filters, sort, pages), sets with logos, the card page with the 1W/1M/3M/All chart, and search (name, set, code, number) work, search results under 1 second.
- Prices older than 48 hours are marked stale; a missing price shows a dash.

**R-03** As a collector I want to sign in and keep collections so that I can record what I own.
- Sign-up and sign-in with email and password with verification, password reset, and Continue with Google; one account per verified email.
- Collections can be created, renamed and deleted (the default "Main" cannot be deleted); holdings can be added, edited and removed with printing, quantity, condition, purchase date, cost and manual price; holdings merge only when printing, condition, purchase date and cost all match.
- A guest who tries to add is sent to sign in and returns to the same card; only the owner can read or change a collection. Checkpoint: if this fails, the current app launches instead.

**R-04** As a collector I want to see my total value so that I know my profit or loss.
- Cost and manual price are stored in USD and VND with the entered currency at the purchase date's rate (nearest earlier, else nearest later) and are not re-converted; VND is rounded to the nearest 1,000.
- Dashboard shows total value, profit/loss and the value chart; a missing price is left out of profit/loss with a note; Home, currency choice saved to the account and the 360px mobile layout work.
- Terms, privacy, takedown contact and account deletion exist; price history is backfilled from the TCGCSV archive, slowly and once.

**R-05** As the owner I want the app tested and backed up so that I can approve the domain switch.
- Automated tests cover sign-in, data ownership and money calculations and pass.
- Nightly `pg_dump` is copied off the server and one restore is tested; errors go to Sentry without personal data.
- Catalog pages respond in under 1 second from Vietnam; the owner approves the domain switch and the old app stays available for switching back.

## MVP scope and MoSCoW
All five Stories are Must, because the date is fixed. No change from the PRD v2 priorities.
Cut order if time runs short: price history backfill (R-04), then mobile polish (R-04), then Google sign-in (R-03, email stays), then the speed check (R-05). Never cut: data ownership, money calculations, backups.

## Biggest estimates
- R-03 (13): accounts, email sending service, Google OAuth and holdings in one day; depends on the email service working.
- R-01, R-02, R-04, R-05 (8 each): server setup depends on MatBao, and the import depends on source limits.

## Sprint
| Sprint | Dates | Goal | Points |
|---|---|---|---|
| Rails Launch | 2026-12-20 to 2026-12-24 | A collector can sign up, add a card and see its value on the new Rails app by Dec 24. | 45 |

No dependency points to a later Story.

## Backlog table
| Sprint | Epic | Story | Points | Status | Dependencies |
|---|---|---|---|---|---|
| Rails Launch | EP-R | R-01 Day 1: Rails app, MatBao server, HTTPS, schema, app shell | 8 | In Progress | none |
| Rails Launch | EP-R | R-02 Day 2: Catalog and prices import, Explore, sets, card page, search | 8 | To Do | R-01 |
| Rails Launch | EP-R | R-03 Day 3: Accounts, collections and holdings (checkpoint) | 13 | To Do | R-02 |
| Rails Launch | EP-R | R-04 Day 4: Gain/loss, dashboard, home, mobile layout, legal pages, price history | 8 | To Do | R-03 |
| Rails Launch | EP-R | R-05 Day 5: Tests, backups, speed check, bug fixes, domain switch | 8 | To Do | R-04 |

## Top 5 risks
1. High / high: the MatBao server or email service arrives late. Everything after R-01 and sign-up in R-03 slips. Mitigation: confirm N6 and N7 and the sending service on Day 1; fall back to the current app.
2. High / high: five days is too short for R-03 (13 points). Mitigation: the Day 3 checkpoint; cut order above.
3. Medium / high: we run the VPS ourselves, and nothing is backed up unless we set it up. Mitigation: nightly `pg_dump` to R2 and a tested restore in R-05.
4. Medium / medium: TCGCSV, TCGdex or image sources limit public use or outbound traffic. Mitigation: check terms and MatBao limits on Day 1; import slowly with a custom User-Agent.
5. Medium / medium: the mock sign-in UI arrives late. Mitigation: plain layout until it arrives.
