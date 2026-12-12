# SCRUM-21: C-01 Pokemon catalog import

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-21
- **Story ID:** C-01 (summary prefix matches plan and CSV)
- **Analyzed:** 2026-12-12
- **Verdict:** Ready to start

## 1. What the ticket asks for

A script, run by the owner, that copies the Pokémon catalog from TCGdex into the database: sets, cards, card images, and one variant record per finish (Normal, Holofoil, Reverse Holofoil and others). Running it twice must not create duplicates, and running it later must pick up new sets. It is the base for search (C-02), sets browsing (C-03), card detail (C-04) and price ingestion (P-01).

## 2. User story analysis

- **Who, what, why:** the owner wants the full catalog in the database. There is no stated "so that"; the benefit is that the catalog stories (C-02 to C-04) and prices (P-01) have data. [Proposal]
- **Format:** "As the owner, I want ..." without a "so that". Acceptable for a data setup story.
- **Type:** a technical/data task typed Story. It has no user-facing screen of its own, so INVEST is not applied in full. Its value shows through C-02 to C-04.
- **Main flow:** the script reads the TCGdex set list, then each set's cards, then each card's detail. For each it upserts `card_set`, `product` (type `card`) and one `variant` per finish. Image URLs go in `product.image_url`.
- **Edge cases:**
  - Re-run: no duplicates, changed fields updated, new sets added.
  - Run stopped halfway: the next run completes it.
  - Card with no image (26% in the D18 sample): placeholder.
  - Card with no rarity (16% in the sample).
  - TCGplayer product ID only in `pricing.tcgplayer`, not in `variants_detailed[].thirdParty` (D18): read both.
  - Card with no TCGplayer product ID (5%): variant is still created, ID left null.
  - TCGdex unreachable or an item request fails: report it, do not leave a half-written card.
  - Pocket (digital) sets: D18 excluded them from its sample; not stated for the import.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Sets, cards and images import via script | Ambiguous | "Images" could mean storing the URL or downloading the files. The schema has `image_url text` only, and image rights are "not checked" in D18. Proposal: store TCGdex image URLs, no downloads. |
| 2 | The import is idempotent | Clear | Testable: run twice, row counts and content are identical. Keys already exist: `card_set (game_id, code)`, `product (set_id, key)`, `variant` unique on product, finish, language, grade. |
| 3 | It can be re-run for new sets | Clear | Test with a fake source that gains a set. |
| 4 | Each card has set, number, rarity | Clear | Rarity may be null when the source has none (16% in the D18 sample); that should not fail the import. |
| 5 | Variants are separate variant records | Clear | One row per finish; external IDs (`tcgdex_card_id`, `tcgplayer_product_id`) per D18. |
| 6 | (Missing) Cards with a missing image | Missing | D18 says to plan a placeholder. Needed for C-02 to C-04 to display. |
| 7 | (Missing) Failure behaviour and a run summary | Missing | What happens when TCGdex fails mid-run; the script should print counts and exit non-zero on failure. |
| 8 | (Missing) Language scope | Missing | Schema defaults to `en`. Proposal: English only. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-14 F-02 Database schema v1 | Jira "relates to", plan, CSV | Done | Tables exist (`supabase/migrations/20261211043515_catalog_and_prices.sql`). Not blocking. |
| SCRUM-15 F-03 Price source (D18) | Jira "is blocked by", plan, CSV | Done | Decision made: TCGdex for the catalog. Not blocking. |
| TCGdex API (no key) | D18 | Reachable in the spike (2026-12-11) | Needed at run time only. |
| Local Supabase (Docker) | `CLAUDE.md` | Unknown on this machine | Needed to run the script against a real database; unit tests do not need it. |
| Hosted database and service role key | `.env.example` | Owner only | Needed only to load the hosted catalog; a manual step. |
| This ticket blocks | Jira | C-02 SCRUM-22, C-03 SCRUM-23, C-04 SCRUM-24, P-01 SCRUM-25 (all Backlog) | Everything in the catalog epic waits for the data. |

## 5. Conflicts between Jira, sprint plan and PRD

None found. Jira, plan (S1, 5 points, depends on F-02 and F-03) and CSV agree. Epic SCRUM-7 matches EP2. One gap, not a conflict: the PRD data model lists sealed products as `type = sealed`; D18 says sealed products come from TCGCSV, so C-01 imports cards only.

## 6. Technical approach and subtasks

All of this is a proposal within the stack in `CLAUDE.md`.

1. **Source client** (`TCGdex` set list, set detail, card detail), server-side only, polite request pacing, custom User-Agent. Test with recorded fixtures.
2. **Mapping** from a TCGdex card to `product` and variants: number, rarity, image URL (placeholder when missing), finishes from `variants_detailed`, TCGplayer product ID from both locations. Unit tests including a card with no image, no rarity, no product ID, and several finishes.
3. **Writer**: idempotent upserts by the existing unique keys, using the service role. Tests for the second run and for a new set.
4. **CLI entry** (for example `npm run import:catalog`, optional set filter, summary and exit code), with variable names added to `apps/web/.env.example` if any are new.
5. **Tests against the database** (pgTAP or a script run on local Supabase) if Docker is available; otherwise the `database` CI job.
6. **Docs**: how to run it, in `apps/web/CLAUDE.md`.

Size: 5 points (about 15 hours) looks right: client, mapping and idempotent writer with tests. Loading the full catalog into the hosted database is a manual step outside the estimate.

## 7. Risks and open questions

1. **Images:** store URLs only, or download files? Proposal: URLs only (D18 did not check image rights; free storage is limited).
2. **Full catalog size and run time:** TCGdex needs one request per card. Proposal: pace requests, make the run resumable by being idempotent.
3. **Pocket (digital) sets:** include or skip? Proposal: skip, since the app tracks physical cards.
4. **Languages:** English only? Proposal: yes (the PRD says UI is English only).
5. `card_set.tcgplayer_group_id` is not available from TCGdex; leave null here, P-01 fills it.
6. TCGdex has no published rate limit and no uptime promise (D18).
7. Weak sets (`dpp`, `bwp`, `xyp`, `ex5.5`, `ex15`, `xya`, `sma`) have poor ID coverage; that is a data limit, not a defect of the import.

## 8. Verdict

**Ready to start.** Both blockers are Done, the schema it writes to exists, and the source is chosen. The open points are scope choices with a clear default and do not change what gets built in a way that cannot be settled during the work.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-12
- **Round:** 1

### Defects
None. All eight headings are present, the verdict and section 8 agree, and every criterion is marked. Jira (status Backlog, 5 points, S1, no comments), the blockers SCRUM-14 and SCRUM-15 (both Done), the downstream links, the plan, the CSV and the schema keys (`unique (game_id, code)`, `unique (set_id, key)`, variant unique on product, finish, language and grade, `image_url`, `tcgdex_card_id`, `tcgplayer_product_id`) all match the report.

### Needs owner
None.

### Auto-accepted
- Images: download the files or store URLs? → Store TCGdex image URLs in `product.image_url`; do not download files (collects and stores less).
- Card with no image → use a placeholder; the import must not fail.
- Card with no rarity or no TCGplayer product ID → import it with null rarity or a null ID.
- Failure behaviour → print a summary of counts, exit non-zero on failure, and write no half-written card (one card is written whole or not at all).
- Pocket (digital) sets → skip them; the app tracks physical cards.
- Languages → English only (`en`, the schema default).
- `card_set.tcgplayer_group_id` → leave null; P-01 fills it.
- Cards only, no sealed products (D18 takes sealed from TCGCSV).
- Loading the hosted database → a manual owner step after the work, not part of the ticket's completion.

### Notes
- The "Local Supabase (Docker)" status is unknown; if there is no Docker, the `database` CI job covers the database tests.
- Weak sets (`dpp`, `bwp`, `xyp`, `ex5.5`, `ex15`, `xya`, `sma`) have poor ID coverage; this is a data limit.

### Owner answers
(Left for the owner. Keep whatever is written here.)
