# Implementation Plan: Switch app.tcgdane.com to Vibe Host and measure

**Branch**: `tickets/SCRUM-170` | **Date**: 2027-01-01 | **Spec**: [spec.md](./spec.md)

## Summary

Operations only: no application code, database or dependency change. The dashboard steps of `planning/vibehost-switch-steps.md` (5 and 6) are done with Claude in Chrome in the owner's signed-in browser (authorised 2027-01-01). The repository gets the measurement record and one guide fix.

## Technical Context

- Host: Vibe Host panel (app.vibehost.one), website `tcgdane`. DNS and proxy: Cloudflare, zone tcgdane.com.
- Fallback: Vercel app, `CNAME app -> 289ea5820f5b1c9a.vercel-dns-017.com`, DNS only, TTL 300.
- Checks: curl from this computer (Vietnam), Chrome, Playwright's Chromium for the 360px viewport.

## Constitution Check

No code, data or secret enters the repository; no user data is moved or deleted; the fallback stays. Pass.

## Research

- Certificate before proxy (as in step 4 on test.tcgdane.com): point the record DNS only, wait for the host certificate, then proxy. Alternative (proxy at once) risks Cloudflare 526 errors under Full (strict).
