# SCRUM-80: [Catalog import] A finish can take the product ID of a shadowless or stamped printing

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-80
- **Story ID:** No matching story (bug found in SCRUM-25, story P-01; the code is from C-01, SCRUM-21)
- **Analyzed:** 2026-12-17
- **Verdict:** Ready to start

## 1. What the ticket asks for

The catalog import stores one TCGplayer product ID per finish of a card. The daily price job uses that ID. When TCGdex's price data has no ID for a finish, the import takes the first detailed entry of the same type, even if that entry is a stamped or shadowless printing. A Normal or Holofoil variant must get only the unstamped, unlimited printing's ID, or none. Old sets already imported should be checked before the first real price run.

## 2. User story analysis

This is a bug, not a user story, so the story format and INVEST check are skipped. It protects the collector from seeing the price of a different printing.

- **Main flow:** import a set, choose a product ID per finish, the price job saves that product's price.
- **Edge cases:**
  - A finish whose only detailed entry is stamped (live: `ex1-5`, `ex1-13` Normal; `ex1-93`, `ex1-94` Holofoil).
  - Old sets whose TCGplayer price keys are `unlimited` and `unlimited-holofoil`, which the mapper does not read today (live: base2, base3, base5, neo1, gym1).
  - A card with only a stamped Normal entry but an `unlimited` price key with the same ID (`base2-45`): the ID is right and must be kept.
  - Two plain entries with different IDs: ambiguous, no ID.
  - A jumbo or "no-e-reader" entry is not the plain printing.
  - A wrong ID already stored: the import keeps the old ID when a run finds none (`import_catalog_card`), so a re-import does not remove it.

**Checked on live TCGdex data (2026-12-17, sets base1-5, neo1, gym1, ex1):** the bug does happen. Four ex1 finishes get a stamped printing's ID (`ex1-5` Normal 477377, `ex1-13` Normal 477438, `ex1-93` Holofoil 224355, `ex1-94` Holofoil 236463). No Base Set card is affected. This settles the ticket's "Not confirmed".

## 3. Acceptance criteria

The ticket has no criteria list; these come from "Expected result" and "Suggested fix".

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | A Normal or Holofoil variant gets only the unstamped, unlimited printing's product ID | Clear | Proposal: plain = no stamp, subtype empty or `unlimited`, size empty or `standard` |
| 2 | It gets none when that is ambiguous | Clear | Proposal: ambiguous = no plain entry for a finish that has entries, or plain entries with different IDs |
| 3 | Imported old-set product IDs are checked before the first real price run | Ambiguous | Hosted database is owner only. Proposal: a re-import removes a stored ID that belongs only to a non-plain printing, so the check is "re-import the old sets" |
| 4 | Missing: price keys `unlimited` / `unlimited-holofoil` | Missing | Proposal: read them for Normal / Holofoil; they are the unlimited printing's own ID |
| 5 | Missing: Reverse Holofoil, 1st Edition, W Promo | Missing | Proposal: Reverse follows the same rule; 1st Edition and W Promo are unchanged |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-25 price job | Jira link (Relates) | In Testing, PR 63 merged into `dev` | none |
| SCRUM-21 catalog import | implied | code in `dev` | none |
| Hosted catalog loaded | implied | Unknown; owner can count `variant` rows | does not block; decides whether stored IDs need cleaning |
| Migration applied to the hosted database | implied | not applied (new) | manual owner step; the script works without it, stored wrong IDs then stay |

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Planned work | Bug in sprint S2, no points | Not in plan or CSV | n/a | Leave; bugs are not planned stories |

`specs/SCRUM-21-pokemon-catalog-import/research.md` decision 3 says "the first `thirdParty.tcgplayer`". This ticket replaces that rule.

## 6. Technical approach and subtasks

1. `apps/web/src/lib/catalog/tcgdex.ts`: add `subtype` and `size` to `VariantDetail`.
2. `apps/web/src/lib/catalog/map.ts`: add the `unlimited` keys; choose detail IDs only from plain entries (not for 1st Edition and W Promo); report the IDs rejected as another printing's.
3. New migration: `import_catalog_card` clears a stored ID that is in the rejected list and otherwise keeps it as today. pgTAP test.
4. `writer.ts`: send the rejected IDs. Unit tests with fixtures for the live cases.
5. Manual (owner): apply the migration to the hosted database and re-import the old sets before the first price run.

Size: about 1 point.

## 7. Risks and open questions

1. Other sets may have printing markers not seen in the probed sets. The rule fails safe (no ID, so no price).
2. A card with only a stamped entry and no price key loses its ID even if that ID were right. This is the ticket's "none when ambiguous".
3. Prices already saved under a wrong ID (only if the job has run on real data) are not removed. The job runs from `main`, which does not have it yet.

No open question changes what gets built.

## 8. Verdict

**Ready to start.** The rule is defined by the ticket, the bug is reproduced on live data and nothing blocks the work.

## 9. Auto review

- **Gate:** ASK
- **Reviewed:** 2026-12-17
- **Round:** 1

### Defects
- None

### Needs owner
1. The fix can be built and tested without you, but cleaning the hosted database cannot. After the fix is merged into `dev`, and before `dev` is merged into `main` (so before the first real price run), will you apply the new migration to the hosted database and re-import every set already loaded there (ex1 included), and may the code be merged into `dev` before that? Proposal: yes. Merge first, list the two steps in the pull request, and keep SCRUM-80 in In Testing until the re-import has run. If the hosted database holds no catalog yet, apply the migration, import with the fixed code, and there is nothing to clean. Why you: needs the owner to act outside the repository, and the check of imported product IDs cannot be finished without it.

### Auto-accepted
- What is a plain printing? → A `variants_detailed` entry with no `stamp`, `subtype` empty or `unlimited`, and `size` empty or `standard`. `foil` does not disqualify an entry (on ex1 `cosmos` is the ordinary holo), except `pokeball` and `masterball`, which are other printings and are not plain.
- When is there no ID from the details? → When the finish has entries but none is plain, or its plain entries have different IDs. A finish with no entry of its type keeps today's rule (use the ID only when the entries agree on one), counting plain entries only.
- Old-set price keys → Read `normal` then `unlimited` for Normal, and `holofoil` then `unlimited-holofoil` for Holofoil. An ID from these keys wins over the details, even if a stamped entry carries the same ID (`base2-45`).
- Other finishes → Reverse Holofoil follows the same plain-printing rule. 1st Edition and W Promo are unchanged and reject no ID.
- Stored wrong IDs → A new migration makes `import_catalog_card` clear a stored ID only when it is in that variant's rejected list (IDs of non-plain entries, never the ID chosen for the variant). Otherwise the stored ID is kept as today. Covered by a pgTAP test.

### Notes
- Checked on live TCGdex data (2026-12-17) with the current `map.ts`: the four ex1 finishes and the `base2-45` case are as the report says. No current ID belonging only to another printing was found in base1-5, neo1, gym1, sv08.5, sv03.5, swsh1, sm1 or xy1. Other sets were not checked.
- Section 6 step 5 says "re-import the old sets", but the wrong IDs found are in ex1, so the re-import should cover every loaded set.
- The report does not mention the `foil` field. In sv08.5, 100 Reverse Holofoil variants have three unstamped entries with different IDs (none, `pokeball`, `masterball`). All have a price key today, so the stored ID is not affected.
- `origin/main` has no `.github/workflows/prices.yml`, so the scheduled price job has not started.
- SCRUM-21 is Done and SCRUM-25 is In Testing in Jira. SCRUM-80 has no comments.

### Owner answers
(Left for the owner. Keep whatever is written here.)

- 2026-12-17, question 1: **yes.** Merge the fix into `dev` first. The owner then applies the new migration to the hosted database and re-imports every loaded set before `dev` is merged into `main`. SCRUM-80 stays in In Testing until the re-import has run. With this answer the gate is treated as PASS (no defects were found).
