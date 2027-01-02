import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// The host installs from apps/web/package-lock.json, everything else from the root one (SCRUM-146).
// When this fails after a dependency change: npm run lock:web.
const root = path.join(__dirname, "..", "..", "..");
const json = (file: string) => JSON.parse(readFileSync(path.join(root, file), "utf8"));

describe("apps/web/package-lock.json", () => {
  const pkg = json("apps/web/package.json");
  const web = json("apps/web/package-lock.json").packages;
  const all = json("package-lock.json").packages;

  it("lists what package.json asks for", () => {
    expect(web[""].dependencies).toEqual(pkg.dependencies);
    expect(web[""].devDependencies).toEqual(pkg.devDependencies);
  });

  it("locks every package at a version the root lock file also has", () => {
    const tested = new Set(
      Object.entries<{ version?: string }>(all).map(([key, value]) => `${key.split("node_modules/").pop()}@${value.version}`),
    );
    const untested = Object.entries<{ version?: string }>(web)
      .filter(([key]) => key !== "")
      .map(([key, value]) => `${key.split("node_modules/").pop()}@${value.version}`)
      .filter((entry) => !tested.has(entry));
    expect(untested).toEqual([]);
  });

  it("gives each direct dependency the version the tests use", () => {
    for (const name of Object.keys({ ...pkg.dependencies, ...pkg.devDependencies })) {
      const used = all[`apps/web/node_modules/${name}`] ?? all[`node_modules/${name}`];
      expect(web[`node_modules/${name}`]?.version, name).toBe(used.version);
    }
  });
});
