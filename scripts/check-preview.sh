#!/usr/bin/env bash
# Checks the Vercel preview of a pull request: HTTP 200 and the page shows the site title.
# Usage: scripts/check-preview.sh [PR number]   (default: the PR of the current branch)
# Needs: gh (logged in), curl, and VERCEL_AUTOMATION_BYPASS_SECRET in .env.local (repository root or apps/web) or the environment.
set -euo pipefail
cd "$(dirname "$0")/.."

for env_file in .env.local apps/web/.env.local; do
  if [ -z "${VERCEL_AUTOMATION_BYPASS_SECRET:-}" ] && [ -f "$env_file" ]; then
    VERCEL_AUTOMATION_BYPASS_SECRET=$(grep -E '^VERCEL_AUTOMATION_BYPASS_SECRET=' "$env_file" | head -1 | cut -d= -f2- | tr -d '\r')
  fi
done
: "${VERCEL_AUTOMATION_BYPASS_SECRET:?Set VERCEL_AUTOMATION_BYPASS_SECRET in .env.local}"

pr="${1:-}"
url=$(gh pr view $pr --json comments --jq '[.comments[] | select(.author.login | test("vercel"))] | last | .body' \
  | grep -oE 'https://[a-z0-9-]+\.vercel\.app' | head -1 || true)
[ -n "$url" ] || { echo "No Vercel preview link found on the PR"; exit 1; }
echo "Preview: $url"

body=$(mktemp); trap 'rm -f "$body"' EXIT
code=$(curl -s -L -o "$body" -w '%{http_code}' -H "x-vercel-protection-bypass: $VERCEL_AUTOMATION_BYPASS_SECRET" "$url")
echo "HTTP $code"
[ "$code" = "200" ] || { echo "FAIL: expected 200"; exit 1; }
grep -q '<title>TCG Dane</title>' "$body" || { echo "FAIL: title 'TCG Dane' not found"; exit 1; }
echo "OK: preview loads and shows TCG Dane"
