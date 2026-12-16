// Runs the script the release workflow runs (SCRUM-76): flags and COMMIT_MESSAGE to a tag.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const script = fileURLToPath(new URL("../../scripts/next-version.ts", import.meta.url));

function run(args: string[], message?: string): string {
  const env = { ...process.env };
  delete env.COMMIT_MESSAGE;
  if (message !== undefined) env.COMMIT_MESSAGE = message;
  const result = spawnSync(process.execPath, [script, ...args], {
    input: "v0.2.15\nv0.2.16\n",
    encoding: "utf8",
    env,
  });
  if (result.status !== 0) throw new Error(result.stderr);
  return result.stdout.trim();
}

const main = ["--branch", "main"];

describe("next-version on main", () => {
  it("raises the patch with no flag and no message", () => {
    expect(run(main)).toBe("v0.2.17");
  });

  it("takes the bump from the commit message", () => {
    expect(run(main, "release [bump:minor]\n\nbody")).toBe("v0.3.0");
    expect(run(main, "release [bump:major]")).toBe("v1.0.0");
  });

  it("prefers --bump, as in a run by hand", () => {
    expect(run([...main, "--bump", "minor"], "release [bump:major]")).toBe("v0.3.0");
  });

  it("never reads a message as a flag", () => {
    expect(run(main, "--bump")).toBe("v0.2.17");
  });
});

describe("next-version on dev", () => {
  it("ignores the marker", () => {
    expect(run(["--branch", "dev"], "release [bump:minor]")).toBe("v0.2.17-dev.1");
  });
});
