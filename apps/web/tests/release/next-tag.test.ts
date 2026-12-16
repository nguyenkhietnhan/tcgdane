import { describe, expect, it } from "vitest";
import { bumpFromMessage, latestStable, nextTag } from "../../src/lib/release/next-tag";

const tags = ["v0.2.9", "v0.2.14", "v0.2.10", "v0.2.15-dev.1", "v0.2.15-dev.2", "v0.2.15-dev.3"];

describe("nextTag on main", () => {
  it("bumps the patch of the highest stable tag, ignoring pre-releases", () => {
    expect(nextTag({ tags, branch: "main" })).toBe("v0.2.15");
  });

  it("compares numbers, not text (0.2.14 is above 0.2.9)", () => {
    expect(latestStable(["v0.2.9", "v0.2.14"])).toEqual([0, 2, 14]);
  });

  it("minor bump resets the patch", () => {
    expect(nextTag({ tags: ["v0.2.15"], branch: "main", bump: "minor" })).toBe("v0.3.0");
  });

  it("major bump resets minor and patch", () => {
    expect(nextTag({ tags: ["v0.2.15"], branch: "main", bump: "major" })).toBe("v1.0.0");
  });

  it("a pre-release is never the base", () => {
    expect(nextTag({ tags: ["v0.2.14", "v0.9.9-dev.4"], branch: "main" })).toBe("v0.2.15");
  });
});

describe("nextTag on dev", () => {
  it("starts at dev.1 for the next patch", () => {
    expect(nextTag({ tags: ["v0.2.14"], branch: "dev" })).toBe("v0.2.15-dev.1");
  });

  it("counts existing dev tags of the same version", () => {
    expect(nextTag({ tags, branch: "dev" })).toBe("v0.2.15-dev.4");
  });

  it("restarts after a stable release", () => {
    expect(nextTag({ tags: [...tags, "v0.2.15"], branch: "dev" })).toBe("v0.2.16-dev.1");
  });

  it("uses the new base after a minor bump", () => {
    expect(nextTag({ tags: ["v0.2.15", "v0.3.0"], branch: "dev" })).toBe("v0.3.1-dev.1");
  });

  it("ignores the bump input", () => {
    expect(nextTag({ tags: ["v0.3.0"], branch: "dev", bump: "minor" })).toBe("v0.3.1-dev.1");
  });
});

describe("no stable tag", () => {
  it("throws instead of inventing a number", () => {
    expect(() => nextTag({ tags: ["v0.2.15-dev.1"], branch: "dev" })).toThrow(/No stable tag/);
    expect(() => nextTag({ tags: [], branch: "main" })).toThrow(/No stable tag/);
  });
});

describe("bumpFromMessage", () => {
  it.each([
    ["Regression 0.2.17: release to main [bump:minor]", "minor"],
    ["release [bump:major]", "major"],
    ["release [bump:minor]   ", "minor"],
    ["release [bump:minor]\r\n\r\nbody", "minor"],
    ["release [bump:major]\nbody [bump:minor]", "major"],
    ["Merge pull request #60 from owner/regression-0.2.17", "patch"],
    ["release\n\n[bump:minor]", "patch"],
    ["release\nsecond line [bump:major]", "patch"],
    ["add the [bump:minor] marker", "patch"],
    ["release [bump:patch]", "patch"],
    ["release [bump:huge]", "patch"],
    ["release [BUMP:MINOR]", "patch"],
    ["", "patch"],
  ])("reads %j as %s", (message, bump) => {
    expect(bumpFromMessage(message)).toBe(bump);
  });
});
