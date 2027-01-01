# SCRUM-168: [Explore/Card page] Database queries hit the statement timeout on the host

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-168
- **Story ID:** No matching story (bug found on the host)
- **Analyzed:** 2027-01-01
- **Verdict:** Ready to start

## 1. What the ticket asks for

On the host, the database cancelled some Explore queries (a burst on 2026-12-31 20:10 UTC) and one card page query (2026-12-30 07:46 UTC) because they ran longer than the 3 s visitor limit (57014). Both pages should finish within the limit.

## 2. User story analysis

A bug, not a user story, so no story format or INVEST check.

- **Purpose:** visitors can open Explore, search and card pages without an error.
- **Main flow:** a visitor opens `/explore` (with or without a text, filter or sort) or `/cards/<id>`; the reads finish well inside 3 s.
- **Edge cases:** several requests at once on a small server; a cold database cache; a card with about 1,000 saved days per printing; a text with accents, apostrophes, `%` or `_`; rows written later by the import (new search values must follow); a price row not yet marked all-visible by vacuum.

## 3. Acceptance criteria

The ticket has one expected result and no numbered criteria. Proposed reading:

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Explore queries, with a text search too, finish within the time limit | Ambiguous | The trigger is not known, so "no error ever" cannot be tested. Proposal: measurably less database work per request, locally on the full catalog. |
| 2 | The card page query finishes within the time limit | Ambiguous | Same. Proposal: the history read no longer fetches one table page per price point. |
| 3 | Results are unchanged: same cards, order, matching rules and prices | Missing | Proposal, needed for any performance change. |
| 4 | Checked on the host: no 57014 in the runtime log | Missing | Needs the owner to apply the migration and redeploy. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-147 domain switch | Jira link (relates) | In Testing | Not a blocker. The ticket asks for this work before `app.tcgdane.com` moves (step 5). |
| SCRUM-159, SCRUM-162 earlier timeouts | ticket text | Done | Fixed the price lookup only; these queries are different. |
| Host migration and redeploy | `db/migrations` | owner's action | Blocks only criterion 4. |
| Host runtime logs | ticket | Not readable from here | The exact failing requests stay unknown. |

## 5. Conflicts between Jira, sprint plan and PRD

None found. The bug is unplanned work with no story in the plan or CSV.

## 6. Technical approach and subtasks

Measured on 2027-01-01 on the local database (21,439 cards, 7,626,546 price points), as role `anon`:

- Explore text search `char`: 114 ms, of which the scan of `product` is 107 ms; the same scan without `public.search_text` takes about 22 ms. The function has a `set search_path` clause, so PostgreSQL cannot inline it and calls it for every card on every search. `search_cards` (the search box) also calls it for the set name of every non-matching card. The host's log names this function.
- Explore with no text: 139 ms; the rarity list for the filter: 56 ms.
- Card history: `price_point` rows of one printing are spread over the whole table (the backfill wrote them day by day): 264 points needed 264 table pages, 239 read from disk. A printing with 1,000 days needs about 1,000 random page reads, which a cold, small host may not finish in 3 s. This explains the card page error plausibly, not provably.

Proposal:

1. New migration: a stored generated column with the searchable name on `product` and `card_set` (`generated always as (public.search_text(name)) stored`), so it follows every write without job changes. `exploreQuery` and `search_cards` compare these columns instead of calling the function per row.
2. Same migration: make the primary key of `price_point` cover the price (`(variant_id, source, effective_date) include (market_price_usd)`), so the card history and the two-point reads are answered from the index.
3. Tests: pgTAP for the columns (values follow inserts and renames) and the covering key; the existing search tests keep the matching rules; a Vitest check that Explore no longer calls the function per row.
4. Measure before and after.

## 7. Risks and open questions

No open question blocks the work.

1. **The trigger of the bursts is unknown.** Several requests at once on a small server (the website had 0.2 core, SCRUM-146) would stretch a 0.1 s query past 3 s, but that is inferred. The fix lowers the work per request; it cannot promise no timeout under any load.
2. **Index rebuild on the host:** the new index is built beside the old one, so it needs about 0.5 GB of free disk for a moment (the plan bought has 20 GB, shared) and a few minutes, during which price writes wait. Reads of `price_point` wait only while the old key is swapped out.
3. Index-only reads need vacuum to have marked the pages; the newest days may still be read from the table.
4. Deploy order: the new Explore query needs the new columns, so the migration must be applied before the host is rebuilt.

## 8. Verdict

Ready to start. Both slow spots are reproduced in a measurable form locally, the change is contained, and the only owner action (migration and redeploy on the host) comes after the code.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2027-01-01
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- What "finish within the time limit" means when the trigger is unknown → Accept on less database work, measured locally on the full catalog before and after: the text search (Explore and `search_cards`) no longer calls `public.search_text` on a stored name for each row, and the card history read of one printing is answered by an index-only scan on vacuumed pages. No promise of zero timeouts under any load. The 3 s visitor limit stays as it is.
- Must results stay the same → Yes. Same cards, order, matching rules (case, accents, curly apostrophes, `%` and `_` plain) and prices.
- How the database change is made → Stored generated search-name columns on `product` and `card_set`, used by `exploreQuery` and `search_cards`; the `price_point` primary key rebuilt on the same three columns with `include (market_price_usd)`. New migration files only, no job changes.
- Locks while the host applies it → The new `price_point` index must not be built while the transaction already holds an exclusive lock on `product` or `card_set` (adding the columns takes one, and page reads would then wait for the whole index build and time out). Put the `price_point` change in its own migration file.
- The check on the host (criterion 4) needs the owner → Code, local tests and the merge into `dev` do not wait for it. The ticket stays In Testing, not Done, until the owner applies the migrations and then redeploys (`planning/vibehost-deploy-steps.md`, step 2) and the runtime log is checked for 57014. The pull request says: apply the migrations before redeploying.

### Notes
- Checked on the local database (read only): `search_text` has a `set search_path` clause and is called per row; one printing with 645 points needed 645 heap pages (553 read from disk); the primary key of `price_point` is 447 MB, so the new one needs somewhat more than 0.5 GB free while both exist.
- The fix changes nothing for Explore without a text. Log errors of the burst that do not name `search_text` may have another cause (for example load on the 0.2 core website); if 57014 returns after the deploy, that is the next thing to look at.
- Auto deploy on the host was off on 2026-12-25 (`planning/tickets/SCRUM-146.md`), so merging into `dev` does not by itself put the new query on the host. Worth confirming it is still off before the merge.
- SCRUM-168 is not in the backlog CSV or sprint plan (unplanned bug).

### Owner answers
(Left for the owner. Keep whatever is written here.)
