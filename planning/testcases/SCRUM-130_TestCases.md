# SCRUM-130: Local image storage - Test Cases

- **Source:** specs/SCRUM-130-local-images/spec.md
- **Generated:** 2026-12-23
- **Total:** 5 test cases (P1: 3, P2: 0, P3: 2)
- **Labels:** automation: 0, regression: 0

No case is labelled: each needs the copy command run on real catalog data.

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Images are copied and served by us | P1 | AC-1, FR-003, FR-005 | none |
| TC-002 | Placeholder when not copied | P1 | AC-2 | none |
| TC-003 | Second run downloads nothing | P1 | AC-3, SC-002 | none |
| TC-004 | Failed download is listed and retried | P3 | Edge case | none |
| TC-005 | Other hosts are not downloaded | P3 | Edge case, FR-004 | none |

## Test cases

| ID | Preconditions | Steps | Expected result |
|---|---|---|---|
| TC-001 | Catalog imported, app running | Run `npm run copy:images`, open a set page and a card | Images load from `/media/...`; no request leaves the app |
| TC-002 | A card with no copy | Open it | A placeholder |
| TC-003 | A finished copy | Run again | 0 copied |
| TC-004 | A source image that answers an error | Run | It is listed; the others are copied; the next run tries it again |
| TC-005 | A card with an image address elsewhere | Run | It is listed and not downloaded |

---

## Not covered or unclear

- R2 against Cloudflare: only at deploy.
