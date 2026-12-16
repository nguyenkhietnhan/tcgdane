# Research

## How the commit message reaches the script

- **Decision**: the workflow sets `COMMIT_MESSAGE="$(git log -1 --format=%B HEAD)"` for the script; the function reads its first line.
- **Why**: an environment variable is never parsed as shell or as a script argument (a message equal to `--bump` cannot become a flag). `%B` keeps the real first line; `%s` would join a wrapped first paragraph into one.
- **Rejected**: `${{ github.event.head_commit.message }}` inside the script text (injection); a `--message` argument (flag confusion).

## Which bump wins

- **Decision**: `--bump` when given, else the marker in `COMMIT_MESSAGE`, else patch. A push passes no `--bump`; a run by hand passes it and no message.

## How the skill marks the merge

- **Decision**: `gh pr merge <n> --merge --subject "Regression <V>: release to main [bump:x]"`. A patch keeps the default subject.

## How the skill knows the expected tag

- **Decision**: the workflow's own script: `git tag --list 'v*' | node apps/web/scripts/next-version.ts --branch main --bump <bump>`, run before the confirmation and saved in the state file.
- **Why**: one numbering rule in one place.

## How the skill asks

- **Decision**: the `AskUserQuestion` tool, so the run waits without ending its turn; without that tool, ask in text and stop, and the state file resumes the run.

## A declined run

- **Decision**: the saved bump is discarded, so the next run takes the bump from its own argument. Any other resumed run keeps the saved bump.
