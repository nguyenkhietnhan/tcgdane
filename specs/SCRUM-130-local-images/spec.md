# Feature Specification: Local image storage (SCRUM-130)

**Feature Branch**: `tickets/SCRUM-130` · **Created**: 2026-12-23

**Input**: SCRUM-130 (J-03). Agreed decisions: `planning/tickets/SCRUM-130.md` section 9.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Images from our own storage (Priority: P1)

The owner runs one command that copies card images and set logos; collectors see them served by us.

**Acceptance Scenarios**:

1. **Given** a catalog with source image addresses, **When** the copy runs, **Then** each image is downloaded once and pages load it from our storage.
2. **Given** a card whose image is not copied or does not exist, **When** it is shown, **Then** a placeholder appears, never the source address.
3. **Given** a finished copy, **When** it runs again, **Then** nothing is downloaded unless an image is missing or its source address changed.

### Edge Cases

- A download fails or is not an image: listed, left uncopied, retried next run.
- A source address on another host: not downloaded.

## Requirements *(mandatory)*

- **FR-001**: One storage interface (store a file, say whether it is held, give its public address) MUST have a local-folder backend and an R2 backend.
- **FR-002**: `STORAGE_MODE` (`local` default, `r2`) selects the backend; `STORAGE_URL` is the public base of image addresses (`/media` by default).
- **FR-003**: The app MUST serve the local folder at `/media/`, and nothing outside it.
- **FR-004**: `npm run copy:images` MUST copy card images and set logos, only from TCGdex's asset host over https, paced, with a `tcgdane` User-Agent.
- **FR-005**: Card pages, set pages and search MUST use only our copy's address.
- **FR-006**: The source addresses MUST stay as they are, so the catalog import is unaffected.

## Success Criteria *(mandatory)*

- **SC-001**: After a copy, no card page, set page or search result requests an outside host.
- **SC-002**: A second run downloads nothing.

## Assumptions

- R2 is not tried against Cloudflare until deploy. Set logos are shown by SCRUM-139. The local folder is git-ignored.
