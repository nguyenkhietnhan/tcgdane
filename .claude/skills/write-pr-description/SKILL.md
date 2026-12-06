---
name: write-pr-description
description: Write a pull request description in English, in Markdown, ready to paste into the GitHub/GitLab website. Use when the user asks for a PR description, PR summary, or pull request text for the current branch.
---

# PR Description Writer

Write a pull request description for the current branch by comparing it with the base branch (default `main`).

## Steps

1. Determine the base branch: use the one the user names, otherwise `main`. If `main` does not exist locally, try `origin/main`.
2. Gather the changes with Bash. Use three-dot ranges so only this branch's work is included:
   - `git log <base>..HEAD --format="%h %s%n%b"` for the commits
   - `git diff <base>...HEAD -M --stat` for the changed files (`-M` detects renames)
   - `git diff <base>...HEAD -M` for the actual changes; read it, do not rely on commit titles alone
3. If there are no commits ahead of the base, say so and stop.
4. Ignore uncommitted working-tree changes unless the user asks for them; mention them in one line if present, so the user can commit first.
5. Write the description from what the diff really does. Verify claims against the diff. Do not invent tests, issues or behaviour.

## Output format

Output a single fenced block with the language `markdown` so the user can copy it in one click. Write in English, whatever language the user speaks. Use this template and drop any section that has nothing to say:

```markdown
## Summary
One to three sentences: what this PR does and why.

## Changes
- Grouped, outcome-focused bullets (not one bullet per commit)
- Name key files or modules in `backticks`
- Call out renames, deletions and moves explicitly

## Notes for reviewers
- What to look at first, design decisions, trade-offs, known gaps or follow-ups
- Anything suspicious found in the diff (e.g. broken links after a rename)

## Testing
- How it was verified, or "Documentation only, no code changes"

## Related
- Closes #123 (only if the user or a commit message names an issue)
```

## Rules

- Title: put a suggested PR title (imperative, under 70 characters) on a line above the code block, labelled `Title:`.
- Explain the why, not only the what. Keep it short enough to read in a minute.
- Do not paste the raw commit list or file list.
- No attribution lines, emojis or marketing language.
- After the block, add at most two lines outside it for anything the user should fix before opening the PR.
- Do not push, create the PR or run `gh pr create` unless the user asks.
