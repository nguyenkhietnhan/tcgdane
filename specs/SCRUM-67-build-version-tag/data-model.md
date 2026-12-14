# Data Model: Automatic build version tag

No database change. The entities are git objects:

- **Stable tag**: `vMAJOR.MINOR.PATCH`, annotated, on a commit of `main`; has one GitHub Release (`--latest`).
- **Pre-release tag**: `vMAJOR.MINOR.PATCH-dev.N`, N >= 1, annotated, on a commit of `dev`; no Release. For a target `v<t>`, N is the count of existing `v<t>-dev.*` tags plus one.
- **Build version**: the tag name without the leading `v` when the built commit has a tag, otherwise the 7-character commit SHA, otherwise empty (local). Shown in the footer; sent as the Sentry `release`.

Rules: pre-release tags never count as the base; at most one tag of each kind per commit for pushes.
