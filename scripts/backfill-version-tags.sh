#!/usr/bin/env bash
# Historical version tags (SCRUM-67). DRY RUN ONLY: prints the commands, creates and pushes nothing.
# Review the output, then run the commands yourself (for example: bash scripts/backfill-version-tags.sh | grep '^git' | bash).
# Stable tags are annotated tags on the merges into main; pre-release tags are on the merges into dev.
set -euo pipefail

STABLE='v0.1.0 432a363
v0.1.1 20c1505
v0.1.2 d6adf02
v0.1.3 d786b87
v0.1.4 f500f22
v0.1.5 717a705
v0.1.6 ba5f3be
v0.1.7 a0d2e9d
v0.1.8 df61cf8
v0.1.9 93e4beb
v0.1.10 d640ddd
v0.1.11 bd6e019
v0.1.12 5373abc
v0.1.13 2e6db0b
v0.1.14 45368b5
v0.1.15 7db6f2d
v0.1.16 15e5f33
v0.1.17 e8c66e1
v0.1.18 466d40e
v0.1.19 dd479de
v0.1.20 a5b8fc7
v0.2.0 7d06a72
v0.2.1 8477aaf
v0.2.2 e5c6caf
v0.2.3 290a42e
v0.2.4 ae7a3c4
v0.2.5 1cf6186
v0.2.6 a06b294
v0.2.7 611e4e2
v0.2.8 7813602
v0.2.9 8833f86
v0.2.10 d52bc13
v0.2.11 d0b4e98
v0.2.12 f52d07b
v0.2.13 847fd1f
v0.2.14 3ab0e73'

PRERELEASE='v0.2.0-dev.1 9d5c823
v0.2.0-dev.2 698c766
v0.2.0-dev.3 bd51017
v0.2.1-dev.1 d0b620a
v0.2.2-dev.1 fc5561b
v0.2.3-dev.1 1e6d426
v0.2.4-dev.1 2840603
v0.2.5-dev.1 e3ae936
v0.2.6-dev.1 cdd6b62
v0.2.6-dev.2 cd0d17a
v0.2.7-dev.1 8a0b171
v0.2.7-dev.2 1f45fb4
v0.2.8-dev.1 7ceb42c
v0.2.9-dev.1 0ebc2ce
v0.2.10-dev.1 e2e5a5c
v0.2.11-dev.1 4d2d175
v0.2.12-dev.1 3f60a1e
v0.2.13-dev.1 07ce0cc
v0.2.14-dev.1 cb6fe9e'

fail=0
count_stable=0
count_pre=0

print_tags() {
  local kind="$1" list="$2" tag commit
  while read -r tag commit; do
    [ -z "$tag" ] && continue
    if ! git cat-file -e "$commit^{commit}" 2>/dev/null; then
      echo "# MISSING commit $commit for $tag" >&2
      fail=1
      continue
    fi
    full=$(git rev-parse "$commit^{commit}")
    echo "git tag -a $tag $full -m \"Build $tag\""
    echo "git push origin refs/tags/$tag"
    if [ "$kind" = stable ]; then count_stable=$((count_stable + 1)); else count_pre=$((count_pre + 1)); fi
  done <<< "$list"
}

echo "# Dry run: nothing below has been executed."
print_tags stable "$STABLE"
print_tags pre "$PRERELEASE"
echo "# $count_stable stable and $count_pre pre-release tags (expected 36 and 19)." >&2
if [ "$fail" -ne 0 ] || [ "$count_stable" -ne 36 ] || [ "$count_pre" -ne 19 ]; then
  echo "# Problem found; do not push." >&2
  exit 1
fi
