import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// The Node version is written in several places, because the host, npm and CI each read their own (SCRUM-158).
const root = path.join(__dirname, "..", "..", "..");
const read = (file: string) => readFileSync(path.join(root, file), "utf8");
const major = (version: string) => version.trim().split(".")[0];

describe("Node version", () => {
  it("is the same major version everywhere it is declared", () => {
    const declared: Record<string, string> = {};
    for (const file of [".nvmrc", "apps/web/.nvmrc"]) declared[file] = major(read(file));
    for (const file of ["package.json", "apps/web/package.json", "e2e/web/package.json"]) {
      declared[file] = major(JSON.parse(read(file)).engines.node);
    }
    const workflows = readdirSync(path.join(root, ".github", "workflows"));
    for (const name of workflows) {
      const file = `.github/workflows/${name}`;
      const versions = [...read(file).matchAll(/node-version:\s*["']?([\w.]+)/g)];
      versions.forEach((match, i) => (declared[`${file} #${i + 1}`] = major(match[1])));
    }

    expect(Object.keys(declared).some((key) => key.startsWith(".github/"))).toBe(true);
    expect(declared).toEqual(Object.fromEntries(Object.keys(declared).map((key) => [key, "24"])));
  });
});
