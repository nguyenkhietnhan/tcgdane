# Check

1. `npm run db:up`, `npm run dev`. Sign up, open the link in http://localhost:8025.
2. Sign out, open `/sign-up?error=link`, send a new link to the same address.
3. The inbox gets "You are already verified" with a `/sign-in` link.
4. Automated: `npm test`, `npm run test:accounts`.
