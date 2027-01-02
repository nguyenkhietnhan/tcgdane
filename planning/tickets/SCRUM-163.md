# SCRUM-163: [Images] Remove a card image or set logo quickly on a takedown request

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-163
- **Story ID:** No matching story (follow-up of SCRUM-154, D20 safeguard)
- **Analyzed:** 2026-12-30
- **Verdict:** Ready to start

## 1. What the ticket asks for

`/takedown` promises that one card image or set logo can be removed quickly. Today nothing does it: clearing `product.image_key` or `card_set.logo_key` by hand is undone by the next `npm run copy:images`, and the stored file stays reachable.

## 2. User story analysis

A technical task with no screen of its own, so the user story format and INVEST are skipped.

- Main flow: the owner gets a request with a page address, runs one command for that card or set, purges the file's address at Cloudflare when R2 is used, and answers the requester.
- Edge cases: two cards sharing one source picture (same stored file); a card with no copy yet; a second run after a failed file delete; a catalog import that changes the source address; an unknown card or set; the command pointed at the host database while storage is still the local folder; putting a picture back when a request is not upheld (`/takedown` says "while we look at your request").

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | One card image or set logo can be removed; pages show the placeholder or text label | Clear | Pages already do this when the key is null |
| 2 | A later image copy or catalog import does not bring it back | Clear | Needs a lasting mark in the database |
| 3 | The stored file is no longer served | Clear | Delete from storage. With R2 the Cloudflare cache must also be purged; browsers that already hold the file cannot be reached |
| 4 | The steps are written down | Clear | `planning/takedown-steps.md` (proposal) |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| R2 storage (SCRUM-147) | Ticket | Open; R2 is in use on the host | Cover R2 as well as the local folder; blocks nothing |

## 5. Conflicts between Jira, sprint plan and PRD

None found.

## 6. Technical approach and subtasks

Proposal:

1. Migration: a "removed" time and the removed storage key on `product` and `card_set`. No new table.
2. `copy:images` skips removed rows, and any row whose source would give a removed key.
3. Storage adapter gets `delete` (local folder and R2).
4. A command, for example `npm run image:takedown -- --card <id>` or `-- --set <code>`, with `--restore` to undo. It runs as `service_role` through `JOB_DATABASE_URL`, like the other jobs.
5. `planning/takedown-steps.md`: the command, the host connection, the Cloudflare purge and the check.
6. Vitest for the command and the copy skip; a pgTAP test for the columns.

No page changes.

## 7. Risks and open questions

1. None that changes what gets built.
2. Risk: the old Vercel app on `main` shows images straight from TCGdex, so this command does not remove them there. Out of scope (`supabase/` and `main` are frozen); state it in the steps and report it as an open item.
3. Manual step after the merge: apply the migration to the host database before the command is used there. The website itself does not need it.

## 8. Verdict

Ready to start. Scope and definition of done are clear, and no dependency is open.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-30
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- Where is the lasting mark kept? → A "removed at" time and the removed storage key on `product` and `card_set`, in a new migration. No new table. `copy:images` writes no key for a marked row, or for any row whose source would give a removed key.
- Two cards or sets share one stored file: what does removing one do? → Every row that holds the same key is marked and cleared, the file is deleted, and the command lists all affected cards and sets.
- Command and options? → `npm run image:takedown -- --card <product id>` or `-- --set-logo <set code>` (Pokémon), exactly one per run, run as `service_role` through `JOB_DATABASE_URL`. `--set-logo` removes only the logo, not the set's card images. An unknown card or set, or one with no copy and no earlier removal, ends with a message and changes nothing.
- A file delete fails, or the command is run twice? → The database is marked first; a failed delete ends with a non-zero exit, and running the same command again deletes by the recorded removed key. A file that is already gone counts as deleted.
- The command points at the host database while storage is the local folder? → Before acting it prints the database host (no password) and the storage mode, and it refuses a database that is not local while `STORAGE_MODE` is local.
- How is a picture put back when a request is not upheld? → `--restore` with the same option clears the mark for every row with that removed key; the next `npm run copy:images` downloads it again.
- What does the command say about caches? → With R2 it prints the public address to purge in Cloudflare; the steps say the purge is required, and that browsers which already hold the file cannot be reached.
- Where are the steps written? → `planning/takedown-steps.md`.
- How is it tested? → Vitest for the command, the copy skip and `delete` in both storage backends; pgTAP for the new columns. No page changes.

### Notes
- After the merge the owner applies the migration to the host database. Until then, neither the command nor a `copy:images` run from the new code works against it. The website does not need it.
- The command does not affect the old Vercel app on `main`, which shows images straight from TCGdex; say so in the steps and report it as an open item. `app.tcgdane.com` has not been switched yet (`planning/vibehost-switch-steps.md`, step 5).
- SCRUM-147 is "In Testing" in Jira (section 4 says "Open"); it blocks nothing here.

### Owner answers
(Left for the owner. Keep whatever is written here.)
