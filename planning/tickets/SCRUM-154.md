# SCRUM-154: [Legal] Add terms, privacy and takedown contact pages (launch feature L13)

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-154
- **Story ID:** S-02 "Privacy policy and terms" (sprint plan), L13 (PRD v3)
- **Analyzed:** 2026-12-26
- **Verdict:** Not ready (waiting for the owner's text)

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
| 2 | A takedown contact is shown | Clear | |
| 3 | Legal text and contact are the ones the owner provides | Clear | Neither is in the repository |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| Terms and privacy text | Ticket | Not provided | Blocks completion |
| Takedown contact address | Ticket | Not provided | Blocks completion |
| SCRUM-149 image rights | Related decision | Waiting for owner | May change what the terms say |

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan says | Recommended |
|---|---|---|---|
| Links | Reachable from the app | S-02: linked in footer and sign-up, state that price data is third party and prices are estimates | Follow the plan too |

## 6. Technical approach and subtasks

Static pages `/terms`, `/privacy`, `/takedown` (`/contact` redirecting to it), links in `Footer.tsx` and the sign-up form, a unit test and a browser test. Small: about half a day once the text exists.

## 7. Risks and open questions

1. What is the terms and privacy text? Owner, or should a plain-language draft be written for the owner to check? A draft is not legal advice.
2. Which contact address is published?
3. The repository and the site are public, so the address will be public.

## 8. Verdict

Not ready. Needed: the two texts (or approval to draft them for review) and the contact address. The automatic gate was not run, since criterion 3 can only be met with the owner's text.
