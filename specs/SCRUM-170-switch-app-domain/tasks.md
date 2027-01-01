# Tasks: Switch app.tcgdane.com to Vibe Host and measure

## Switch (dashboards)

- [x] T001 Record the current `app` record in Cloudflare (rollback) and check the zone's other records
- [x] T002 Add `app.tcgdane.com` as a domain of the host website
- [x] T003 Set `APP_URL` and `AUTH_URL` to `https://app.tcgdane.com` and redeploy
- [x] T004 Check the Cloudflare header rule covers `app.tcgdane.com` (filter only; never reveal the secret)
- [x] T005 Point `app` at the host (DNS only), wait for the certificate, turn the proxy on

## Checks

- [ ] T006 Step 4 page checks on `app.tcgdane.com`, `tcgdane.com` redirect, website log
- [ ] T007 Owner: sign up with email, open the link, sign in
- [x] T008 Time the four pages and check 360px

## Repository

- [x] T009 Write `planning/acceptance/2027-01-01-host-switch.md`
- [x] T010 Fix the ticket name in `planning/vibehost-switch-steps.md`
- [ ] T011 Remove `test.tcgdane.com` after every check passes
