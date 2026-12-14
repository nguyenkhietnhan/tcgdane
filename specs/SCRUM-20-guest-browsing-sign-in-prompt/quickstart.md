# Quickstart: validate SCRUM-20

1. `npm run lint && npm run typecheck && npm test` from the repository root.
2. `npm run dev`; signed out, open `/portfolio`: the prompt shows; Sign in leads to `/sign-in?next=%2Fportfolio`.
3. Sign in with a verified account: you land on `/portfolio`.
4. Open `/sign-in?next=//example.com` signed out and sign in: you land on `/portfolio`.
5. `npm run e2e` (first run `npx playwright install chromium`) for the browser tests.
