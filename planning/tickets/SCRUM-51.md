# SCRUM-51: [Set page] Show the set name in the browser tab title

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-51
- **Story ID:** No matching story (follow-up found in the SCRUM-23 code review, PR #36; not in the plan or CSV)
- **Analyzed:** 2026-12-14
- **Verdict:** Ready to start

## 1. What the ticket asks for

Every set page (`/sets/[code]`) has the static tab title "Set | TCG Dane" (`export const metadata` in `apps/web/src/app/sets/[code]/page.tsx`). The ticket asks for the title "<Set name> | TCG Dane" for an existing set, with the old title as a fallback for an unknown code, plus a test. The not-found page must keep working.

## 2. User story analysis

This is a small cosmetic improvement, not a user story. Type: Improvement (priority Low). The INVEST check does not apply. The value is that tabs, history and bookmarks can tell sets apart.

- Main flow: open `/sets/<code>` for a known set; the tab reads "<Set name> | TCG Dane".
- Edge cases:
  - unknown code: the page still calls `notFound()`; the title falls back to "Set | TCG Dane";
  - `getSet` throws (database unreachable): metadata must not break the page; fall back to the plain title, and let the page body keep its own error handling (proposal, same as the card page's `.catch(() => null)`);
  - set name with special characters: React escapes it, no work needed;
  - `?page=` values do not change the title (proposal).

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|-----------|------|------|
| 1 | Title of `/sets/<code>` for an existing set is "<Set name> \| TCG Dane" | Clear | Use `SITE_TITLE`. |
| 2 | An unknown code still shows the not-found page and does not break the page | Clear | The fallback title for it is "Set \| TCG Dane" (from the description). |
| 3 | A test exists | Clear | Description asks for it; a Vitest test of `generateMetadata` with `getSet` mocked (found, unknown, throws). |

Missing: none that would change what gets built. A failing `getSet` in `generateMetadata` is a proposal, listed in section 7.

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|------|--------|----------------|--------|
| SCRUM-23 (C-03 Sets browsing) | Jira link "relates to" | Done | None. `getSet` and the page exist. |

This ticket blocks nothing.

## 5. Conflicts between Jira, sprint plan and PRD

None found. The ticket is unplanned follow-up work, so it has no row in the plan or CSV (like SCRUM-50). The PRD has no rule on page titles.

## 6. Technical approach and subtasks

The card page already has the pattern (`apps/web/src/app/cards/[id]/page.tsx`): `generateMetadata({ params })` awaits `params`, reads the card with `.catch(() => null)`, and returns `{ title }`. The set page has `params` as a Promise in `Props`, and `next.config.ts` has `cacheComponents: true`, which the card page already works with.

1. Replace `export const metadata` in `sets/[code]/page.tsx` with `generateMetadata({ params })` that awaits `params`, calls `getSet(code).catch(() => null)`, and returns `${set.name} | ${SITE_TITLE}` or `Set | ${SITE_TITLE}`.
2. Add a Vitest test (for example `apps/web/tests/browse/set-metadata.test.ts`) that mocks `@/lib/browse/queries` and checks the three cases.
3. Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` to check `cacheComponents` accepts it (the build is not in CI).

Size: about 1 point (under 3 hours). No estimate in Jira; none needed.

## 7. Risks and open questions

1. When `getSet` throws, should the title fall back silently? Proposal: yes (same as the card page), and the page body still reports the error through the error boundary.
2. Does `generateMetadata` reading `params` work under `cacheComponents`? The card page does the same, so low risk; the build in subtask 3 confirms.
3. `getSet` runs twice per request (metadata and content). Cost is small; sharing the result with `React.cache` is optional and out of scope.

## 8. Verdict

Ready to start. The only dependency (SCRUM-23) is Done, the code pattern exists on the card page, and the open questions have safe defaults.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-14
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- When `getSet` throws inside `generateMetadata`, what is the title? → Fall back silently to "Set | TCG Dane" using `getSet(code).catch(() => null)`, as the card page does; the page body keeps its own error handling (error boundary).
- Does `?page=` change the title? → No; the title depends only on the set code.
- Does the title need `React.cache` to avoid a second `getSet` call? → No, out of scope; the cost is small.
- Test location and shape → a Vitest test in `apps/web/tests/browse/` that mocks `@/lib/browse/queries` and checks found, unknown and throwing cases.

### Notes
- Verified: Jira ticket (status Backlog, no comments, relates to SCRUM-23 which is Done), the set page still has the static `metadata`, and the card page has the `generateMetadata` pattern the report cites.
- The third criterion (a test) comes from the ticket description, not its acceptance criteria list; this is fine.
- The ticket is unplanned follow-up work, so it has no plan or CSV row.

### Owner answers
(Left for the owner. Keep whatever is written here.)
