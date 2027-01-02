# SCRUM-154: [Legal] Add terms, privacy and takedown contact pages (launch feature L13)

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-154
- **Story ID:** S-02 "Privacy policy and terms" (sprint plan), L13 (PRD v3)
- **Analyzed:** 2026-12-26
- **Verdict:** Ready to start

## Changes since last analysis

Previous: 2026-12-26, Not ready. The owner now provides the text and the contact address in `planning/legal/legal-text-draft.md`, marked "Approved as is by the owner on 2026-12-26", and asked for the pages to be built from it. SCRUM-149 (images) is decided (D20).

## 1. What the ticket asks for

Pages for the terms, the privacy policy and a takedown contact, reachable from the app signed in or out, at 360px and 1440px, with the owner's text and contact address.

## 2. User story analysis

"As a collector, I want to read the terms and privacy policy and find a takedown contact" - well formed, with a benefit. INVEST: all pass except Estimable and Testable, which wait for the text.

- Main flow: open a link in the footer, read the page.
- Edge cases: signed out; narrow screen.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Terms and privacy pages reachable, signed in or out, at 360px and 1440px | Clear | |
| 2 | A takedown contact is shown | Clear | contact@tcgdane.com |
| 3 | Legal text and contact are the ones the owner provides | Clear | `planning/legal/legal-text-draft.md` |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| Terms, privacy and takedown text | Ticket | Provided and approved (owner, 2026-12-26) | None |
| Takedown contact address | Ticket | contact@tcgdane.com | None for the build; the mailbox must receive mail before launch |
| SCRUM-149 image rights | Related decision | Decided, D20 | The footer line covers its "not affiliated" safeguard |

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan says | Recommended |
|---|---|---|---|
| Links | Reachable from the app | S-02: linked in footer and sign-up, state that price data is third party and prices are estimates | Follow the plan too; the text already says both |

## 6. Technical approach and subtasks

1. Static pages `/terms`, `/privacy`, `/takedown`; `/contact` redirects to `/takedown`. Text copied from the draft without the internal **[CHECK]** notes, the "(D20, D18)" reference and the status header; "[date of approval]" becomes 26 December 2026.
2. `Footer.tsx`: the draft's footer line and links to the three pages, keeping the build version.
3. Sign-up page: links to the terms and the privacy policy (links only, no new consent wording).
4. Breadcrumb names for the new pages; unit tests.

Small: about half a day.

## 7. Risks and open questions

1. The [CHECK] items (lawyer, free at launch, age, reply times, provider list) stay open until public launch. The owner has said so in the draft.
2. The mailbox contact@tcgdane.com must exist before launch.
3. The text promises that an image or logo can be removed quickly; no tool or written procedure for that exists yet (D20 safeguard).

## 8. Verdict

Ready to start. The text and address are provided, and the remaining questions are for public launch, not for the build.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-26
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- Which pages and addresses? → Static pages `/terms`, `/privacy` and `/takedown`, readable signed in or out; `/contact` redirects to `/takedown`.
- Which text? → The terms, privacy, and takedown and contact sections of `planning/legal/legal-text-draft.md`, wording unchanged. Leave out the file's status header and notes, every **[CHECK ...]** note and the "(D20, D18)" reference. "[date of approval]" becomes 26 December 2026. "See the Takedown page" links to `/takedown`, and contact@tcgdane.com is the contact shown.
- Footer → On every page, show the draft's footer line (the quoted sentence) and links to Terms, Privacy and Takedown, and keep the build version.
- Sign-up (S-02 asks for links there) → Links to the terms and the privacy policy on `/sign-up`; no checkbox and no new consent wording.
- Breadcrumbs and tests → Breadcrumb names for the new pages, and unit tests for the pages and links.

### Notes
- The approved privacy text names only the sign-in and password-reset cookies. The app also sets `currency` (1 year, `lib/currency.ts`) and `return-to` (1 hour, `lib/return-path.ts`) cookies and keeps recent searches in the browser's localStorage. Build the text as approved; add these to the lawyer review before public launch.
- The takedown text says an image or logo can be removed quickly. No tool or written procedure does that yet (D20 safeguard, "not yet done"; constitution, content removed on a valid request). It is not in this ticket's criteria; it needs its own ticket or procedure before public launch.
- Before public launch: contact@tcgdane.com must receive mail, and the owner settles the [CHECK] items.
- Section 2 still says Estimable and Testable wait for the text. The text has arrived, so both now pass.
- `planning/tcgdane-prd-v4.md` marks L13 as "Exists", which is not true of these pages until this ticket is done.
- `planning/legal/` is not committed yet; commit it with this ticket. Its status line "Not built yet" will need updating once the pages exist.

### Owner answers
- 2026-12-26: The owner started the work with "SCRUM-154 no test for QA, bases on planning\legal\legal-text-draft.md to implement".
- 2026-12-26: `planning/legal/legal-text-draft.md` states "Approved as is by the owner on 2026-12-26" and gives the contact and takedown address contact@tcgdane.com. It says the [CHECK] items stay open until a Vietnamese lawyer has read the text and the owner settles them before public launch.
