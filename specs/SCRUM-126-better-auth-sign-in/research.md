# Research (from better-auth 1.7 source)
- `oauth2/link-account.mjs`: implicit linking needs the local email verified (`requireLocalEmailVerified`), hence the `mapProfileToUser` step, which runs before it.
- `api/routes/sign-up.mjs`: with verification required, a used email gets a synthetic success.
- `api/routes/email-verification.mjs`: the token is a signed JWT; an already verified user gets no session.
- `api/routes/password.mjs`: reset tokens are stored and consumed once; sign-in reports "not verified" only after a correct password.
