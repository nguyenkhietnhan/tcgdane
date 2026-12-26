# SCRUM-149: [Images] Decide whether we may store and show card images and set logos before launch

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-149
- **Story ID:** No matching story (task found in SCRUM-130)
- **Analyzed:** 2026-12-26
- **Verdict:** Decided by the owner on 2026-12-26 (see section 9)

## 1. What the ticket asks for

Settle before launch whether TCG Dane may copy card images and set logos into its own storage and show them. The owner reads the image source's terms and records the decision; if the answer is no, a ticket says what pages show instead.

## 2. User story analysis

A decision task with no user-facing outcome of its own, so no story format or INVEST check. Main step: the owner reads, decides and records. Edge cases: the terms do not answer the question; the answer differs between card images and set logos.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | The owner has read the terms of the image source and recorded the decision in the PRD or `planning/decisions/` | Clear | Owner's action |
| 2 | If the answer is no, a ticket says what pages show instead | Clear | Depends on 1 |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| The owner's reading and decision | Ticket | Not done | Blocks the whole ticket |

## 5. Conflicts between Jira, sprint plan and PRD

None found. `CLAUDE.md` and the code (`apps/web/src/lib/storage/keys.ts`, source host `assets.tcgdex.net`) already copy images into our storage.

## 6. Technical approach and subtasks

No code. What a web search on 2026-12-26 found, as reading material, not as legal advice and not checked against the pages themselves:

- [TCGdex Terms and Conditions](https://ko.tcgdex.net/terms-and-conditions) (mirror, effective 2024-07-15) is reported to say card information and images belong to / are licensed from The Pokémon Company; no reuse right for the images was found.
- [tcgdex/cards-database](https://www.github.com/tcgdex/cards-database) is MIT licensed; that covers the database and code, not the card artwork.
- No Pokémon Company US terms or fan-site policy text was retrieved.

To read next: TCGdex's terms on tcgdex.net (or ask terms@tcgdex.net) and The Pokémon Company's terms of use for your market.

After the decision, record it as `planning/decisions/D20-card-images.md`.

## 7. Risks and open questions

1. May we copy and show card images? Owner.
2. The same for set logos? Owner.
3. Until decided, a public launch shows images with no recorded right to do so.

## 8. Verdict

Not ready. The smallest step: the owner reads the terms and states the decision; recording it then takes a few minutes. The automatic gate was not run, since the ticket's own definition of done can only be met by the owner.

## 9. Owner decision (2026-12-26)

The owner read the terms (the page itself, not a mirror) and decided: copy and show **both card images and set logos** from our own storage. Recorded in `planning/decisions/D20-card-images.md`. Criterion 2 does not apply, since the answer is yes.

- TCGdex's terms say the images are "licensed by The Pokémon Company" and give no reuse right; the decision is an accepted risk.
- Set logos are the sets' own, trademarked logos, so their risk is higher than the card images'.
- No code change. Open safeguards: a footer non-affiliation line crediting TCGdex, fast removal on request, and a written answer from terms@tcgdex.net.
