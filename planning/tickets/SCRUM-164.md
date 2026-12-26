# SCRUM-164: [Privacy] Name the currency and return-to cookies and recent searches in the privacy policy

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-164
- **Story ID:** No matching story (follow-up of S-02 / SCRUM-154)
- **Analyzed:** 2026-12-26
- **Verdict:** Ready to start

## Changes since last analysis

Previous: 2026-12-26, Not ready. The owner approved the wording and the date on 2026-12-26 (section 9, Owner answers).

## 1. What the ticket asks for

Say in the privacy policy what else the app keeps in the browser: the `currency` cookie, the `return-to` cookie and the recent searches. Change the draft first, then the page.

## 2. User story analysis

A content change to an existing page (typed Improvement), not a new user story, so no story format or INVEST check. Who: a collector or guest reading `/privacy`. Why: a complete account of what is stored. Edge: the privacy date moves while the terms date stays.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | The policy names both cookies and the recent searches, with what each is for | Clear | |
| 2 | The owner approves the wording | Clear | Approved 2026-12-26 |
| 3 | The "Last updated" date changes | Clear | Privacy shows the approval date, 26 December 2026; the terms keep 26 December 2026 (two separate values) |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-154 pages | Jira link | Done | None |
| Owner's approval of the wording | Ticket | Given 2026-12-26 | None |

## 5. Conflicts between Jira, sprint plan and PRD

None found.

## 6. Technical approach and subtasks

Facts from the code: `currency` lasts one year and is also saved on the profile when signed in (`app/currency-actions.ts`, `lib/currency.ts`); `return-to` lasts up to one hour and is set at sign-up with a return path (`lib/return-path.ts`, `app/sign-up/actions.ts`); recent searches are the latest 10 in localStorage (`lib/search/recent.ts`).

Approved wording: the one in section 9, "Needs owner" question 1 (Sign-in session edit, three new items after it, "Your collection" without the currency choice).

Then: the draft, `apps/web/src/app/privacy/page.tsx`, a separate privacy date in `lib/site.ts`, and the unit test. Under an hour.

## 7. Risks and open questions

None open.

## 8. Verdict

Ready to start. The owner approved the wording and the date.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-26
- **Round:** 2

### Defects
- None

### Needs owner
None. Both round 1 questions are answered (see Owner answers).

### Auto-accepted
- Approved wording (round 1, question 1; section 6 points here), for "What we collect" in the privacy policy:
   - In **Your collection**, end the sentence at "... and watched cards you enter." (the currency choice moves to its own item).
   - **Sign-in session:** a cookie that keeps you signed in, and a short-lived cookie during password reset. If you use Google sign-in, another short-lived cookie is used while you sign in. We do not store your IP address or browser details in the session.
   - **Currency choice:** the currency you pick (USD or VND) is kept in a cookie in your browser for up to one year. If you are signed in, it is also saved with your account.
   - **Return page:** if a page asks you to sign in and you create an account with email, a cookie remembers that page for up to one hour, so we can take you back after you verify your email in the same browser.
   - **Recent searches:** your latest 10 searches are saved in your browser so we can show them again. They are not saved with your account, and they stay there until you choose Clear in the search box or clear your browser data.

   The three new items go after "Sign-in session".
- Which date does each page show? → The privacy policy gets its own date constant in `apps/web/src/lib/site.ts`, set to 26 December 2026 (the approval date, round 1 question 2). The terms keep 26 December 2026.
- Where is the text changed? → First `planning/legal/legal-text-draft.md` (with a line in its status header giving the date the new privacy wording was approved), then `apps/web/src/app/privacy/page.tsx`.
- How is it tested? → `apps/web/tests/legal-pages.test.tsx` checks that the privacy page names the `currency` and return-page cookies and the recent searches, and that each page shows its own date. No QA test cases or browser tests (the owner started the ticket with "no test for QA").

### Notes
- The code bears out section 6: `currency` lasts one year and is saved on the profile when signed in; `return-to` lasts one hour, is set only by email sign-up with a valid return path, and is deleted on verification or sign-in; recent searches are the latest 10 in localStorage, with a Clear button.
- Two points section 6 missed, both handled in question 1: the current "Your collection" item already mentions the currency choice; and Google sign-in sets a signed `state` cookie for 5 minutes (Better Auth, `node_modules/better-auth/dist/state.mjs`, with the database state strategy used here), which the ticket does not name.
- Cookies that the analytics vendor or Cloudflare may add at deploy are not covered; they belong with the draft's open [CHECK] items.
- SCRUM-154 (linked) is Done in Jira. SCRUM-164 has no comments.

### Owner answers
- 2026-12-26, to the wording and date as presented in chat: "approve the wording and date, continue". This approves the wording of question 1 in full and the date of question 2.
