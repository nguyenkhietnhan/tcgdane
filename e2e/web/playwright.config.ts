import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "./specs",
  testMatch: "**/*.spec.ts",
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: [["html", { open: "never" }], ["list"]],
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    // Run from the repository root so the workspace scripts resolve.
    cwd: path.resolve(__dirname, "../.."),
    command: isCI
      ? "npm run build -w @tcgdane/web && npm run start -w @tcgdane/web"
      : "npm run dev -w @tcgdane/web",
    url: baseURL,
    reuseExistingServer: !isCI,
    timeout: 240_000,
  },
});
