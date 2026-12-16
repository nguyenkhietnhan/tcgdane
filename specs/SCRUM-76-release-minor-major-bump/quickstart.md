# Quickstart: check the release bump

```bash
npm test -- tests/release
```

From the repository root, with tags fetched (the highest stable tag is `vX.Y.Z`):

```bash
git tag --list 'v*' | COMMIT_MESSAGE='release [bump:minor]' node apps/web/scripts/next-version.ts --branch main   # vX.(Y+1).0
git tag --list 'v*' | COMMIT_MESSAGE='release' node apps/web/scripts/next-version.ts --branch main                # vX.Y.(Z+1)
git tag --list 'v*' | node apps/web/scripts/next-version.ts --branch main --bump major                            # v(X+1).0.0
```

The live check is the next sprint-end regression ([contract](contracts/release-bump.md)): one new stable tag on `main`, then `-dev.1` of the following patch on `dev`.
