# Quickstart: SCRUM-50

From the repository root (Node.js 24):

```bash
npm test -- tests/sign-up-actions.test.ts tests/sign-in-actions.test.ts tests/confirm-route.test.ts
npm run lint
npm run typecheck
```

Expected: all pass. The new tests show the cookie is deleted on a successful sign-up with no or an invalid `next`, and on a successful sign-in, and is kept on failures.
