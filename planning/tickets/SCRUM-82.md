# SCRUM-82: [Catalog import] Re-import can clear a correct product ID when pricing data is missing

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-82
- **Story ID:** No matching story (bug found in SCRUM-26; the code is from SCRUM-80)
- **Analyzed:** 2026-12-18
- **Verdict:** Ready to start

## 1. What the ticket asks for

A variant's TCGplayer product ID that came from TCGdex's price keys (`pricing.tcgplayer`) must survive a later import in which TCGdex returns no price for that finish, even when only stamped or shadowless detail entries also name the ID. Today that import treats the ID as another printing's, clears it, and the variant stops getting prices.

## 2. User story analysis

A bug, not a user story, so the story format and INVEST check are skipped. It protects the collector from losing a price.

- **Main flow:** import stores an ID from the price keys; a later import without that price keeps it.
- **Edge cases:**
  - TCGdex returns no `pricing.tcgplayer` at all.
  - It returns prices for other finishes but not for this one.
  - A wrong stamped ID stored by the old code must still be cleared (SCRUM-80, `ex1-5`, `ex1-13`, `ex1-93`, `ex1-94`).
  - Prices later name a different ID: the new one replaces the old.
  - Rows stored before this change have no known origin.

Checked on live TCGdex data (2026-12-18): `ex1-5`, `ex1-13`, `ex1-93` and `ex1-94` each return `pricing.tcgplayer` with keys for other finishes and none for the finish that had the wrong ID. So "this run has no price for the finish" looks the same for a wrong ID that must be cleared and for a good ID that must be kept.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | An ID that came from the price keys is kept when a later run finds no price for the finish | Clear | Ticket "Expected result"; SCRUM-80 spec FR-006 |
| 2 | Missing: SCRUM-80's clearing of wrong IDs still works | Missing | SCRUM-80 spec US2 and FR-006. Proposal: an ID with no recorded price origin is cleared as today |
| 3 | Missing: rows stored before the change | Missing | Proposal: origin unknown, treated as today until an import sees the ID in the price keys |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-80 plain-printing rule | implied | Done, in `dev` | none |
| SCRUM-26 | Jira link (Relates) | Done | none |
| New migration on the hosted database | implied | not applied | Manual owner step before `dev` goes to `main`; without it the behaviour stays as today and nothing breaks |

SCRUM-83 (saved prices of a cleared ID) is related but separate.

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Planned work | Bug in sprint S2, no points | Not in plan or CSV | n/a | Leave; bugs are not planned stories |

## 6. Technical approach and subtasks

The ticket suggests two fixes. "Do not reject an ID when the run has no pricing data for the finish" would stop clearing the four known wrong IDs (section 2), so take the other one: **record that the ID came from the price keys**.

1. `apps/web/src/lib/catalog/map.ts`: mark a variant row whose ID came from the price keys. `writer.ts`: send the mark. Vitest tests.
2. New migration: a column on `variant` that records the mark (default: not from prices); replace `import_catalog_card` so it sets the mark and never clears a marked ID through the rejected list. pgTAP tests.
3. Update the catalog import note in `apps/web/CLAUDE.md`.
4. Manual (owner): apply the migration to the hosted database, then import the loaded sets again so existing price-key IDs get marked.

Size: under 1 point.

## 7. Risks and open questions

1. Until the migration is applied and a set is imported again, its stored IDs are unmarked and can still be cleared as today. The first import with prices marks them.
2. A wrong ID that TCGdex itself once published under the price keys is kept when the key disappears. This is what the ticket asks for; a corrected price key still replaces it.

No open question changes what gets built.

## 8. Verdict

**Ready to start.** The defect follows from the code, the ticket names the expected result and nothing blocks the work.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-18
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- Which of the ticket's two fixes? → Record on the variant that its stored TCGplayer product ID came from the price keys (`pricing.tcgplayer`). Do not stop rejecting IDs merely because a run has no price for the finish.
- When is a stored ID kept? → When a run finds no ID for the finish, a marked ID is kept even if it is in the rejected list. An unmarked ID in the rejected list is cleared as today, and any other stored ID is kept as today.
- How does the mark follow the ID? → When a run takes the ID from the price keys, the variant is marked, even if the ID itself is unchanged. When a different ID from the detailed entries replaces it, the mark is removed. A run that finds no ID, or the same ID from the detailed entries, leaves the mark as it is.
- Rows stored before this change → Unmarked, and treated as today until an import sees their ID in the price keys. No backfill in the migration.
- The mark's storage and access → A new column on `variant`, not null, default false, readable like the rest of `variant`. A new migration replaces `import_catalog_card` (service role only, as now), and it treats a missing mark in the input as "not from the price keys". Applied migrations are not edited.
- How is it tested? → Vitest for the mark in `map.ts` and `writer.ts`; pgTAP for keep, clear, replace and import-twice-changes-nothing.
- Hosted database → Merge into `dev` without waiting. The pull request lists the owner's steps before `dev` is merged into `main`: apply the new migration to the hosted database, then import every loaded set again. The ticket can be built and tested without these steps.

### Notes
- Checked on live TCGdex data (2026-12-18): `ex1-5` and `ex1-13` have no `normal` price key, and `ex1-93` and `ex1-94` have no `holofoil` price key, while the wrong IDs sit only on stamped entries. The report's reason for rejecting the first fix holds.
- SCRUM-80 and SCRUM-26 are Done in Jira. SCRUM-80's migration is also in `origin/main`. SCRUM-83 is in Backlog and is not part of this ticket. SCRUM-82 has no comments.
- Without the new migration, the new code still works with the old database function, which ignores the extra input field.

### Owner answers
(Left for the owner. Keep whatever is written here.)
