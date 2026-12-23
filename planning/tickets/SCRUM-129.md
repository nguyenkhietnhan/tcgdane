# SCRUM-129: J-02 Price history backfill from the TCGCSV daily archive

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-129
- **Story ID:** J-02 (local-first plan, phase 4; listed there as "J-03 Price history backfill (P-07)")
- **Analyzed:** 2026-12-23
- **Verdict:** Ready to start

## 1. What the ticket asks for

A one-time script that downloads TCGCSV's daily price archives from 2024-02-08, slowly and resumably, and writes the history for the cards in the catalog into the local database, so the card page's price chart has real history.

## 2. User story analysis

- Who: a collector. What: charts with history. Why: see how value changed.
- Format: follows "As a ..., I want ..., so that ...".

| INVEST | Mark | Reason |
|---|---|---|
| Independent | Pass | SCRUM-128 is Done. |
| Negotiable | Pass | Script options are open. |
| Valuable | Pass | Charts start empty without it. |
| Estimable | Pass | Source and schema are known. |
| Small | Pass | 3 points. |
| Testable | Pass | Rows and the chart can be checked. |

- Main flow: run one command → each day's archive is downloaded (or taken from the cache), Pokémon prices are matched to catalog variants as the daily job does, and the changes are saved with their source.
- Edge cases: interrupted run; a day with no archive; a corrupt or unreadable archive; the site throttling; a day already covered by the daily job; the catalog growing later.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Downloads archives from 2024-02-08, slowly (pause, custom User-Agent) | Clear | TCGCSV FAQ: `https://tcgcsv.com/archive/tcgplayer/prices-YYYY-MM-DD.ppmd.7z`, first date 2024-02-08. It asks not to download an archive twice. |
| 2 | Resumable | Clear | Downloaded files are kept; a rerun skips them. |
| 3 | Stores source | Clear | `price_point.source` = `tcgcsv`. |
| 4 | Runs once against the local database; chart history appears on a card page | Clear | |
| M1 | History must count as "checked" | Missing | The chart leaves out days without a `price_run` row after the first recorded one (SCRUM-86), so each processed day needs one. |
| M2 | Older data must be writable | Missing | `ingest_prices` ignores dates older than the last check, so the backfill needs its own database function. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-128 J-01 jobs on the local database | Jira link | Done | None |
| 7-Zip (PPMd) extraction | TCGCSV FAQ | Windows `tar.exe` (bsdtar 3.8.9) reads it (tried on 2024-02-08) | None |
| SCRUM-138 UI-05 card page chart | Jira link | Backlog | Blocked by this ticket |

## 5. Conflicts between Jira, sprint plan and PRD

None that change the work. The local-first plan numbers this story J-03; the v4 CSV and Jira call it J-02.

## 6. Technical approach and subtasks

1. Migration in `db/`: `backfill_prices(source, date, prices)`, `service_role` only, one transaction per day: add a price point when it differs from the latest one on or before that day (never replacing one), move `price_check` forward only, record the `price_run` day.
2. Script `npm run backfill:prices` with `src/lib/prices/` helpers: paced download into a git-ignored cache, extraction with the system `bsdtar`, the daily job's matching, days in ascending order.
3. Tests: Vitest for the run logic, pgTAP for the function.
4. Run it once against the local database and check a card page.

Size: 3 points looks right; the run itself takes about an hour.

## 7. Risks and open questions

1. About 2 GB of downloads and cache. Keeping the files follows TCGCSV's request not to download twice.
2. The database grows with the catalog; the full catalog could mean millions of price points. To weigh before the host is chosen.
3. The licence risk of D18 is unchanged.

## 8. Verdict

**Ready to start.** The blocker is Done and extraction is proven.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-23
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- How is older history written when `ingest_prices` ignores it? → A new migration in `db/migrations/` adds `backfill_prices(source, date, prices)`, executable by `service_role` only, one transaction per day: it adds a price point when the price differs from the latest one of that source on or before that day, never changes or deletes an existing point, moves `price_check.last_checked_on` forward only, and records the day in `price_run`. `ingest_prices` is unchanged; `supabase/` is not touched.
- Which days count as checked? → Only days whose archive was downloaded, read and written completely get a `price_run` row; a missing or unreadable day gets none and shows as a gap.
- How does a rerun resume? → It reuses the cached files without downloading them again and replays every day from 2024-02-08 in ascending order, including days already recorded, so that a day that failed before is filled and later changes are corrected. A day that fails does not stop the run; the run reports it and exits non-zero.
- Change during implementation (2026-12-23): extraction uses 7-Zip, not `bsdtar`; bsdtar failed to decode 15 of the first 84 days.
- How is a partial download prevented from counting as cached? → Download to a temporary name and rename when complete; an unreadable cached file is reported, not silently downloaded again in the same run.
- How slowly? → One download at a time, at least 1 second apart, with a custom `tcgdane` User-Agent and the existing paced retries; stop the run if the site refuses or throttles repeatedly.
- Where are archives kept and how are they extracted? → `.cache/tcgcsv-archive/`, added to `.gitignore` (it is not ignored yet); extraction uses `bsdtar` (on Windows `C:\Windows\System32\tar.exe`; the `tar` in Git Bash is GNU tar and is not the one meant). The script gives a clear error if it cannot read PPMd.
- Which database does the one real run write to? → The local one only. Check that `JOB_DATABASE_URL` names localhost before running; if the local catalog has no real cards with TCGplayer product IDs, import at least one set first.

### Notes
- The full catalog backfill could store millions of price points; check the size after the local run and weigh it before the host is chosen (not this ticket).
- D18 says about 4 MB per archive, the 2024-02-08 file is about 2 MB, so the total may be 2 to 4 GB.
- The TCGCSV FAQ wording in the report was not re-read (no requests to tcgcsv.com in this review); D18 and the PRD confirm daily archives from 2024-02-08.

### Owner answers
(Left for the owner. Keep whatever is written here.)
