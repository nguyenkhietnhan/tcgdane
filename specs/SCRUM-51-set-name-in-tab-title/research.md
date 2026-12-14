# Research: SCRUM-51

## Decision 1: Use `generateMetadata` with the same shape as the card page
- **Decision**: `export async function generateMetadata({ params }: Props)` awaits `params`, calls `getSet(code).catch(() => null)`, returns `{ title }`.
- **Rationale**: `apps/web/src/app/cards/[id]/page.tsx` already does this under `cacheComponents` and the build passes, so the open question in the ticket (does reading `params` work) is answered by precedent. The build in the task list confirms it for this page.
- **Alternatives**: a static `title.template` (cannot know the set name); fetching in a layout (more code, no gain).

## Decision 2: Failing lookup gives the plain title
- **Decision**: any error from `getSet` in metadata gives "Set | TCG Dane"; the page body still throws to the error boundary.
- **Rationale**: a title must never be the reason a page breaks; matches the card page. Auto-accepted in the analysis (section 9).

## Decision 3: No `React.cache` for the repeated `getSet`
- **Decision**: leave the second read as is.
- **Rationale**: small query, out of scope; simpler.

## Decision 4: Title uses `SITE_TITLE`
- **Decision**: build the string with `SITE_TITLE` so the site name stays in one place.
