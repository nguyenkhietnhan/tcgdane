import { describe, expect, it } from "vitest";
import { pickTag, resolveAppVersion } from "../../src/lib/release/app-version";

const SHA = "abcdef1234567890abcdef1234567890abcdef12";

function fakeFetch(tags: { name: string; sha: string }[], ok = true) {
  return async () => ({
    ok,
    json: async () => tags.map((t) => ({ name: t.name, commit: { sha: t.sha } })),
  });
}

describe("resolveAppVersion", () => {
  it("returns the stable tag of the built commit without the v", async () => {
    const version = await resolveAppVersion({
      sha: SHA,
      repo: "o/r",
      fetch: fakeFetch([{ name: "v0.2.15", sha: SHA }, { name: "v0.2.14", sha: "other" }]),
    });
    expect(version).toBe("0.2.15");
  });

  it("returns the highest dev tag when there is no stable one", async () => {
    const version = await resolveAppVersion({
      sha: SHA,
      repo: "o/r",
      fetch: fakeFetch([
        { name: "v0.2.16-dev.2", sha: SHA },
        { name: "v0.2.16-dev.10", sha: SHA },
      ]),
    });
    expect(version).toBe("0.2.16-dev.10");
  });

  it("falls back to the short SHA when no tag matches", async () => {
    const version = await resolveAppVersion({ sha: SHA, repo: "o/r", fetch: fakeFetch([]) });
    expect(version).toBe("abcdef1");
  });

  it("falls back to the short SHA on a network error", async () => {
    const version = await resolveAppVersion({
      sha: SHA,
      repo: "o/r",
      fetch: async () => {
        throw new Error("offline");
      },
    });
    expect(version).toBe("abcdef1");
  });

  it("falls back to the short SHA on a rate limit", async () => {
    const version = await resolveAppVersion({ sha: SHA, repo: "o/r", fetch: fakeFetch([], false) });
    expect(version).toBe("abcdef1");
  });

  it("is empty for a local build with no SHA", async () => {
    expect(await resolveAppVersion({})).toBe("");
  });

  it("sends the token only when one is given", async () => {
    const seen: (Record<string, string> | undefined)[] = [];
    const fetchSpy = async (_url: string, init?: { headers?: Record<string, string> }) => {
      seen.push(init?.headers);
      return { ok: true, json: async () => [] };
    };
    await resolveAppVersion({ sha: SHA, repo: "o/r", fetch: fetchSpy });
    await resolveAppVersion({ sha: SHA, repo: "o/r", token: "t", fetch: fetchSpy });
    expect(seen[0]?.Authorization).toBeUndefined();
    expect(seen[1]?.Authorization).toBe("Bearer t");
  });
});

describe("pickTag", () => {
  it("prefers a stable tag over dev tags", () => {
    expect(pickTag(["v0.2.15-dev.3", "v0.2.15"])).toBe("0.2.15");
  });
});
