# SCRUM-53: Tidy the SCRUM-23 set browsing Playwright tests - Test Cases

- **Source:** specs/SCRUM-53-tidy-set-browsing-tests/spec.md
- **Generated:** 2026-12-14
- **Total:** 13 test cases (P1: 2, P2: 5, P3: 6)
- **Labels:** automation: 0, regression: 0

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | A failed seed on a new game leaves no rows | P1 | US1 AC-1 | none |
| TC-002 | A failed seed into an existing game leaves that game alone | P1 | US1 AC-2 | none |
| TC-003 | A successful seed is still cleaned up by the test | P2 | US1 AC-3 | none |
| TC-004 | The previous-page control shows on page 2 of the Sets page | P2 | US2 AC-1 | none |
| TC-005 | The opened card address equals the selected link's address | P2 | US2 AC-2 | none |
| TC-006 | CI runs the seeded specs three times with no retries | P2 | US4 AC-1 | none |
| TC-007 | No test is skipped, loosened or removed; all specs pass | P2 | FR-008 / SC-004 (Definition of done) | none |
| TC-008 | The normal end-to-end run is unchanged | P3 | US4 AC-2 | none |
| TC-009 | The listed SCRUM-23 specs import nothing they do not use | P3 | US3 AC-1 | none |
| TC-010 | TC-010 closes its browser contexts when a step fails | P3 | US3 AC-2 | none |
| TC-011 | A seed that fails right after creating the game removes the game | P3 | Edge case: failure after the game, before any set | none |
| TC-012 | A failing cleanup does not hide the original seed error | P3 | Edge case: cleanup itself fails | none |
| TC-013 | Repeated runs do not clash | P3 | Edge case: repeated runs use unique tags | none |

## Test cases

### TC-001: A failed seed on a new game leaves no rows

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: checks seed data, test code or CI settings, not something a browser shows, and the browser-facing checks are already in the existing SCRUM-23 specs being changed; regression: a one-off check of this tidy-up.
- **Source:** US1 AC-1
- **Objective:** Verify a seed that fails after creating a new game, sets and cards removes all of them and reports the original error.
- **Preconditions:** Local Supabase running; a way to make a later seed request fail (for example a card with an invalid value).

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Call the seed for a new game with two sets, one of which has a card the database rejects | Invalid card value | The seed throws an error |
| 2 | Read the error | N/A | It is the original request error, not a cleanup error |
| 3 | Look for the game, its sets and its cards in the database | Game slug and set codes from the run | None of them exist |

**Expected Result (overall):** No game, set or card from the failed run remains and the original error is reported.

---

### TC-002: A failed seed into an existing game leaves that game alone

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: checks seed data, test code or CI settings, not something a browser shows, and the browser-facing checks are already in the existing SCRUM-23 specs being changed; regression: a one-off check of this tidy-up.
- **Source:** US1 AC-2
- **Objective:** Verify cleanup removes only what the seed created when it used an existing game.
- **Preconditions:** Local Supabase running; the existing game `pokemon` (or another seeded game) with some sets.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Call the seed with the existing game and a card the database rejects | Existing game slug; invalid card value | The seed throws an error |
| 2 | Look for the sets and cards the seed created | Set codes from the run | None of them exist |
| 3 | Look for the existing game and its own sets | Existing game slug | They are still there, unchanged |

**Expected Result (overall):** Only the seed's own rows are removed; the existing game and its data are untouched.

---

### TC-003: A successful seed is still cleaned up by the test

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: checks seed data, test code or CI settings, not something a browser shows, and the browser-facing checks are already in the existing SCRUM-23 specs being changed; regression: a one-off check of this tidy-up.
- **Source:** US1 AC-3
- **Objective:** Verify normal seed and cleanup behaviour did not change.
- **Preconditions:** Local Supabase running.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Seed a game with sets and cards, then run the test's cleanup | N/A | Seed succeeds |
| 2 | Look for the game, sets and cards in the database | Run's slug and codes | None remain |

**Expected Result (overall):** A successful run leaves no rows behind, as before.

---

### TC-004: The previous-page control shows on page 2 of the Sets page

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: checks seed data, test code or CI settings, not something a browser shows, and the browser-facing checks are already in the existing SCRUM-23 specs being changed; regression: a one-off check of this tidy-up.
- **Source:** US2 AC-1
- **Objective:** Verify the TC-004 test checks the previous-page control on page 2.
- **Preconditions:** More than 24 sets exist (26 test sets); test code for `sets-list.spec.ts` TC-004 updated.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open `/sets` and select the next-page control | N/A | URL is `/sets?page=2` and the page text says "Page 2 of" |
| 2 | Check the previous-page control | N/A | It is visible |
| 3 | Read the TC-004 test code | N/A | It asserts the previous-page control is visible on page 2, besides its earlier checks |

**Expected Result (overall):** The test checks the previous-page control on page 2 and passes.

---

### TC-005: The opened card address equals the selected link's address

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: checks seed data, test code or CI settings, not something a browser shows, and the browser-facing checks are already in the existing SCRUM-23 specs being changed; regression: a one-off check of this tidy-up.
- **Source:** US2 AC-2
- **Objective:** Verify the TC-014 test compares the opened address with the link's `href`.
- **Preconditions:** A test set with one card; TC-014 updated.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the set page | Set with one card | One card link is shown |
| 2 | Read the `href` of the card link, then select the link | N/A | The browser opens a `/cards/<id>` page |
| 3 | Compare the opened path with the `href` | N/A | They are the same |
| 4 | Read the TC-014 test code | N/A | It asserts the opened address equals the selected link's address, not only the pattern |

**Expected Result (overall):** The test compares the opened address with the selected link's address and passes.

---

### TC-006: CI runs the seeded specs three times with no retries

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: checks seed data, test code or CI settings, not something a browser shows, and the browser-facing checks are already in the existing SCRUM-23 specs being changed; regression: a one-off check of this tidy-up.
- **Source:** US4 AC-1
- **Objective:** Verify the e2e-web job has a separate repeat step and it passes.
- **Preconditions:** The pull request's `e2e-web` CI run is available.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open `.github/workflows/ci.yml` | N/A | The `e2e-web` job has a step separate from the normal end-to-end step |
| 2 | Read that step's command | N/A | It runs the specs in the sets regression folder and `tickets/SCRUM-23` with `--repeat-each=3` and `--retries=0` |
| 3 | Open the CI run for the pull request | N/A | The step runs and every repeat passes |

**Expected Result (overall):** The repeat step exists, covers the named specs, and all 3 runs of each pass.

---

### TC-007: No test is skipped, loosened or removed; all specs pass

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: checks seed data, test code or CI settings, not something a browser shows, and the browser-facing checks are already in the existing SCRUM-23 specs being changed; regression: a one-off check of this tidy-up.
- **Source:** FR-008 / SC-004 (Definition of done)
- **Objective:** Verify the test count is unchanged and nothing is skipped.
- **Preconditions:** Branch with changes; test list from before the change (`dev`).

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | List tests on `dev` and on the branch | `npx playwright test --list` | Same tests on both; the same test names |
| 2 | Search the touched specs for skip, fixme or weaker assertions | N/A | None added |
| 3 | Open the `e2e-web` CI run | N/A | All specs pass |

**Expected Result (overall):** Same number of tests, none skipped, and the CI run is green.

---

### TC-008: The normal end-to-end run is unchanged

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: checks seed data, test code or CI settings, not something a browser shows, and the browser-facing checks are already in the existing SCRUM-23 specs being changed; regression: a one-off check of this tidy-up.
- **Source:** US4 AC-2
- **Objective:** Verify the existing end-to-end step still runs as before.
- **Preconditions:** Branch with changes.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Compare the normal end-to-end step in `ci.yml` with `dev` | N/A | The step is the same (same command, same settings) |

**Expected Result (overall):** The normal run is unchanged.

---

### TC-009: The listed SCRUM-23 specs import nothing they do not use

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: checks seed data, test code or CI settings, not something a browser shows, and the browser-facing checks are already in the existing SCRUM-23 specs being changed; regression: a one-off check of this tidy-up.
- **Source:** US3 AC-1
- **Objective:** Verify unused `numberedCards` imports are gone.
- **Preconditions:** Branch with changes.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open TC-006, TC-007, TC-009, TC-014, TC-016 and TC-019 under `e2e/web/tickets/SCRUM-23/` | N/A | None imports `numberedCards` |
| 2 | Run lint and type check | `npm run lint`, `npm run typecheck` | 0 errors |

**Expected Result (overall):** No unused imports remain in those specs.

---

### TC-010: TC-010 closes its browser contexts when a step fails

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: checks seed data, test code or CI settings, not something a browser shows, and the browser-facing checks are already in the existing SCRUM-23 specs being changed; regression: a one-off check of this tidy-up.
- **Source:** US3 AC-2
- **Objective:** Verify contexts are closed on failure.
- **Preconditions:** TC-010 updated.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Read the TC-010 test code | N/A | Both contexts are created so that they are closed in a `finally` block |
| 2 | Make an assertion in step 1 fail on purpose, then run the test | Temporary change, not committed | The second context is still closed and no browser process stays open |

**Expected Result (overall):** Contexts are closed even when a step fails.

---

### TC-011: A seed that fails right after creating the game removes the game

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: checks seed data, test code or CI settings, not something a browser shows, and the browser-facing checks are already in the existing SCRUM-23 specs being changed; regression: a one-off check of this tidy-up.
- **Source:** Edge case: failure after the game, before any set
- **Objective:** Verify a new game with no sets is still deleted.
- **Preconditions:** Local Supabase running; a way to make the set request fail.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Call the seed for a new game with a set the database rejects | Invalid set value | The seed throws an error |
| 2 | Look for the game | Run's game slug | It does not exist |

**Expected Result (overall):** The game created by the seed is deleted.

---

### TC-012: A failing cleanup does not hide the original seed error

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: checks seed data, test code or CI settings, not something a browser shows, and the browser-facing checks are already in the existing SCRUM-23 specs being changed; regression: a one-off check of this tidy-up.
- **Source:** Edge case: cleanup itself fails
- **Objective:** Verify the original error is the one reported.
- **Preconditions:** Local Supabase running; a way to make the cleanup request fail too.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Make a seed request fail, and make the cleanup request fail as well | Test double or temporary change | The seed throws |
| 2 | Read the error | N/A | It is the original seed error |

**Expected Result (overall):** The original error is reported.

---

### TC-013: Repeated runs do not clash

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: checks seed data, test code or CI settings, not something a browser shows, and the browser-facing checks are already in the existing SCRUM-23 specs being changed; regression: a one-off check of this tidy-up.
- **Source:** Edge case: repeated runs use unique tags
- **Objective:** Verify repeats of one spec use separate data.
- **Preconditions:** Local Supabase running.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run one seeded spec with `--repeat-each=3` | `npx playwright test --repeat-each=3 <spec>` | All 3 runs pass |
| 2 | Check the database afterwards | N/A | No rows from the runs remain |

**Expected Result (overall):** Each repeat uses its own data and cleans up.

---

## Not covered or unclear

- Edge case "If the TC-004 flake persists it is a separate bug" is a process rule, not a testable behaviour; not covered.
- The previous-page and card link checks (TC-004, TC-005) are browser behaviours, but they are automated by the existing SCRUM-23 specs that this ticket changes, so no new Playwright spec is labelled.
