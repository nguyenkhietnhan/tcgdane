# Research

- **Decision**: use `appUrl()` for redirect targets.
- **Rationale**: it is already required and is what the emailed links and the sign-in library use.
- **Rejected**: trusting `X-Forwarded-Host` / `Host` (a request could choose the target); relative `Location` headers (`NextResponse.redirect` needs an absolute address).
