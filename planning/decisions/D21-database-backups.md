# D21: Database backup copies off the host (SCRUM-160)

- **Status:** Approved by the owner on 2026-12-26

## Decision

- **How often:** weekly.
- **Where:** download the host's latest automatic PostgreSQL backup from the dashboard (**Sao lưu** > **Tải xuống**) into an encrypted folder on the owner's computer, outside the repository.
- **How long:** keep the last 8 weekly copies; delete older ones.
- **Restore test:** once, restore one off-host copy into the local Docker database and compare row counts (steps in `vibehost-deploy-steps.md` section 6). The owner runs it, since it needs a copy from the host.
- No scheduled job and no stored database password: that route needs outside database access switched on.

## Accepted risks

- Up to a week of collectors' changes can be lost if the host and its own backups fail together.
- Old copies keep the data of deleted accounts until they expire (8 weeks). The privacy text (SCRUM-154) must say so.
- A week with the computer off means a missed copy; take it at the next opportunity.

## When it starts

Once real people sign up, and before the domain is switched (constitution, line 113).
