# SCRUM-67: Automatic build version tag when dev is merged into main - Test Cases

- **Source:** specs/SCRUM-67-build-version-tag/spec.md (Jira https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-67)
- **Generated:** 2026-12-15
- **Total:** 18 test cases (P1: 5, P2: 6, P3: 7)
- **Labels:** automation: 1, regression: 1

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Merge into dev creates the next pre-release tag | P1 | US1 AC-1 | none |
| TC-002 | Merge of dev into main creates the stable tag and a GitHub Release | P1 | US1 AC-2 | none |
| TC-003 | Footer shows the build version on a page | P1 | US1 AC-3 | automation, regression |
| TC-004 | Pre-release tags never count as the base | P1 | US1 AC-4 | none |
| TC-005 | Two quick pushes get consecutive tags | P1 | US2 AC-1 | none |
| TC-006 | Manual minor bump on main creates the next minor tag | P2 | US3 AC-1 | none |
| TC-007 | Dev builds after a minor bump use the new base | P2 | US3 AC-2 | none |
| TC-008 | Error events carry the build version as release | P2 | US4 AC-1 | none |
| TC-009 | Backfill list has the expected tags and commits | P2 | US5 AC-1 | none |
| TC-010 | First automatic release after backfill is v0.2.15 | P2 | US5 AC-2 | none |
| TC-011 | Redeploy is triggered when the build ran before the tag | P2 | Edge: build before tag | none |
| TC-012 | Tag lookup failure falls back to the short commit identifier | P3 | Edge: lookup fails | none |
| TC-013 | Local development shows a placeholder version | P3 | Edge: no version locally | none |
| TC-014 | Workflow stops when no stable tag exists | P3 | Edge: no stable tag | none |
| TC-015 | Manual minor or major run on dev restarts the counter | P3 | Edge: manual bump on dev | none |
| TC-016 | Missing redeploy secrets skip the step with a warning | P3 | Edge: secrets absent | none |
| TC-017 | Re-run after a partial failure does not create a second tag | P3 | Edge: partial failure | none |
| TC-018 | Direct push to main gets a stable tag | P3 | FR-013 (Clarifications) | none |

## Test cases

### TC-001: Merge into dev creates the next pre-release tag

- **Priority:** P1 (main flow)
- **Labels:** none
- **Label reason:** automation: checks git tags and a workflow run, not the browser. regression: one-off check of the release workflow, covered by unit tests of the version computation.
- **Source:** US1 AC-1 (latest stable `v0.2.14`, ticket merged into dev, tag `v0.2.15-dev.1`, next `v0.2.15-dev.2`)
- **Objective:** Verify a merge into `dev` creates `v<next>-dev.N` with N counting up.
- **Preconditions:** Latest stable tag is `v0.2.14`; no `v0.2.15-dev.*` tags exist; the release workflow is on `dev`.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Merge a ticket pull request into `dev` | N/A | The release workflow runs on the push |
| 2 | List tags with `git ls-remote --tags origin "v0.2.15-dev.*"` | N/A | `v0.2.15-dev.1` exists and points at the merge commit |
| 3 | Merge a second ticket into `dev` and list tags again | N/A | `v0.2.15-dev.2` exists; no GitHub Release was created |

**Expected Result (overall):** Each merge into `dev` gets the next pre-release number, with no GitHub Release.

---

### TC-002: Merge of dev into main creates the stable tag and a GitHub Release

- **Priority:** P1 (main flow)
- **Labels:** none
- **Label reason:** automation: needs git and GitHub, not the browser. regression: covered by unit tests of the version script.
- **Source:** US1 AC-2 (`v0.2.15-dev.3` exists, dev merged into main, `v0.2.15` with a Release, next dev `v0.2.16-dev.1`)
- **Objective:** Verify the stable tag, the Release and the restart of the dev counter.
- **Preconditions:** `v0.2.14` is the latest stable tag; `v0.2.15-dev.1` to `-dev.3` exist.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Merge `dev` into `main` through a pull request | N/A | The release workflow runs on `main` |
| 2 | List tags and releases | N/A | `v0.2.15` exists on the merge commit with a GitHub Release; nothing was committed to `main` by the workflow |
| 3 | Merge another ticket into `dev` | N/A | The new tag is `v0.2.16-dev.1` |

**Expected Result (overall):** A stable tag and Release are created once per merge into `main`, and the dev counter restarts for the following version.

---

### TC-003: Footer shows the build version on a page

- **Priority:** P1 (the version must be visible in the deployed app)
- **Labels:** automation, regression
- **Label reason:** automation: the footer text is visible in the browser and the check is pass or fail. regression: the footer is on every page and other layout changes could remove it.
- **Regression folder:** regression/footer (new folder; the footer is a shell element shown on every page)
- **Source:** US1 AC-3 (footer shows the version of the build on any page)
- **Objective:** Verify every page shows a footer with a version value.
- **Preconditions:** The app is running; the build has a version value or the short commit identifier.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page | `/` | The page loads with a footer |
| 2 | Read the footer | N/A | The footer shows a non-empty version text |
| 3 | Open another page | `/sets` | The same footer and the same version text are shown |

**Expected Result (overall):** The footer with the build version is visible on any page. The stable number in production and the pre-release number on the `dev` preview are checked by hand after deploy.

---

### TC-004: Pre-release tags never count as the base

- **Priority:** P1 (a wrong base breaks every number)
- **Labels:** none
- **Label reason:** automation: unit-level check of the version computation, not the browser. regression: covered by Vitest.
- **Source:** US1 AC-4 (pre-release never the base; `0.2.15-dev.3` sorts below `0.2.15`)
- **Objective:** Verify the base comes from stable tags only.
- **Preconditions:** Tags `v0.2.14`, `v0.2.15-dev.3` exist.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Compute the next version for `main` | Tags above | `v0.2.15` (not `v0.2.16`) |
| 2 | Sort `0.2.15-dev.3` and `0.2.15` by version | N/A | `0.2.15-dev.3` sorts before `0.2.15` |

**Expected Result (overall):** Only tags matching `vMAJOR.MINOR.PATCH` form the base.

---

### TC-005: Two quick pushes get consecutive tags

- **Priority:** P1 (a duplicated number makes traceability worthless)
- **Labels:** none
- **Label reason:** automation: needs GitHub Actions runs, not the browser. regression: depends on timing in CI, not suitable for the browser suite.
- **Source:** US2 AC-1 (two pushes to dev in quick succession; runs one at a time; consecutive tags)
- **Objective:** Verify serialized runs.
- **Preconditions:** Latest tag on `dev` is `v0.2.15-dev.1`.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Push two merges into `dev` within seconds | N/A | Two workflow runs are created |
| 2 | Watch the runs | N/A | One waits for the other (same concurrency group) |
| 3 | List tags | N/A | `v0.2.15-dev.2` and `v0.2.15-dev.3` exist, each on its own commit |

**Expected Result (overall):** No number is skipped or reused.

---

### TC-006: Manual minor bump on main creates the next minor tag

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: runs a workflow by hand, not the browser. regression: once per sprint, covered by unit tests of the bump.
- **Source:** US3 AC-1 (latest stable `v0.2.15`, minor run on main, `v0.3.0` with a Release)
- **Objective:** Verify the manual bump.
- **Preconditions:** `v0.2.15` is the latest stable tag.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the release workflow by hand on `main` | `bump` = `minor` | The run succeeds |
| 2 | List tags and releases | N/A | `v0.3.0` exists with a GitHub Release |

**Expected Result (overall):** The next minor stable version is created.

---

### TC-007: Dev builds after a minor bump use the new base

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: git and workflow check, not the browser. regression: covered by unit tests.
- **Source:** US3 AC-2 (`v0.3.0` is latest, ticket merged into dev, tag `v0.3.1-dev.1`)
- **Objective:** Verify the dev counter after a minor bump.
- **Preconditions:** `v0.3.0` is the latest stable tag.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Merge a ticket into `dev` | N/A | The workflow runs |
| 2 | List tags | N/A | `v0.3.1-dev.1` exists |

**Expected Result (overall):** Dev builds restart at `-dev.1` for the next patch of the new minor.

---

### TC-008: Error events carry the build version as release

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs the error-monitoring service or a unit test of the options, not a visible browser result. regression: covered by Vitest.
- **Source:** US4 AC-1 (error from browser, server or edge has release equal to the version)
- **Objective:** Verify the release value in all three runtimes.
- **Preconditions:** A build with a version value.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Read the monitoring options used by the browser, server and edge setups | Version `0.2.15` | `release` equals `0.2.15` in each |

**Expected Result (overall):** Every runtime reports the build version as the release.

---

### TC-009: Backfill list has the expected tags and commits

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: a script list check, not the browser. regression: one-time activity.
- **Source:** US5 AC-1 (21 + 15 stable and 19 pre-release tags, each on the named commit)
- **Objective:** Verify the dry-run list.
- **Preconditions:** The dry-run script is available.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the dry-run list | N/A | It prints the tags and commits without creating any tag |
| 2 | Count the stable and pre-release tags | N/A | 36 stable (`v0.1.0` to `v0.1.20`, `v0.2.0` to `v0.2.14`) and 19 pre-release |
| 3 | Check each commit exists | N/A | Every named commit exists in the repository |

**Expected Result (overall):** The list matches the ticket exactly and nothing is pushed.

---

### TC-010: First automatic release after backfill is v0.2.15

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: git and workflow check. regression: one-time.
- **Source:** US5 AC-2 (tags pushed, workflow runs on main, first release `v0.2.15`)
- **Objective:** Verify numbering lines up with the backfill.
- **Preconditions:** The backfill tags are pushed.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Merge `dev` into `main` | N/A | The workflow runs |
| 2 | List tags | N/A | `v0.2.15` is created |

**Expected Result (overall):** The first automatic stable release is `v0.2.15`.

---

### TC-011: Redeploy is triggered when the build ran before the tag

- **Priority:** P2 (the footer would stay wrong otherwise)
- **Labels:** none
- **Label reason:** automation: needs Vercel and GitHub, not only the browser. regression: depends on timing.
- **Source:** Edge case: build starts before the tag exists
- **Objective:** Verify the fallback and the later redeploy.
- **Preconditions:** Hook secrets are set; a build starts before the tag is pushed.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the deployed footer right after the build | N/A | It shows the short commit identifier |
| 2 | Wait for the release job | N/A | The job calls the redeploy hook |
| 3 | Open the footer after the redeploy | N/A | It shows the tag |

**Expected Result (overall):** The footer ends up showing the tag.

---

### TC-012: Tag lookup failure falls back to the short commit identifier

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: unit test with a mocked network, not the browser. regression: covered by Vitest.
- **Source:** Edge case: tag lookup fails
- **Objective:** Verify the build still succeeds.
- **Preconditions:** The tag lookup is made to fail (network error or rate limit).

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the version lookup | Failing request | No error is thrown |
| 2 | Read the result | N/A | The short commit identifier is returned |

**Expected Result (overall):** The build does not fail.

---

### TC-013: Local development shows a placeholder version

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: the placeholder text is not specified ("neutral placeholder"), so the expected result is vague. regression: same reason.
- **Source:** Edge case: local development with no version
- **Objective:** Verify nothing breaks without a version.
- **Preconditions:** The app runs locally with no version value.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open any page | `/` | The page loads and the footer shows a neutral placeholder |

**Expected Result (overall):** The page works without a version.

---

### TC-014: Workflow stops when no stable tag exists

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: workflow check, not the browser. regression: edge of one-time setup.
- **Source:** Edge case: no stable tag exists
- **Objective:** Verify no number is invented.
- **Preconditions:** No `vX.Y.Z` tag exists.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the workflow | N/A | It stops with a clear message |
| 2 | List tags | N/A | No new tag exists |

**Expected Result (overall):** The workflow fails safely.

---

### TC-015: Manual minor or major run on dev restarts the counter

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: workflow check. regression: rare.
- **Source:** Edge case: manual minor or major on dev (`v0.3.1-dev.1` after `v0.3.0`)
- **Objective:** Verify the counter restarts.
- **Preconditions:** Latest stable tag is `v0.3.0`; dev tags of the old base exist.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the workflow by hand on `dev` | `bump` = `minor` | The run succeeds |
| 2 | List tags | N/A | The new pre-release tag is `v0.3.1-dev.1` |

**Expected Result (overall):** The pre-release counter restarts for the new base.

---

### TC-016: Missing redeploy secrets skip the step with a warning

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: workflow check. regression: rare.
- **Source:** Edge case: redeploy secrets absent
- **Objective:** Verify the release still succeeds.
- **Preconditions:** The hook secrets are not set.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the release | N/A | The redeploy step is skipped with a warning |
| 2 | Check the run result | N/A | The run succeeds and the tag exists |

**Expected Result (overall):** A missing secret never fails the release.

---

### TC-017: Re-run after a partial failure does not create a second tag

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: workflow check. regression: rare.
- **Source:** Edge case: tag pushed, Release missing, re-run
- **Objective:** Verify one tag per commit.
- **Preconditions:** A run pushed `v0.2.15` but failed before the Release.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Re-run the workflow for the same commit | N/A | The run succeeds |
| 2 | List tags and releases | N/A | Only one tag points at the commit and the Release now exists |

**Expected Result (overall):** No second tag is created.

---

### TC-018: Direct push to main gets a stable tag

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: workflow check. regression: rare.
- **Source:** FR-013 and Clarifications (any push to `main` gets a tag)
- **Objective:** Verify direct pushes are tagged.
- **Preconditions:** Latest stable tag is `v0.2.15`.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Push a commit that is not a merge from `dev` to `main` | N/A | The workflow runs |
| 2 | List tags | N/A | `v0.2.16` exists on that commit |

**Expected Result (overall):** Every push to `main` is tagged.

---

## Not covered or unclear

- TC-013: "neutral placeholder" has no stated text, so the expected result is kept as written and the case is not automated.
- Success criteria SC-001 to SC-005 are measured by the cases above; no separate case was added.
- The overall footer match with the GitHub Release in production (US1 AC-3) is checked by hand after deploy.
