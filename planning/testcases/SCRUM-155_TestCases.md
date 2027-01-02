# SCRUM-155: Redirects use the site's public address - Test Cases

- **Source:** specs/SCRUM-155-fix-proxy-redirect-origin/spec.md
- **Generated:** 2026-12-25
- **Total:** 8 test cases (P1: 3, P2: 3, P3: 2)
- **Labels:** automation: 0, regression: 0

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Verification link goes to the saved path on the public address | P1 | US1 scenario 1; FR-001 | none |
| TC-002 | Verification link without a return path goes home | P1 | US1 scenario 2 | none |
| TC-003 | Live reset link opens the new-password page | P1 | US2 scenario 1 | none |
| TC-004 | Bad verification link goes to sign-up with the link error | P2 | US1 scenario 3 | none |
| TC-005 | Bad reset link goes to forgot-password with the link error | P2 | US2 scenario 2 | none |
| TC-006 | Signed-in collector leaves the sign-in pages on the public address | P2 | US3 scenario 1 | none |
| TC-007 | External return path is ignored | P3 | Edge case: return path not internal | none |
| TC-008 | Visitor on another address is moved to the public one | P3 | Edge case: other address | none |

## Test cases

### TC-001: Verification link goes to the saved path on the public address

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: needs a real email inbox or a server whose internal address differs from its public one, which the browser tests cannot set up; regression: covered by Vitest tests of the confirm route and proxy (FR-005).
- **Source:** US1 scenario 1; FR-001
- **Objective:** Check that verification link goes to the saved path on the public address.
- **Preconditions:** new account, saved return path /portfolio; server internal address differs from the public address.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the verification link | N/A | The browser shows /portfolio on the public address, signed in |

**Expected Result (overall):** The browser shows /portfolio on the public address, signed in.

### TC-002: Verification link without a return path goes home

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: needs a real email inbox or a server whose internal address differs from its public one, which the browser tests cannot set up; regression: covered by Vitest tests of the confirm route and proxy (FR-005).
- **Source:** US1 scenario 2
- **Objective:** Check that verification link without a return path goes home.
- **Preconditions:** new account, no saved return path; internal address differs.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the verification link | N/A | The home page with the verified notice, on the public address |

**Expected Result (overall):** The home page with the verified notice, on the public address.

### TC-003: Live reset link opens the new-password page

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: needs a real email inbox or a server whose internal address differs from its public one, which the browser tests cannot set up; regression: covered by Vitest tests of the confirm route and proxy (FR-005).
- **Source:** US2 scenario 1
- **Objective:** Check that live reset link opens the new-password page.
- **Preconditions:** account with a live reset link; internal address differs.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the reset link | N/A | The new-password page on the public address |

**Expected Result (overall):** The new-password page on the public address.

### TC-004: Bad verification link goes to sign-up with the link error

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs a real email inbox or a server whose internal address differs from its public one, which the browser tests cannot set up; regression: covered by Vitest tests of the confirm route and proxy (FR-005).
- **Source:** US1 scenario 3
- **Objective:** Check that bad verification link goes to sign-up with the link error.
- **Preconditions:** internal address differs.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open a bad, expired or used verification link | N/A | The sign-up page with the link error, on the public address |

**Expected Result (overall):** The sign-up page with the link error, on the public address.

### TC-005: Bad reset link goes to forgot-password with the link error

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs a real email inbox or a server whose internal address differs from its public one, which the browser tests cannot set up; regression: covered by Vitest tests of the confirm route and proxy (FR-005).
- **Source:** US2 scenario 2
- **Objective:** Check that bad reset link goes to forgot-password with the link error.
- **Preconditions:** internal address differs.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open a bad, expired or used reset link | N/A | The forgot-password page with the link error, on the public address |

**Expected Result (overall):** The forgot-password page with the link error, on the public address.

### TC-006: Signed-in collector leaves the sign-in pages on the public address

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs a real email inbox or a server whose internal address differs from its public one, which the browser tests cannot set up; regression: covered by Vitest tests of the confirm route and proxy (FR-005).
- **Source:** US3 scenario 1
- **Objective:** Check that signed-in collector leaves the sign-in pages on the public address.
- **Preconditions:** signed-in collector; internal address differs.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open /sign-in (and /forgot-password) | N/A | The requested internal path, else /portfolio, on the public address |

**Expected Result (overall):** The requested internal path, else /portfolio, on the public address.

### TC-007: External return path is ignored

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: needs a real email inbox or a server whose internal address differs from its public one, which the browser tests cannot set up; regression: covered by Vitest tests of the confirm route and proxy (FR-005).
- **Source:** Edge case: return path not internal
- **Objective:** Check that external return path is ignored.
- **Preconditions:** new account, saved return path //example.com.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the verification link | N/A | The home page on the public address, not the outside site |

**Expected Result (overall):** The home page on the public address, not the outside site.

### TC-008: Visitor on another address is moved to the public one

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: needs a real email inbox or a server whose internal address differs from its public one, which the browser tests cannot set up; regression: covered by Vitest tests of the confirm route and proxy (FR-005).
- **Source:** Edge case: other address
- **Objective:** Check that visitor on another address is moved to the public one.
- **Preconditions:** signed-in collector using an address other than the configured one.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open /sign-in | N/A | The browser is sent to the configured public address |

**Expected Result (overall):** The browser is sent to the configured public address.

---

## Not covered or unclear

- "With no public address configured on a production server, sign-in does not work" (spec, Edge Cases): describes existing configuration behaviour, not changed by this ticket.
