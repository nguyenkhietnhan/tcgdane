// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const after = vi.fn();
vi.mock("next/server", async (original) => ({
  ...(await original<typeof import("next/server")>()),
  after: (work: unknown) => after(work),
}));

const state = vi.fn();
const start = vi.fn();
vi.mock("@/lib/jobs-run/daily", () => ({ dailyRunner: () => ({ state, start }) }));

const { GET, POST } = await import("@/app/api/jobs/daily/route");

const SECRET = "s".repeat(32);
const request = (method: string, secret?: string) =>
  new NextRequest("http://localhost/api/jobs/daily", {
    method,
    headers: secret ? { authorization: `Bearer ${secret}` } : {},
  });

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("JOB_TRIGGER_SECRET", SECRET);
  state.mockReturnValue({ state: "running", runId: "r1" });
});
afterEach(() => vi.unstubAllEnvs());

describe("/api/jobs/daily", () => {
  it("is absent without a configured secret", async () => {
    vi.stubEnv("JOB_TRIGGER_SECRET", "");
    for (const response of [await GET(request("GET", SECRET)), await POST(request("POST", SECRET))]) {
      expect(response.status).toBe(404);
    }
    expect(start).not.toHaveBeenCalled();
  });

  it("starts and shows nothing to a wrong or missing secret", async () => {
    for (const response of [await GET(request("GET")), await POST(request("POST", "t".repeat(32)))]) {
      expect(response.status).toBe(401);
      expect(await response.text()).toBe("");
    }
    expect(start).not.toHaveBeenCalled();
    expect(state).not.toHaveBeenCalled();
  });

  it("accepts a run at once and leaves the work for after the answer", async () => {
    const work = vi.fn();
    start.mockReturnValue(work);
    const response = await POST(request("POST", SECRET));

    expect(response.status).toBe(202);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual({ state: "running", runId: "r1" });
    expect(after).toHaveBeenCalledWith(work);
    expect(work).not.toHaveBeenCalled();
  });

  it("starts no second run", async () => {
    start.mockReturnValue(null);
    expect((await POST(request("POST", SECRET))).status).toBe(409);
    expect(after).not.toHaveBeenCalled();
  });

  it("reports the last run", async () => {
    const response = await GET(request("GET", SECRET));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ state: "running", runId: "r1" });
  });
});

describe("the data jobs' login in the app", () => {
  it("is used only by the daily run", () => {
    const src = path.join(__dirname, "..", "src");
    const users = readdirSync(src, { recursive: true, encoding: "utf8" })
      .filter((file) => /\.tsx?$/.test(file))
      .filter((file) => /openJobDatabase|JOB_DATABASE_URL/.test(readFileSync(path.join(src, file), "utf8")))
      .map((file) => file.replaceAll("\\", "/"))
      .sort();
    // cli.ts only names the setting.
    expect(users).toEqual(["lib/jobs-db.ts", "lib/jobs-run/daily.ts", "lib/prices/cli.ts"]);
  });
});
