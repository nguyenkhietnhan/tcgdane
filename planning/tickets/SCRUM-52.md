# SCRUM-52: [Set page] Look up a set by game as well as code

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-52
- **Story ID:** No matching story (follow-up found in the SCRUM-23 code review, PR #36; not in the plan or CSV)
- **Analyzed:** 2026-12-14
- **Verdict:** Ready to start

## 1. What the ticket asks for

`card_set.code` is unique only inside one game (`unique (game_id, code)`), but the set page, `getSet`, `list_set_cards` and the set links all use the code alone. With a second game, two sets with the same code would be mixed or the wrong one would open. The ticket asks to decide how the address names the game, then filter by game in `list_set_cards`, the `list_sets` links and `getSet`, through a new migration (the applied `browse_sets` migration must not be edited).

## 2. User story analysis

This is a technical hardening Improvement (priority Low), not a user story; the INVEST check does not apply. It has no user-visible effect while only Pokémon is imported. The value is that the game-agnostic data model (game → set → product → variant, CLAUDE.md) holds for browsing.

- Main flow: a set link carries the game; opening it shows only that game's set and cards.
- Edge cases:
  - same set code in two games: each address opens its own set and cards;
  - unknown game slug or unknown code in a known game: `notFound()`;
  - old address `/sets/<code>` (bookmarks, search results, card page links, e2e specs): needs a defined outcome (open question 1);
  - game slug or code with special characters: keep `encodeURIComponent`;
  - `?page=` handling unchanged.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|-----------|------|------|
| 1 | Two sets with the same code in different games each open their own cards | Clear | Needs a pgTAP test (two games, same code) and a Playwright or Vitest check. |
| 2 | The pgTAP tests and Playwright specs for set browsing still pass | Ambiguous | If the address shape changes, the existing specs that hard-code `/sets/<code>` must change. Read as "still pass, after updating addresses; coverage not reduced". |

Missing (proposed): the address names the game (decision, not given); `list_sets` returns the game slug so links can be built; `search_cards` and the card page need the game slug for their set links (they link to `/sets/<code>`).

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|------|--------|----------------|--------|
| SCRUM-23 (C-03 Sets browsing) | Jira link "relates to" | Done | None. The code exists. |
| SCRUM-24 (C-04 card page) | Repo: `CardDetail.tsx`, `card.ts` link to `/sets/<code>` | Done | Must be updated with the address. |
| SCRUM-22 (C-02 search) | Repo: `search_cards` returns set code | Done | Check whether result rows link to sets. |

This ticket blocks nothing. A second game (not planned in the MVP) will depend on it.

## 5. Conflicts between Jira, sprint plan and PRD

None found. Unplanned follow-up work, no plan or CSV row. The PRD requires a game-agnostic schema (CLAUDE.md "Planned architecture"); this ticket is consistent with it. `game.slug` is unique, so it works as the address part.

## 6. Technical approach and subtasks

Proposal (not agreed requirement): address `/sets/[game]/[code]`, where game is `game.slug` (`pokemon`).

1. New migration (`npx supabase migration new browse_sets_by_game`): drop and recreate `list_sets` (add `game_slug` to the result) and `list_set_cards(game_slug text, set_code text, ...)` joining `game` and filtering on `g.slug`; same grants (`revoke all`, grant to `anon, authenticated, service_role`), `security invoker`, `set search_path = ''`. Drop the old signatures so no stale overload stays callable.
2. Update `queries.ts`: `listSets` returns `gameSlug`; `getSet(game, code)` filters through `game!inner(slug)`; `listSetCards(game, code, page)`.
3. Routes: move the page to `app/sets/[game]/[code]/page.tsx`; keep `/sets/[code]` as a redirect to `/sets/pokemon/<code>` or `notFound()` (open question 1). Update `generateMetadata`, `basePath`, `SetList` links, `CardDetail` set link and `card.ts` (select `card_set(code, name, game(slug))`).
4. pgTAP: extend `browse_sets.test.sql` with two games sharing a code; each returns only its own cards; unknown game returns no rows.
5. Vitest: update `set-metadata.test.ts`, `card.test.ts`; add a link-building test.
6. Playwright: update `e2e/web/pages/sets.page.ts`, `helpers/browse-seed.ts` (game slug) and the specs that hard-code `/sets/<code>`; update `apps/web/CLAUDE.md` and `e2e/web/CLAUDE.md`.
7. Run lint, typecheck, tests, and the database commands if Docker is available.

Size: about 3 points (new migration, three code paths, many test updates). No estimate in Jira.

## 7. Risks and open questions

1. What happens to the old `/sets/<code>` address? Proposal: redirect to `/sets/pokemon/<code>` (Pokémon is the only game at launch), so bookmarks keep working. Alternative: remove it.
2. Address shape: a game segment (`/sets/pokemon/sv1`) versus a globally unique code. Proposal: game segment; it matches the data model and needs no data change.
3. Changing a function's signature needs a drop in the new migration; the hosted database applies it later (manual step, not done by this run).
4. Existing e2e specs hard-code the old address; they are updated, not weakened.

## 8. Verdict

Ready to start. The only dependency (SCRUM-23) is Done, and the open questions have safe defaults.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-14
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- Address shape → use `/sets/[game]/[code]` where game is `game.slug` (`pokemon`); it matches the game-agnostic data model and needs no data change.
- Old `/sets/<code>` address → redirect to `/sets/pokemon/<code>` so bookmarks keep working (Pokémon is the only game at launch).
- Function signature change → new migration drops the old `list_sets` and `list_set_cards` signatures and recreates them with the game slug, keeping the same grants, `security invoker` and empty `search_path`. Applying it to the hosted database is a later manual step, not part of this run.
- Criterion 2 wording → read as "existing pgTAP and Playwright set-browsing tests still pass after the addresses are updated, with coverage not reduced".

### Notes
- Verified against Jira: the description and both criteria match, there are no comments, SCRUM-23 is Done, and the ticket has no estimate and is in sprint S1.
- Verified against the repo: `/sets/` links exist in `app/sets/[code]/page.tsx`, `CardDetail.tsx` and `SetList.tsx`, and `list_sets`/`list_set_cards` are used in the `browse_sets` migration, its pgTAP test and `queries.ts`.
- The search code has no `/sets/` link, so the report's claim that `search_cards` needs the game slug is probably unneeded. Check it when implementing.

### Owner answers
(Left for the owner. Keep whatever is written here.)
