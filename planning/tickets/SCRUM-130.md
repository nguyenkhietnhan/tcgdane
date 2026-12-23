# SCRUM-130: J-03 Storage adapter and local images

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-130
- **Story ID:** J-03 (local-first plan, phase 4; listed there as "J-02 Storage adapter and local images")
- **Analyzed:** 2026-12-23
- **Verdict:** Ready to start

## 1. What the ticket asks for

Images are copied once into our own storage (a local folder now, Cloudflare R2 at deploy) and pages load them from there, never from outside hosts.

## 2. User story analysis

Follows "As a ..., I want ..., so that ...". Independent (SCRUM-128 Done), valuable, small (3 points), testable.

- Main flow: run the copy command → card images and set logos are downloaded from TCGdex once and stored → pages show our copy.
- Edge cases: a card with no image at the source; a failed download; a source address that changed; a rerun; a source address on an unexpected host.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | One storage put/url adapter with a local-folder backend served by the app | Clear | |
| 2 | An R2 backend written but switched on only at deploy | Clear | Cannot be tried against R2 now (M1: nothing before deploy needs R2). Proposal: `STORAGE_MODE=r2`, request shape covered by unit tests. |
| 3 | Card and set images are copied once | Clear | "Set images" = TCGdex set logos. No page shows set logos yet; showing them is SCRUM-139 (UI-06). |
| 4 | A placeholder shows when an image is missing | Clear | Card grid, card page and search already have one. |
| 5 | Pages never call outside hosts (story) | Clear | Pages must use only our copy, never the source address. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-128 J-01 | Jira link | Done | None |
| SCRUM-139 UI-06 logos on set pages | CSV | Backlog | Uses the stored logos later |

## 5. Conflicts between Jira, sprint plan and PRD

None that change the work. The local-first plan numbers this J-02; the v4 CSV and Jira call it J-03.

## 6. Technical approach and subtasks

1. Migration in `db/`: `product.image_key` and `card_set.logo_key` (the copy's key; the source address stays for the importer); the card listing and search functions return the key.
2. `src/lib/storage/`: adapter with local and R2 backends; keys and public addresses (`STORAGE_URL`, `/media` by default).
3. `/media/[...key]` route for the local folder.
4. `npm run copy:images`: copies what is missing, records the key.
5. Vitest and pgTAP tests; run the copy once locally.

## 7. Risks and open questions

1. Rights to show TCGdex card images were never checked (D18 "Not checked"); copying them to our storage keeps that risk. The plan and the ticket ask for the copy.

## 8. Verdict

**Ready to start.**

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-23
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- How is the R2 backend switched on and checked before deploy? → `STORAGE_MODE` selects `local` (default) or `r2`; `STORAGE_URL` is the public base of image addresses (`/media` by default). R2 request shape is covered by unit tests only; nothing is created at or sent to Cloudflare (M1). New setting names go in `apps/web/.env.example`, without values.
- What are "set images"? → TCGdex set logos, copied and recorded by this ticket. Showing them on pages is SCRUM-139.
- Where does a set logo's source address come from? (`card_set` has none today and the TCGdex adapter does not read it) → the copy command or the catalog import reads it from the TCGdex set data; the plan picks which.
- What happens on a rerun, a failed download or a changed source address? → The command copies only images that are missing or whose source address changed; a failed one is listed, left uncopied (placeholder shown) and retried on the next run.
- Which sources may the copy download from? → Only TCGdex's asset host over https, paced, with the project's User-Agent.
- What do pages show before an image is copied? → The placeholder, never the source address (constitution IV).
- Where does the local folder live? → Outside version control (gitignored).

### Notes
- Rights to show card images were never checked (D18). The constitution already requires the copy and requires source terms to be checked before launch, so that check is still open for launch and does not block this local copy.
- The local database had a background data job using it at review time: apply the new migration with `db:migrate` (never `db:reset`) and run the full copy only when that will not disturb the job.
- The local-first plan calls this story J-02; Jira and the v4 backlog call it J-03.

### Owner answers
(Left for the owner. Keep whatever is written here.)
