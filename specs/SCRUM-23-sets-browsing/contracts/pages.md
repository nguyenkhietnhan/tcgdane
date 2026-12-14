# Contract: Pages

## GET /sets?page=N

- Public. `page` optional, default 1; must be a positive whole number.
- 200: up to 24 sets, newest release first. Each shows name, release date (if any), card count, and links to `/sets/<code>`. Page controls when more than one page.
- 404 (not-found page): `page` invalid or past the last page (with at least one set).
- Empty catalog: 200 with the empty state.
- Read failure: error page with retry.

## GET /sets/<code>?page=N

- Public. Same `page` rule.
- 200: set name and release date; up to 24 cards in natural number order, each with image (or placeholder), name, number, rarity, linking to `/cards/<id>`. Page controls when more than one page. A set with no cards shows the empty state.
- 404: unknown `code`, or invalid or out-of-range `page`.
- Read failure: error page with retry.

## Page controls

Links to `?page=N±1` (page 1 has no parameter). "Previous" absent on page 1, "Next" absent on the last page; the current page and total are shown as text.
