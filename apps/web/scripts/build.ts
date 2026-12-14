// Production build with the build version (SCRUM-67). Resolves the tag on the built commit,
// exposes it as NEXT_PUBLIC_APP_VERSION and runs `next build`. A failed lookup never fails the build.
import { spawnSync } from "node:child_process";
import { resolveAppVersion } from "../src/lib/release/app-version.ts";

const { VERCEL_GIT_COMMIT_SHA, VERCEL_GIT_REPO_OWNER, VERCEL_GIT_REPO_SLUG, GITHUB_TOKEN } = process.env;

const version = await resolveAppVersion({
  sha: VERCEL_GIT_COMMIT_SHA,
  repo: VERCEL_GIT_REPO_OWNER && VERCEL_GIT_REPO_SLUG ? `${VERCEL_GIT_REPO_OWNER}/${VERCEL_GIT_REPO_SLUG}` : undefined,
  token: GITHUB_TOKEN,
});
console.log(`Build version: ${version || "(none, local build)"}`);

const result = spawnSync("next", ["build", ...process.argv.slice(2)], {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, NEXT_PUBLIC_APP_VERSION: version },
});
process.exit(result.status ?? 1);
