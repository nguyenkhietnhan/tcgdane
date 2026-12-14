# SCRUM-22: C-02 Text search

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-22
- **Story ID:** C-02 (summary prefix matches plan and CSV)
- **Analyzed:** 2026-12-14
- **Verdict:** Ready to start

## 1. What the ticket asks for

A search box that finds Pokémon cards by text. Results update as the user types and each row shows image, name, set, number and rarity. Search must answer in under 500 ms at p95 on the free tier, measured on a test set. With an empty query the user sees their recent searches. When nothing matches, the user sees a suggestion. Recent searches are stored. Signed-out visitors can search too (A-03, PRD US-1.1).

## 2. User story analysis

- **Who, what, why:** a user wants to find cards by text. No "so that" is given; the benefit is reaching a card page and, later, adding it to a portfolio. [Proposal]
- **Format:** "As a user, I want ..." without a "so that". Acceptable.
- **INVEST:**

| Criterion | Mark | Reason |
|---|---|---|
| Independent | Pass | Only needs C-01 (Done). It blocks A-03 (SCRUM-20) and P-05 (SCRUM-29), not the other way round. |
| Negotiable | Pass | Matching method, UI layout and storage of recent searches are open. |
| Valuable | Pass | Main way to reach a card. |
| Estimable | Pass | 5 points. |
| Small | Partial | Index and query, live-results UI, recent-search storage and a latency test set in 5 points (about 15 hours) is tight. |
| Testable | Partial | The 500 ms target needs a defined test set and measurement point (see open questions). |

- **Main flow:** user opens search, types, results show after a short delay, user opens a card (the card page is C-04; until then the link may go to a placeholder).
- **Edge cases:**
  - Empty or whitespace-only query: recent searches, not an error.
  - Fast typing: older responses must not overwrite newer ones.
  - Special characters, very long input, and `%`/`_` characters in the query must not break the query or act as wildcards.
  - Accents and case ("pokemon", "Pokémon"), partial words ("char"), name plus number ("pikachu 025").
  - Card with no image (26% in the D18 sample): placeholder. Card with no rarity (16%): show nothing or a dash.
  - Many matches: results are capped, with a stated limit.
  - Search service error or offline: error state with retry.
  - Signed-out visitor: search works, recent searches still work (storage choice is open question 1).
  - Same query repeated: stored once, moved to the top. Stored list is capped.
- **Suggested rewrite:** not needed.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1a | Results appear as the user types | Ambiguous | Needs a delay (debounce) and a minimum length. Proposal: 200 ms debounce, 2 characters minimum. |
| 1b | Each result shows image, name, set, number and rarity | Clear | Fields exist in `product` and `card_set`. Price is not shown here; P-05 adds it. |
| 1c | p95 under 500 ms on the free tier, measured on a test set | Ambiguous | Which test set (size, queries), measured where (database query only, server response, or in the browser), and under what load. Proposal: the full imported catalog (about 20,000 cards), a fixed list of 50 or more queries, measured as server response time over repeated runs, with the result recorded in the PR. |
| 2a | Empty query shows recent searches | Clear | |
| 2b | No results shows a suggestion | Ambiguous | PRD 4.2 says "suggestions and scan instead", but the scanner is out of the MVP. Proposal: a short tip such as "Try a shorter name or check the spelling", plus a link to browse sets (C-03). |
| 2c | Recent searches are stored | Ambiguous | Where (database or browser), for whom (signed-in only or guests too), how many, and whether a user can clear them. |
| – | Missing: error and loading states | Missing | PRD 4.2 lists loading (skeleton rows) and error. Add both. |
| – | Missing: data isolation for recent searches | Missing | If stored in the database they are personal data and need row-level security, with the new table following the grants and policy rules in `CLAUDE.md`. |
| – | Missing: `search_performed` event | Missing | PRD section 13 lists it, but the app has no analytics yet (only Sentry, errors only). Proposal: not in this story; record as a follow-up. |
| – | Missing: rate limit on search | Missing | PRD section 11 asks for rate limits on search. Proposal: not in this story; note as a risk. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-21 C-01 Catalog import | Jira link, plan, CSV | Done | Does not block. The import script exists. Whether the hosted database holds the full catalog is Unknown; local testing needs an import into a local database. |
| SCRUM-14 database schema | Implied | Done | `product`, `card_set`, `variant` exist. SCRUM-14's spec put the recent-searches table out of scope and left it to C-02. |
| SCRUM-16 app shell | Implied | Done | The top bar shows search as unavailable; this story replaces that. |
| SCRUM-20 A-03 Guest browsing | Jira link, plan | Backlog | Blocked by this ticket. |
| SCRUM-29 P-05 Price in search rows | Jira link, plan | Backlog | Blocked by this ticket. |

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Fields in a result row | image, name, set, number, rarity | Same | US-2.1: image, name, set, number, market price | Follow the plan. Price comes with P-05. |
| Points and sprint | 5, S1 | 5, S1 | – | None |
| Dependencies | blocked by C-01 | C-01 | – | None |
| Recent searches | "stored" | "stored" | US-2.4: recent queries listed and tappable, from the observed Collectr "search history" | Follow the plan; tappable is a reasonable reading. |
| Empty query | recent searches | same | Recent searches and trending | Trending is not in the plan; leave it out. |

## 6. Technical approach and subtasks

Stay within the stack: Next.js 16 and Supabase, free tier. Read the Next.js docs in `node_modules/next/dist/docs/` first (see `apps/web/CLAUDE.md`). [All of this is proposal.]

1. **Migration** (`npx supabase migration new`): enable `pg_trgm` and `unaccent`, add a trigram index on the product name, and a search function or view joining `product` and `card_set` that returns image, name, set, number and rarity. Add a pgTAP test that checks results and that the index is used.
2. **Recent searches table**, in the same migration, following the `CLAUDE.md` rules (revoke, grants, row-level security, policy, `access_coverage.test.sql`). Only if question 1 is answered with the database.
3. **Search query module** in `src/lib/` that cleans the input, caps length and result count, and calls the database with the server client.
4. **Search UI**: replace the top bar's "unavailable" search with a live search (debounced, cancels stale requests, loading, empty, no-results and error states, using the shared `states/` components), and a results page or panel.
5. **Recent searches**: save on submit or on opening a result, list on empty query, cap and de-duplicate, clear option.
6. **Tests**: Vitest for query cleaning and the recent-search list; pgTAP for the search function; a script that times a fixed query list against the imported catalog and prints p50 and p95.
7. **Docs**: update `apps/web/CLAUDE.md`.

Size: 5 points looks right to slightly low. The latency test set and the recent-search storage are the parts that can grow.

## 7. Risks and open questions

1. **Where are recent searches stored, and for whom?** Guests can search (A-03). Options: browser storage for everyone (no new table, no personal data on the server); database for signed-in users and browser storage for guests; database only (guests get none). Proposal: browser storage for guests, database for signed-in users, last 10 queries each. If the owner wants no new server-side personal data, use browser storage only. This could be an owner-only question, since it adds stored personal data.
2. **What is the test set and measurement point for the 500 ms target?** See criterion 1c. The free tier's cold start and the distance from the app to the database can dominate the result.
3. **What is the "suggestion" on no results?** See criterion 2b.
4. **How much of the catalog is in the hosted database?** Unknown; settles whether the latency check can run against real data.
5. Risk: the free Supabase tier can be paused when idle, which makes the first search slow.
6. Risk: trigram search may rank poorly for name plus number queries; keep ranking simple and test a few real queries.

## 8. Verdict

**Ready to start.** The one dependency, C-01, is Done. The open questions have reasonable proposals and none stops the work from starting.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-14
- **Round:** 1

### Defects
- None. Jira criteria, links (SCRUM-21 Done; SCRUM-20 and SCRUM-29 blocked by this ticket), points, sprint, and plan/CSV rows match the report.

### Needs owner
None

### Auto-accepted
- Where recent searches are stored, and for whom → browser storage (localStorage) for everyone, signed in or not, last 10 queries, de-duplicated with the newest first, with a clear option. No new database table and no new server-side personal data (this collects less than the report's database proposal, so it is not owner-only). Subtask 2 (recent searches table) is dropped.
- Test set and measurement point for 500 ms p95 → the imported catalog (about 20,000 cards, or whatever the local import holds, stated in the PR), a fixed list of 50 or more queries, server response time over repeated runs, p50 and p95 recorded in the PR.
- Suggestion on no results → short tip ("Try a shorter name or check the spelling") plus a link to browse sets (C-03, placeholder until built).
- Debounce and minimum length → 200 ms debounce, 2 characters minimum.
- Loading (skeleton rows) and error (with retry) states → added, as PRD 4.2 lists them.
- `search_performed` event and rate limit on search → not in this story; record as follow-ups.
- Trending searches on empty query → left out (not in the plan).
- Hosted catalog size unknown → run the latency check against a local import and say so in the PR.

### Notes
- Free-tier Supabase pausing and trigram ranking for name plus number queries are risks only.

### Owner answers
(Left for the owner. Keep whatever is written here.)
