# Feature Specification: USD to VND and currency selector

**Feature Branch**: `tickets/SCRUM-27`

**Created**: 2026-12-17

**Status**: Draft

**Input**: SCRUM-27 (P-03). "As a Vietnam user, I want prices in VND." A daily exchange rate is stored; a selector switches USD and VND and the choice is saved on the profile; past daily rates are available so an amount can be converted at its purchase date; VND is rounded to the nearest 1,000 and a note says prices are US market values converted. Analysis: `planning/tickets/SCRUM-27.md`.

## Clarifications

### Session 2026-12-17

- Q: What does a signed-in collector see when saving the choice on the profile fails? → A: The selector goes back to the currency saved on the profile; no error page; the failure is reported to monitoring.
- Q: What does a signed-out visitor see after signing out? → A: The browser's own last choice.

## User Scenarios & Testing *(mandatory)*

The user is a visitor or a collector, often in Vietnam, who wants to read US market values in Vietnamese dong.

### User Story 1 - Choose USD or VND (Priority: P1)

The top bar has a currency selector with USD and VND. The choice stays on the following pages and visits, and for a signed-in collector it is saved on their profile.

**Why this priority**: Without the choice nothing can be shown in VND.

**Independent Test**: Pick VND in the top bar, move to another page and reload; VND is still selected.

**Acceptance Scenarios**:

1. **Given** a first-time visitor, **When** any page is opened, **Then** the selector offers exactly USD and VND and shows USD.
2. **Given** a signed-out visitor, **When** they pick VND, open another page and reload it, **Then** the selector still shows VND.
3. **Given** a signed-in collector, **When** they pick VND, **Then** their profile's currency is VND.
4. **Given** a signed-in collector whose profile currency is VND, **When** they sign in on a browser that has no choice or has USD, **Then** the selector shows VND.
5. **Given** a signed-in collector who picked VND, **When** they pick USD, **Then** the selector and the profile are back to USD.
6. **Given** one collector's choice, **When** it is saved, **Then** no other person's profile changes.

---

### User Story 2 - Know that VND prices are converted US values (Priority: P2)

With VND selected, the Prices section of a card page says that prices are US market values converted to Vietnamese dong.

**Why this priority**: A Vietnam user must not mistake a converted US value for a local selling price.

**Independent Test**: Open a card page with VND selected, then with USD selected.

**Acceptance Scenarios**:

1. **Given** VND is selected, **When** a card page is opened, **Then** the Prices section shows "Prices are US market values converted to Vietnamese dong."
2. **Given** USD is selected, **When** a card page is opened, **Then** the note is not shown.
3. **Given** a card page is open, **When** the currency is switched, **Then** the note appears or disappears without a manual reload.

---

### User Story 3 - Exchange rates are saved every day, including past days (Priority: P1)

The exchange rate from US dollars to Vietnamese dong is saved daily, and past days are filled in, so an amount can be converted at any purchase date.

**Why this priority**: Converting amounts, now and in later tickets, needs stored rates.

**Independent Test**: Run the daily rate job against an empty store and against a store with gaps, then look up rates for given dates.

**Acceptance Scenarios**:

1. **Given** no stored rates, **When** the daily job runs, **Then** every day the source has, from 6 March 2024 to its latest day, is stored with its source.
2. **Given** some days are already stored, **When** the job runs again, **Then** only missing days are added and stored rates are unchanged.
3. **Given** the source has no rate for some day, **When** the job runs, **Then** that day is skipped and the run still succeeds.
4. **Given** the source cannot be reached or gives an unusable value, **When** the job runs, **Then** nothing invalid is stored, earlier rates are kept and the run is reported as failed.
5. **Given** stored rates, **When** a rate is asked for a date, **Then** that date's rate is used; if it has none, the nearest earlier date's; if there is no earlier one, the nearest later one.
6. **Given** a US dollar amount and a rate, **When** it is converted and shown in VND, **Then** it is rounded to the nearest 1,000.

---

### Edge Cases

- No rate is stored yet, or the rate store is not ready: the selector, the note and all pages still work; no VND amount is produced.
- Saving the choice on the profile fails or is refused: the selector goes back to the currency saved on the profile, no error page appears and the failure is reported to monitoring.
- After signing out, the browser's own last choice applies.
- The saved browser choice holds any other value: USD is used.
- A VND amount under 500 is shown as 0 ₫; exactly 500 above a multiple of 1,000 rounds up.
- The price job fails: the rate job still runs, and the reverse; either failure makes the daily run fail.
- A visitor on a small screen reaches the selector through the Menu button.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The top bar MUST offer exactly USD and VND, with USD the default.
- **FR-002**: The choice MUST be remembered in the browser for everyone, and MUST also be saved on the profile of a signed-in, verified collector.
- **FR-003**: For a signed-in collector the profile value MUST win over the browser value.
- **FR-004**: With VND selected, the card page's Prices section MUST show the converted-values note; with USD it MUST NOT.
- **FR-005**: One US dollar to Vietnamese dong rate per day MUST be stored with its source. Anyone may read rates; only the daily job may write them.
- **FR-006**: The daily job MUST fill every missing day from 6 March 2024 to the source's latest day, and MUST store only positive numbers.
- **FR-007**: A stored rate MUST NOT be changed by later runs.
- **FR-008**: The rate for a date MUST follow D19: same date, else nearest earlier, else nearest later.
- **FR-009**: VND amounts MUST be rounded to the nearest 1,000 for display; stored values and rates MUST NOT be rounded that way.
- **FR-010**: The source of rates MUST be replaceable without changing the rest of the product.
- **FR-011**: No page gains a price amount in this feature; amounts come with P-04.

### Key Entities

- **Daily exchange rate**: a date, how many Vietnamese dong one US dollar is worth that day, and the source. One per date.
- **Currency choice**: USD or VND; kept in the browser and on the collector's profile.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A visitor changes the currency in one action, and it holds on 100% of later pages in that browser.
- **SC-002**: After one successful daily run, a rate can be resolved for any date.
- **SC-003**: Every VND amount produced is a multiple of 1,000.
- **SC-004**: A failing rate source never stops a page from loading.

## Assumptions

- The rate source is the free, keyless `@fawazahmed0/currency-api` with daily history from 6 March 2024; older dates resolve to the earliest stored rate.
- The profile already has a currency field, and every account already has a profile.
- Applying the database change to the hosted database and merging into `main` are owner steps; until then, VND amounts have no rate in production.
- English only (D13). No analytics event is listed for this change.
