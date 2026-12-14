# Quickstart: SCRUM-51

Run from the repository root (Node.js 24).

1. `npm test -- tests/browse/set-metadata.test.ts`: found, unknown and failing lookup give the expected titles.
2. `npm run lint`, `npm run typecheck`, `npm test`.
3. `npm run build`: confirms `generateMetadata` is accepted under `cacheComponents`.
4. Manual check (needs a catalog in the local database): `npm run dev`, open `/sets`, open a set; the tab reads "<Set name> | TCG Dane". Open `/sets/no-such-set`; the not-found page shows and the tab reads "Set | TCG Dane".
5. Browser tests: `npm run e2e` (the spec for this ticket is added in the pipeline).
