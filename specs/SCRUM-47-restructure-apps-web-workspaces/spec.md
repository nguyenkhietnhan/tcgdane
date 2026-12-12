# Feature Specification: Restructure the repository into apps/web and npm workspaces

**Feature Branch**: `tickets/SCRUM-47`

**Created**: 2026-12-12

**Status**: Draft

**Input**: User description: "SCRUM-47: As the owner, I want the web app in its own `apps/web` folder, so that a mobile app and separate test projects can be added later without another reshuffle." Analysis and agreed decisions: `planning/tickets/SCRUM-47.md` (section 9). Plan: `planning/repo-restructure-plan.md` (sections 2 and 3).

## Clarifications

### Session 2026-12-12

- Q: Should the repo load a root-level `.env.local`, or only document the copy step? → A: Only document it. After the move the developer copies `.env.local` into `apps/web/`; `.env.example` moves with the app. No fallback code (simplest; app behaviour unchanged).
- Q: Is a failing Vercel preview acceptable until the Root Directory setting changes? → A: Yes. The owner changes the setting just before merging (ticket notes); the preview is then re-run and checked with `scripts/check-preview.sh`. The `checks` and `database` CI jobs do not depend on Vercel and must be green on their own. This is a manual task listed in the PR.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Work from the repository root as before (Priority: P1)

The owner clones the repository, installs dependencies once at the root, and runs the same commands as today (`npm ci`, `npm run dev`, `build`, `lint`, `typecheck`, `test`). The web app lives in `apps/web/`; shared folders (`.github`, `.claude`, `.specify`, `specs`, `supabase`, `planning`, `scripts`) stay at the root.

**Why this priority**: Everything else depends on the app moving without breaking the daily workflow.

**Independent Test**: On a clean checkout run each command from the root; all succeed, and the app opens at `/` and `/sign-up` with the same behaviour as before.

**Acceptance Scenarios**:

1. **Given** a clean checkout, **When** the owner runs `npm ci` and then lint, type check, tests and build from the root, **Then** all pass.
2. **Given** the app is running from the root, **When** the owner opens `/` and `/sign-up`, **Then** the pages behave exactly as before the move.
3. **Given** the moved files, **When** the owner runs `git log --follow` on one of them, **Then** its earlier history is shown.
4. **Given** the database commands in `CLAUDE.md`, **When** run from the root, **Then** they still work.

---

### User Story 2 - Automatic checks keep protecting the code (Priority: P1)

Pull requests and pushes to `main` still run the `checks` and `database` jobs under the same names, and the ESLint hook still lints files written under `apps/web`.

**Why this priority**: A restructure that silently disables linting or breaks required checks makes later work unsafe.

**Independent Test**: Open the pull request and watch CI; write a deliberate lint error into a file under `apps/web/src` and confirm it is blocked.

**Acceptance Scenarios**:

1. **Given** the pull request, **When** CI runs, **Then** jobs named `checks` and `database` pass.
2. **Given** a deliberate lint error in a file under `apps/web`, **When** Claude writes it, **Then** the hook blocks with the ESLint output.
3. **Given** tests that read files outside the app (such as `backlog-sync.test.ts`), **When** tests run, **Then** they find those files and pass.

---

### User Story 3 - Docs describe the new layout (Priority: P2)

A reader of `CLAUDE.md`, `README.md` and the other docs sees the new folder layout and commands, with no references to old paths. App-specific rules live in `apps/web/CLAUDE.md`; `AGENTS.md` stays at the root as a short file pointing to the app.

**Why this priority**: Stale docs mislead the owner and the AI agents that read them.

**Independent Test**: Search the docs (excluding `specs/` history) for the old paths; none are found.

**Acceptance Scenarios**:

1. **Given** the updated docs, **When** searching for old root paths such as `src/` and `tests/`, **Then** no current doc refers to them.
2. **Given** the root `CLAUDE.md`, **When** read, **Then** it holds general rules and a map of folders, and points to `apps/web/CLAUDE.md` for app rules.

---

### User Story 4 - Deploys keep working (Priority: P2)

The hosting project builds the app from `apps/web`: the pull request preview builds, and `main` deploys after the merge. The owner changes the hosting setting by hand just before merging.

**Why this priority**: Without it production stops deploying, but it is a manual step outside the repository.

**Independent Test**: After the owner sets the Root Directory, the preview deploys (`scripts/check-preview.sh <PR>`); after merge, the `main` deploy succeeds.

**Acceptance Scenarios**:

1. **Given** Root Directory is `apps/web`, **When** the preview builds, **Then** it succeeds.
2. **Given** the merge, **When** `main` deploys, **Then** it succeeds.

---

### Edge Cases

- The local `.env.local` is not committed; after the move the app expects it in `apps/web/`, so the developer copies it there. The repo only documents the copy step; it adds no fallback.
- Generated files (`.next`, `next-env.d.ts`, `tsconfig.tsbuildinfo`) are not moved; they regenerate at the new location.
- Next.js may warn that it picked the wrong workspace root; the setting is added only if the warning appears.
- The lockfile is regenerated once at the root without changing any dependency versions.
- Until the hosting setting is changed, the pull request preview cannot build. This is accepted: the owner changes the setting just before merging and the preview is re-checked then.
- Docs in `specs/` are history and keep their old paths.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The web app, its unit tests and its configuration MUST live in `apps/web/`, moved so that file history is kept.
- **FR-002**: `.github`, `.claude`, `.specify`, `specs`, `supabase`, `planning` and `scripts` MUST stay at the repository root.
- **FR-003**: The repository MUST be an npm workspace, and every command in `CLAUDE.md` (`npm ci`, `dev`, `build`, `lint`, `typecheck`, `test`) MUST work from the root with the same name.
- **FR-004**: The database commands MUST keep working from the root.
- **FR-005**: The ESLint hook MUST lint JS/TS files under `apps/web` and block on errors.
- **FR-006**: Tests that read files outside the app MUST find them at their new relative paths.
- **FR-007**: CI MUST keep the job names `checks` and `database`, and both MUST pass; the database job MUST work from the root.
- **FR-008**: The hosting project's Root Directory MUST be set to `apps/web` by the owner, keeping source files outside the root directory included; this is a manual step done just before merging.
- **FR-009**: `CLAUDE.md`, `README.md` and the other current docs MUST describe the new layout and commands, with no references to old paths.
- **FR-010**: `apps/web/CLAUDE.md` MUST hold the app-specific rules; root `AGENTS.md` MUST remain a short file with a pointer to the app's Next.js guide.
- **FR-011**: App behaviour MUST NOT change, and no dependency versions change.

### Key Entities

- **Workspace root**: holds shared tooling, CI, planning and database, and forwards commands to the app.
- **Web app (`apps/web`)**: the Next.js app with its tests and configuration, identified as one workspace package.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of the commands listed in `CLAUDE.md` succeed from a clean checkout at the root.
- **SC-002**: Both required CI jobs pass on the pull request, with unchanged names.
- **SC-003**: A deliberate lint error under `apps/web` is blocked in 1 of 1 trial.
- **SC-004**: A search for old paths in current docs returns 0 matches (excluding `specs/` history).
- **SC-005**: The test suite has the same tests and results as before the move.
- **SC-006**: After the owner's hosting change, the preview and the `main` deploy both succeed.

## Assumptions

- Plain npm workspaces; no task runner (decided in the plan).
- Vitest tests stay inside the app (decided in the plan).
- `AGENTS.md` stays at the root as a short file (decided in the plan).
- No other ticket branch is in progress; SCRUM-18 is merged.
- The e2e project (SCRUM-48) is out of scope; the workspace patterns already allow `e2e/*`.
- The hosting setting is changed only by the owner and is a manual task.
