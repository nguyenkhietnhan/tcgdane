# Feature Specification: Remove a card image or set logo on a takedown request

**Feature Branch**: `tickets/SCRUM-163`

**Created**: 2026-12-30

**Status**: Draft

**Input**: SCRUM-163; agreed requirements in `planning/tickets/SCRUM-163.md` section 9.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Remove one picture for good (Priority: P1)

The owner gets a takedown request for one card image or one set logo and removes it with one command. Pages show the placeholder or the text label, the stored file is gone, and nothing brings it back.

**Why this priority**: `/takedown` promises it.

**Independent Test**: Remove a copied card image, run the image copy again, and check the page and the file address.

**Acceptance Scenarios**:

1. **Given** a card with a copied image, **When** the owner removes it, **Then** pages show the placeholder and the stored file no longer exists.
2. **Given** a set with a copied logo, **When** the owner removes it, **Then** pages show the set's text label and its card images stay.
3. **Given** a removed picture, **When** the image copy or a catalog import runs, **Then** the picture does not come back.
4. **Given** the images are behind the CDN, **When** the owner removes one, **Then** the command names the public address to purge.

### User Story 2 - Put a picture back (Priority: P2)

A request is not upheld, so the owner restores the picture.

**Independent Test**: Restore a removed card, run the image copy, and see the image again.

**Acceptance Scenarios**:

1. **Given** a removed picture, **When** the owner restores it and runs the image copy, **Then** pages show it again.

### Edge Cases

- Two cards or sets use the same stored file: removing one removes all of them, and the command lists them.
- A card with no copy yet but a source picture: it is marked, so it is never copied.
- The file cannot be deleted: the command fails; running it again deletes the recorded file.
- The file is already gone: that counts as deleted.
- Unknown card or set, or nothing to remove: a message, and nothing changes.
- A database and storage on different sides (remote with the local folder, or local with R2): refused.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The owner MUST be able to remove one card image (by card ID, as in the page address) or one Pokémon set logo (by set code), exactly one per run.
- **FR-002**: A removal MUST be recorded lastingly with the removed file's key; neither the image copy nor a catalog import may record that picture again, for that card or set or for any other whose source would give the same file.
- **FR-003**: Every card and set holding the same key MUST be cleared and listed.
- **FR-004**: The stored file MUST be deleted, in local storage and in R2. The database is changed first; a failed delete MUST end with a failure status, and a second run MUST delete it.
- **FR-005**: Before acting the command MUST print the database host (never a password) and the storage mode, and MUST refuse a non-local database with local storage, and a local database with R2.
- **FR-006**: With R2 the command MUST print the public address to purge.
- **FR-007**: A restore MUST clear the mark on every card and set with that removed key, so the next image copy brings the picture back.
- **FR-008**: The steps MUST be written in `planning/takedown-steps.md`, including the required CDN purge, that browsers already holding the file cannot be reached, and that the old app on `main` shows pictures from TCGdex and is not covered.
- **FR-009**: No page changes; visitors gain no new ability to change anything.

### Key Entities

- **Card** and **Set**: each gains "when its picture was removed" and "which stored file was removed".

## Success Criteria *(mandatory)*

- **SC-001**: One command removes a picture from the pages and from storage.
- **SC-002**: After any number of later copies and imports, a removed picture is still absent.
- **SC-003**: A person following the written steps needs no other source.

## Assumptions

- The command runs on the owner's computer, like the other data jobs.
- The image copy and the removal are not run at the same time.
- An older file left behind when the source changed a picture's address is out of scope.
