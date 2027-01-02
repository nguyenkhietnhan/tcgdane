import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";
const isCI = Boolean(process.env.CI);
// Tests that must run while nothing else does. See "alone" below.
const aloneSpecs = "**/*.alone.spec.ts";
// Set by the Regression workflow: the "alone" project then leaves the tickets' specs out (SCRUM-36).
// Anchored on this folder, so that a checkout below a folder named "tickets" loses nothing.
const aloneIgnore = process.env.E2E_REGRESSION_ONLY ? /[\\/]e2e[\\/]web[\\/]tickets[\\/]/ : [];

export default defineConfig({
  testMatch: "**/*.spec.ts",
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  // Locally the app is a development server that compiles as it goes; more workers make it time out (SCRUM-132).
  workers: isCI ? undefined : 2,
  reporter: [["html", { open: "never" }], ["list"]],
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    // Matches no test. Its teardown, "alone", runs after every project that depends on it has finished,
    // also when a test failed or only some files were selected.
    { name: "run-last-gate", testMatch: [], teardown: "alone" },
    // Tests written while building a ticket: tickets/<KEY>/*.spec.ts
    {
      name: "tickets",
      testDir: "./tickets",
      testIgnore: aloneSpecs,
      dependencies: ["run-last-gate"],
      use: { ...devices["Desktop Chrome"] },
    },
    // The regression suite, grouped by feature: regression/<feature>/*.spec.ts
    {
      name: "regression",
      testDir: "./regression",
      testIgnore: aloneSpecs,
      dependencies: ["run-last-gate"],
      use: { ...devices["Desktop Chrome"] },
    },
    // Tests that would be disturbed by other tests' data: one at a time, after everything else.
    {
      name: "alone",
      testDir: ".",
      testMatch: ["**/regression/**/*.alone.spec.ts", "**/tickets/**/*.alone.spec.ts"],
      testIgnore: aloneIgnore,
      workers: 1,
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    // Run from the repository root so the workspace scripts resolve.
    cwd: path.resolve(__dirname, "../.."),
    command: isCI
      ? "npm run build -w @tcgdane/web && npm run start -w @tcgdane/web"
      : `npm run dev -w @tcgdane/web${process.env.E2E_PORT ? ` -- -p ${process.env.E2E_PORT}` : ""}`,
    url: baseURL,
    // run-e2e.mjs picks a free port, so nothing is there to reuse; an explicit E2E_BASE_URL still reuses a running app.
    reuseExistingServer: !isCI && !process.env.E2E_PORT,
    timeout: 240_000,
  },
});
