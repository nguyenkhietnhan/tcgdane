# Feature Specification: Code parts for the switch to the host

**Feature Branch**: `tickets/SCRUM-147`

**Created**: 2026-12-26

**Status**: Draft

**Input**: SCRUM-147, repository parts only (owner answers in `planning/tickets/SCRUM-147.md`, section 9). The ticket stays open: the Cloudflare trial, R2, host settings, DNS switch and checks are the owner's.

## User Scenarios & Testing

### User Story 1 - Usage counts without personal data (Priority: P1)

The owner sees which pages are viewed and how often people search, add a card and sign up, in Umami Cloud.

**Independent Test**: with a website ID set, open pages and do each action; the requests sent carry only the allowed fields.

**Acceptance Scenarios**:

1. **Given** a website ID is set, **When** a page is viewed, **Then** one event is sent with the page path (no query, fragment or collection id).
2. **Given** a website ID is set, **When** a visitor searches, adds a card or signs up, **Then** an event with that name is sent and no search text, card, email or account detail.
3. **Given** no website ID, **When** anything happens, **Then** nothing is sent.
4. **Given** the analytics service is down or blocked, **Then** the page works as before.
5. **Given** the privacy page, **Then** it names Umami as the analytics provider.

### User Story 2 - Sign-in limits count the real visitor behind Cloudflare (Priority: P1)

**Independent Test**: with the setting on, two visitors behind the same edge address get separate limits.

**Acceptance Scenarios**:

1. **Given** the secret is set and the request carries it with the visitor's address, **Then** limits use that address.
2. **Given** no secret is set, or the request carries none or a wrong one, **Then** a visitor-sent `CF-Connecting-IP` is ignored and behaviour is unchanged.
3. **Given** the request carries the secret and the header is missing or not an IP address, **Then** the address used today is used.

### User Story 3 - Errors from the host are labelled as production (Priority: P2)

**Acceptance Scenarios**:

1. **Given** the environment setting is `production`, **Then** error reports carry `production`.
2. **Given** it is unset, **Then** the label is as today.

### User Story 4 - The owner can do the switch from written steps (Priority: P2)

**Acceptance Scenarios**:

1. **Given** the steps file, **Then** it covers, in order: R2 and images, host settings, Cloudflare trial on a subdomain of the product domain, sign-up check, measurements, DNS switch of `app.tcgdane.com`, rollback.
2. **Given** the steps, **Then** they never repeat the data load and never ask for a secret in chat or the repository.

### Edge Cases

- A website ID with surrounding spaces or an empty value.
- A client that reaches the host without Cloudflare has no secret, so its own visitor header is ignored.
- Mail records must be untouched by the DNS change.

## Requirements

### Functional Requirements

- **FR-001**: The system MUST send page views and the search, add and sign-up events to Umami Cloud only when a website ID is configured.
- **FR-002**: An event MUST carry only: website ID, site host name, page path with collection ids replaced and no query or fragment, screen size, browser language, and the action name. It MUST NOT carry page title, referrer, search text or any account or card data.
- **FR-003**: No third-party script and no cookie MUST be added for analytics.
- **FR-004**: A failure to send MUST NOT affect the page.
- **FR-005**: The privacy page and the legal text draft MUST name Umami and say that it receives the IP address and browser name with each request and sets no cookie.
- **FR-006**: Sign-in, sign-up, verification and reset limits MUST use `CF-Connecting-IP` only for a request that carries the secret header our Cloudflare rule adds (`CF_ORIGIN_SECRET`), and only when it is an IP address; otherwise the current rule.
- **FR-007**: A setting MUST set the error reports' environment label; unset keeps today's value.
- **FR-008**: New setting names MUST be listed in the example environment file, without values.
- **FR-009**: The owner steps MUST be written in `planning/`.

## Success Criteria

- **SC-001**: With analytics on, 100% of sent events contain only the FR-002 fields.
- **SC-002**: With analytics off, no analytics request is made.
- **SC-003**: Two visitors behind one edge address are limited separately when the requests carry the secret.
- **SC-004**: The owner can follow the switch and undo it without asking for further steps.

## Assumptions

- The owner creates the Umami Cloud account and website and sets the ID on the host before a build.
- `app.tcgdane.com` moves to the new app; `tcgdane.com` keeps redirecting to it; the old app stays deployed.
- Legal [CHECK] items and SCRUM-163 are settled before the domain switch; the steps say so.
