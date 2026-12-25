// Writes apps/web/package-lock.json (SCRUM-146). The web host builds apps/web on its own, so it
// never sees the root lock file. This seeds npm with the root lock, so the versions are the tested
// ones. Run after any dependency change: npm run lock:web. npm workspaces ignore the file.

import { execSync } from "node:child_process";
import { copyFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const web = path.join(import.meta.dirname, "..");
const root = path.join(web, "..", "..");
const work = mkdtempSync(path.join(tmpdir(), "web-lock-"));
try {
  copyFileSync(path.join(web, "package.json"), path.join(work, "package.json"));
  copyFileSync(path.join(root, "package-lock.json"), path.join(work, "package-lock.json"));
  execSync("npm install --package-lock-only --ignore-scripts --no-audit --no-fund", { cwd: work, stdio: "inherit" });
  copyFileSync(path.join(work, "package-lock.json"), path.join(web, "package-lock.json"));
} finally {
  rmSync(work, { recursive: true, force: true });
}
