// Runs Playwright on a free port, so a stale dev server on 3000 (or any other port) cannot break a run.
// Local only: CI, or a set E2E_BASE_URL, keeps its own address. Pass Playwright flags after the command.
import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";

function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once("error", reject);
    server.listen(0, () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

const env = { ...process.env };
if (!env.CI && !env.E2E_BASE_URL) {
  const port = await freePort();
  env.E2E_BASE_URL = `http://localhost:${port}`;
  env.E2E_PORT = String(port);
  // Its own build folder (git-ignored, listed in tsconfig.json), because Next locks ".next" while another dev server uses it.
  env.NEXT_DIST_DIR = ".next-e2e";
  console.log(`e2e: starting the app on a free port, ${env.E2E_BASE_URL}`);
}

const child = spawn("npx", ["playwright", "test", ...process.argv.slice(2)], {
  stdio: "inherit",
  env,
  shell: true,
});
child.on("exit", (code) => {
  if (env.NEXT_DIST_DIR) {
    fs.rmSync(path.resolve(import.meta.dirname, "../../apps/web", env.NEXT_DIST_DIR), { recursive: true, force: true });
  }
  process.exit(code ?? 1);
});
