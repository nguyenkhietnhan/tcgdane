# SCRUM-76: Release to main as a minor or major version - Test Cases

- **Source:** specs/SCRUM-76-release-minor-major-bump/spec.md
- **Generated:** 2026-12-16
- **Total:** 19 test cases (P1: 6, P2: 4, P3: 9)
- **Labels:** automation: 0, regression: 0

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | A minor marker releases the next minor | P1 | US1 AC-1 | none |
| TC-002 | A major marker releases the next major | P1 | US1 AC-2 | none |
| TC-003 | No marker releases the next patch | P1 | US1 AC-3 | none |
| TC-004 | Re-running a tagged commit creates no second tag | P1 | US1 AC-5 | none |
| TC-005 | The run states the bump and version and waits | P1 | US2 AC-1 | none |
| TC-006 | A declined confirmation merges nothing | P1 | US2 AC-4 | none |
| TC-007 | A confirmed bump is written on the merge subject | P2 | US2 AC-2 | none |
| TC-008 | The default run asks for a patch and adds no marker | P2 | US2 AC-3 | none |
| TC-009 | The report uses the released version, not the build number | P2 | US2 AC-5 | none |
| TC-010 | Dev builds follow the new minor | P2 | US1 AC-4 | none |
| TC-011 | A marker outside the end of the subject does not bump | P3 | Edge case: marker in the body or middle of the subject | none |
| TC-012 | An unknown marker value gives a patch | P3 | Edge case: any other value | none |
| TC-013 | Spaces after the marker are ignored | P3 | Edge case: trailing spaces | none |
| TC-014 | A run by hand keeps the picked bump | P3 | Edge case: release run by hand | none |
| TC-015 | A push to dev ignores the marker | P3 | Edge case: push to dev | none |
| TC-016 | A resumed run keeps its bump and expected tag | P3 | Edge case: resumed run | none |
| TC-017 | A different or missing tag is reported, not changed | P3 | Edge case: released tag differs | none |
| TC-018 | An unknown bump argument stops the run | P3 | Edge case: unknown bump argument | none |
| TC-019 | The guide describes the new flow | P3 | US3 AC-1 | none |

## Test cases

### TC-001: A minor marker releases the next minor

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: runs the release workflow and reads git tags, not a browser. regression: the version calculation is re-checked by Vitest on every pull request, so no manual or browser re-run.
- **Source:** US1 AC-1
- **Objective:** Verify `[bump:minor]` gives the next minor and no patch tag.
- **Preconditions:** Highest stable tag is `v0.2.16`

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Push the commit to `main` | Subject ending in `[bump:minor]` | The release workflow succeeds |
| 2 | List the tags on the commit | N/A | Only `v0.3.0` is new; no `v0.2.17` |

**Expected Result (overall):** `v0.3.0` is released.

---

### TC-002: A major marker releases the next major

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: runs the release workflow and reads git tags, not a browser. regression: the version calculation is re-checked by Vitest on every pull request, so no manual or browser re-run.
- **Source:** US1 AC-2
- **Objective:** Verify `[bump:major]` gives the next major.
- **Preconditions:** Highest stable tag is `v0.2.16`

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Push the commit to `main` | Subject ending in `[bump:major]` | The release workflow succeeds |
| 2 | List the tags on the commit | N/A | The new tag is `v1.0.0` |

**Expected Result (overall):** `v1.0.0` is released.

---

### TC-003: No marker releases the next patch

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: runs the release workflow and reads git tags, not a browser. regression: the version calculation is re-checked by Vitest on every pull request, so no manual or browser re-run.
- **Source:** US1 AC-3
- **Objective:** Verify the default is unchanged.
- **Preconditions:** Highest stable tag is `v0.2.16`

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Push the commit to `main` | Subject with no marker | The release workflow succeeds |
| 2 | List the tags on the commit | N/A | The new tag is `v0.2.17` |

**Expected Result (overall):** A patch is released as before.

---

### TC-004: Re-running a tagged commit creates no second tag

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: runs the release workflow and reads git tags, not a browser. regression: workflow guard left unchanged; a one-off check.
- **Source:** US1 AC-5
- **Objective:** Verify the release is not repeated.
- **Preconditions:** A commit on `main` already has its stable tag

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Re-run the release for that commit | N/A | The run succeeds |
| 2 | List the tags on the commit | N/A | Still one stable tag |

**Expected Result (overall):** No second tag exists.

---

### TC-005: The run states the bump and version and waits

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: a command-line skill run, not a browser. regression: checked by running the regression itself; not part of the browser suite.
- **Source:** US2 AC-1
- **Objective:** Verify the confirmation before the merge.
- **Preconditions:** Green suite; `v0.2.16` is the highest stable tag

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run `/run-regression-test latest minor` | N/A | The run reaches the merge step |
| 2 | Read the question | N/A | It names a minor release and `v0.3.0`, and nothing is merged yet |

**Expected Result (overall):** Nothing reaches `main` before the owner answers.

---

### TC-006: A declined confirmation merges nothing

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: a command-line skill run, not a browser. regression: checked by running the regression itself; not part of the browser suite.
- **Source:** US2 AC-4
- **Objective:** Verify declining stops the run.
- **Preconditions:** The run is at the confirmation

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Decline | N/A | No merge into `main` |
| 2 | Open the Regression ticket | N/A | It has a comment with what is needed and is not Done |

**Expected Result (overall):** The run stops with `main` unchanged.

---

### TC-007: A confirmed bump is written on the merge subject

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: a command-line skill run, not a browser. regression: checked by running the regression itself; not part of the browser suite.
- **Source:** US2 AC-2
- **Objective:** Verify the marker on the merge.
- **Preconditions:** The run is at the confirmation with `minor`; repeat with `major`

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Confirm | N/A | The pull request is merged |
| 2 | Read the subject of the merge commit | `minor`, then `major` | It ends in `[bump:minor]`, or `[bump:major]` |

**Expected Result (overall):** The merge carries the matching marker.

---

### TC-008: The default run asks for a patch and adds no marker

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: a command-line skill run, not a browser. regression: checked by running the regression itself; not part of the browser suite.
- **Source:** US2 AC-3
- **Objective:** Verify the default bump.
- **Preconditions:** Green suite

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run `/run-regression-test latest` | No bump argument | It asks to confirm a patch release |
| 2 | Confirm and read the merge subject | N/A | It has no marker |

**Expected Result (overall):** A patch is released.

---

### TC-009: The report uses the released version, not the build number

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: a command-line skill run, not a browser. regression: checked by running the regression itself; not part of the browser suite.
- **Source:** US2 AC-5
- **Objective:** Verify the checked and reported tag.
- **Preconditions:** Build `0.2.17-dev.N`, highest stable tag `v0.2.16`, minor confirmed

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Let the run finish | N/A | It checks for `v0.3.0` |
| 2 | Read the Regression ticket comment | N/A | It says build `0.2.17-dev.N` was released as `v0.3.0` |

**Expected Result (overall):** `v0.3.0` is checked and reported.

---

### TC-010: Dev builds follow the new minor

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: runs the release workflow and reads git tags, not a browser. regression: the version calculation is re-checked by Vitest on every pull request, so no manual or browser re-run.
- **Source:** US1 AC-4
- **Objective:** Verify dev numbering after a minor release.
- **Preconditions:** `v0.3.0` was just released

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Push a change to `dev` | N/A | The release workflow succeeds |
| 2 | List the tags on the commit | N/A | The tag is `v0.3.1-dev.1` |

**Expected Result (overall):** Dev builds use the new base.

---

### TC-011: A marker outside the end of the subject does not bump

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: runs the release workflow and reads git tags, not a browser. regression: the version calculation is re-checked by Vitest on every pull request, so no manual or browser re-run.
- **Source:** Edge case: marker in the body or middle of the subject
- **Objective:** Verify marker position.
- **Preconditions:** Highest stable tag is `v0.2.16`

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Push the commit to `main` | A marker only in the body, then only in the middle of the subject | The release workflow succeeds |
| 2 | List the tags on the commit | N/A | The new tag is the next patch |

**Expected Result (overall):** Only a marker ending the subject counts.

---

### TC-012: An unknown marker value gives a patch

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: runs the release workflow and reads git tags, not a browser. regression: the version calculation is re-checked by Vitest on every pull request, so no manual or browser re-run.
- **Source:** Edge case: any other value
- **Objective:** Verify only the two exact markers count.
- **Preconditions:** Highest stable tag is `v0.2.16`

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Push the commit to `main` | `[bump:patch]`, `[bump:huge]`, `[BUMP:MINOR]` | The release workflow succeeds |
| 2 | List the tags on the commit | N/A | The new tag is the next patch |

**Expected Result (overall):** Other values are ignored.

---

### TC-013: Spaces after the marker are ignored

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: runs the release workflow and reads git tags, not a browser. regression: the version calculation is re-checked by Vitest on every pull request, so no manual or browser re-run.
- **Source:** Edge case: trailing spaces
- **Objective:** Verify trailing spaces.
- **Preconditions:** Highest stable tag is `v0.2.16`

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Push the commit to `main` | `release [bump:minor]   ` | The release workflow succeeds |
| 2 | List the tags on the commit | N/A | The new tag is `v0.3.0` |

**Expected Result (overall):** The marker still counts.

---

### TC-014: A run by hand keeps the picked bump

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: runs the release workflow and reads git tags, not a browser. regression: once per sprint at most.
- **Source:** Edge case: release run by hand
- **Objective:** Verify the manual input wins.
- **Preconditions:** Head of `main` has a subject ending in `[bump:major]`

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the release workflow by hand on `main` | `bump` = `minor` | The run succeeds |
| 2 | List the new tag | N/A | It is the next minor, not the next major |

**Expected Result (overall):** The picked bump decides.

---

### TC-015: A push to dev ignores the marker

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: runs the release workflow and reads git tags, not a browser. regression: the version calculation is re-checked by Vitest on every pull request, so no manual or browser re-run.
- **Source:** Edge case: push to dev
- **Objective:** Verify `dev` is unaffected.
- **Preconditions:** `dev` head has a subject ending in `[bump:minor]`

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Push to `dev` | N/A | The release workflow succeeds |
| 2 | List the new tag | N/A | A `-dev.N` tag of the next patch |

**Expected Result (overall):** No bump on `dev`.

---

### TC-016: A resumed run keeps its bump and expected tag

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: a command-line skill run, not a browser. regression: checked by running the regression itself; not part of the browser suite.
- **Source:** Edge case: resumed run
- **Objective:** Verify saved state.
- **Preconditions:** A run started with `minor` stopped after the merge

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the command again | N/A | It uses `minor` and the saved expected tag |

**Expected Result (overall):** The expected tag is not recalculated.

---

### TC-017: A different or missing tag is reported, not changed

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: a command-line skill run, not a browser. regression: checked by running the regression itself; not part of the browser suite.
- **Source:** Edge case: released tag differs
- **Objective:** Verify the run never edits tags.
- **Preconditions:** The released tag is not the expected one

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Let the run check the tag | N/A | It reports the difference on the ticket and in the final report |
| 2 | List the tags | N/A | The run created, moved or deleted none |

**Expected Result (overall):** The difference is only reported.

---

### TC-018: An unknown bump argument stops the run

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: a command-line skill run, not a browser. regression: checked by running the regression itself; not part of the browser suite.
- **Source:** Edge case: unknown bump argument
- **Objective:** Verify argument checking.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run `/run-regression-test latest huge` | `huge` | The run stops with a message and does nothing else |

**Expected Result (overall):** Nothing is created or changed.

---

### TC-019: The guide describes the new flow

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: reads a document, not a browser. regression: one-off check.
- **Source:** US3 AC-1
- **Objective:** Verify the documentation.
- **Preconditions:** The change is merged

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Read "Build versions" in `CLAUDE.md` | N/A | It describes the marker, the bump argument, the confirmation and that a run by hand still works |

**Expected Result (overall):** The guide matches the behaviour.

---

## Not covered or unclear

- The live result on `main` (User Story 1) can first be seen at the next real sprint-end regression (spec, Assumptions); until then the version calculation is checked by unit tests and a local run.
