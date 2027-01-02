# Research

- **Decision**: `.nvmrc` containing `24`, root and `apps/web`.
- **Rationale**: the host ignored `engines` `24.x` (build log of the SCRUM-145 dry run); the ticket names `.nvmrc` as the other option. Which folder it reads is unknown.
- **Alternatives**: change `engines` to `>=24` (loosens the requirement, not asked); `.node-version` (not named by the ticket).
- **Unverified**: no public documentation says the host reads `.nvmrc`; only a redeploy shows it.
