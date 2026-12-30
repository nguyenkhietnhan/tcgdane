# Feature Specification: Privacy policy names what is kept in the browser

**Feature Branch**: `tickets/SCRUM-164`

**Created**: 2026-12-26

**Status**: Ready

**Input**: SCRUM-164. Wording and date approved by the owner on 2026-12-26 (`planning/tickets/SCRUM-164.md`, section 9).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Know what is kept in my browser (Priority: P1)

As a visitor or collector, I want the privacy policy to name what the app keeps in my browser and why, so that I have a complete account of it.

**Why this priority**: needed before a public launch.

**Independent Test**: open `/privacy` signed out and read "What we collect".

**Acceptance Scenarios**:

1. **Given** the privacy page, **When** the visitor reads "What we collect", **Then** it names the currency cookie, the return-page cookie, the recent searches and the Google sign-in cookie, each with its purpose.
2. **Given** the privacy page, **When** it is read, **Then** "Last updated" shows 26 December 2026 from a date of its own.
3. **Given** the terms page, **When** it is read, **Then** its date is unchanged (26 December 2026).

### Edge Cases

- The currency choice is described once, not also under "Your collection".

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: "Your collection" MUST end at "... and watched cards you enter."
- **FR-002**: "Sign-in session" MUST read: "a cookie that keeps you signed in, and a short-lived cookie during password reset. If you use Google sign-in, another short-lived cookie is used while you sign in. We do not store your IP address or browser details in the session."
- **FR-003**: After "Sign-in session" MUST come, in this order:
  - "**Currency choice:** the currency you pick (USD or VND) is kept in a cookie in your browser for up to one year. If you are signed in, it is also saved with your account."
  - "**Return page:** if a page asks you to sign in and you create an account with email, a cookie remembers that page for up to one hour, so we can take you back after you verify your email in the same browser."
  - "**Recent searches:** your latest 10 searches are saved in your browser so we can show them again. They are not saved with your account, and they stay there until you choose Clear in the search box or clear your browser data."
- **FR-004**: The owner's draft (`planning/legal/legal-text-draft.md`) MUST carry the same wording, with a status line giving the approval date.
- **FR-005**: The privacy and terms pages MUST each have their own "Last updated" value.

## Success Criteria *(mandatory)*

- **SC-001**: Every item the app keeps in the browser for its own use is named in the policy.
- **SC-002**: The page's wording and the draft's are the same.

## Assumptions

- Cookies an analytics vendor or Cloudflare may add at deploy belong to the draft's open [CHECK] items.
- No change to what the app stores; text only.
