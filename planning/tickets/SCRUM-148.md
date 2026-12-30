# SCRUM-148: [Prices] Rebuild backfilled history when a variant's TCGplayer product ID is corrected

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-148
- **Story ID:** No matching story (improvement found in SCRUM-129, follow-up to J-02)
- **Analyzed:** 2026-12-26
- **Verdict:** Ready to start

## 1. What the ticket asks for

When a variant's TCGplayer product ID is corrected, its saved price history still holds the old product's prices, and a new backfill never overwrites them. The ticket asks for a command that replaces that one variant's history with the corrected product's prices, read from the cached daily archives.

## 2. User story analysis

An operator task, not a user story, so no story format or INVEST check. The owner runs a command; collectors then see a correct chart.

- Main flow: correct the product ID, run the command with the variant's id, the history is rebuilt.
- Edge cases: unknown variant id; variant with no product ID; corrected product with no price in any archive; a day that cannot be downloaded or read; no archive at all.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | After the command, the variant's history holds only the corrected product's prices | Clear | Ticket marks it "Suggested"; adopted |
| 2 | Other variants' price points are unchanged | Clear | Ticket marks it "Suggested"; adopted |
| 3 | A run that cannot read every day changes nothing | Missing | Proposed: otherwise a failed day leaves a shorter history |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-129 price history backfill | Jira link | Done, merged | Provides archives, matching and the database function |
| SCRUM-162 latest price table | Code | Done, merged | Its triggers keep `latest_price` right after a rebuild |

## 5. Conflicts between Jira, sprint plan and PRD

None found. The ticket is not in the sprint plan or CSV (created from open items).

## 6. Technical approach and subtasks

1. New migration: `rebuild_price_history(p_source, p_variant_id, p_prices)`, `service_role` only. In one transaction it deletes the variant's points of that source, inserts one point per price change, and sets `price_check` to the last priced day (removes it when there is no price). pgTAP test.
2. `apps/web/src/lib/prices/backfill.ts`: read every day for the one variant, then call the function once. Any failed day, or no archive at all, writes nothing. Vitest.
3. `apps/web/scripts/backfill-prices.ts`: `--variant=<id>`, not combined with `--to`.
4. Replace the manual cleanup in `apps/web/CLAUDE.md`.

## 7. Risks and open questions

1. The command deletes price points. They are public source data that the archives hold, so a rebuild or a later backfill restores them. Running it on the host is the owner's action.
2. A point newer than the last archived day is removed too; the next price job adds the current price again.
3. A run reads every archived day, so it takes about as long as a backfill from held archives.

## 8. Verdict

Ready to start. Dependencies are done and no open question changes what gets built.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-26
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- May the command delete price points, including those the daily job saved? → Yes. It deletes all `tcgcsv` points of the one named variant and writes the rebuilt ones in the same transaction. Points of other variants and other sources are not touched. The data is public and the daily archives hold it.
- What about days that cannot be read? → Any day that fails to download or read, or no archive at all, means nothing is written and the command exits non-zero. A day for which the source has no archive ("missing") is skipped and is not a failure.
- Unknown variant id (including one the price job does not price: not an English, ungraded card)? → Print an error, change nothing, exit non-zero. No download is needed to find this out.
- Variant with no TCGplayer product ID? → Print an error, change nothing, exit non-zero. Clearing history for a removed ID is not part of this ticket.
- The corrected product has no price in any archive (all days read)? → The variant's `tcgcsv` points and `price_check` row are removed, the command says that no price was found, and exits 0.
- Does the rebuild record `price_run` days? → No. It never adds or removes `price_run` rows, because one variant's rebuild does not show that the other variants were checked on a day.
- How are the rebuilt points formed? → As the backfill does: days oldest first, the same matching, rounded to cents, a point only where the price differs from the previous priced day; `price_check.last_checked_on` is the last day with a price, even if that is earlier than before.
- How is the command called? → `npm run backfill:prices -- --variant=<variant id>`; not combined with `--to`; a bad value exits 2. Held archives are reused and days not held are downloaded as the backfill does.
- How is it tested? → pgTAP for the database function (replaced history, other variants unchanged, empty result, `service_role` only) and Vitest for the run logic (failed day writes nothing, unknown id, no product ID).

### Notes
- A computer without the archive cache (such as the web host) would first download every day at 10 s or more apart (about 3 hours) and needs 7-Zip. Running the command there is the owner's action.
- A later catalog import can replace a product ID corrected by hand if the source still gives the old one; that is not part of this ticket.
- Days shown in a chart still depend on `price_run`; on a database that was never backfilled, rebuilt history may show gaps until the full backfill runs.
- `planning/acceptance/2026-12-23-local-acceptance.md` still says SCRUM-129 is open; Jira has it Done.

### Owner answers
(Left for the owner. Keep whatever is written here.)
