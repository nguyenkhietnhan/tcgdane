# Quickstart: validating SCRUM-18

## Checks that need no Supabase

```text
npm ci
npm run lint && npm run typecheck && npm test
```

Expected: all pass. Tests cover the password and email rules, the error mapping, the form states, the environment helper and the top bar link.

## Database (CI job `database`, or locally with Docker)

```text
npx supabase db reset
npx supabase test db
```

Expected: the sign-up test passes (Main created once; unverified writes refused; verified writes work; another user's data untouched) and the existing tests still pass.

## End to end (local Supabase with Docker, or a hosted project)

1. Copy the two public variables from `.env.example` into `.env.local`; run `npm run dev`.
2. Open `/sign-up`, register a new email: "check your email" appears; the verification mail is in the local mail viewer.
3. Register the same email after verifying: "already in use".
4. Try a 5-character password: weak-password error.
5. Open the link: home page with a confirmation. Open it again: expired or used message.
6. Resend twice within a minute: the second is refused with a wait message.
7. Check the account has one portfolio "Main".

Hosted-project settings are listed in [research.md](research.md) R7.
