// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/auth/[...all]/route";
import { emailWaitSeconds, resetLimits, signInBlocked, signInFailed } from "@/lib/auth-server/limits";

const handler = vi.fn(async () => new Response("ok"));
let google: object | null = null;
vi.mock("@/lib/auth-server/auth", () => ({ getAuth: () => ({ handler }) }));
vi.mock("@/lib/auth-server/config", () => ({ googleClient: () => google }));

const get = (path: string) => GET(new Request(`http://localhost:3000${path}`));

beforeEach(() => {
  handler.mockClear();
  resetLimits();
});

describe("the sign-in library's web addresses", () => {
  it("are all closed without a Google client", async () => {
    google = null;
    expect((await get("/api/auth/callback/google")).status).toBe(404);
    expect(handler).not.toHaveBeenCalled();
  });

  it("open only the Google callback with one", async () => {
    google = {};
    expect((await get("/api/auth/get-session")).status).toBe(404);
    expect((await get("/api/auth/callback/google?code=x")).status).toBe(200);
    expect(handler).toHaveBeenCalledOnce();
  });
});

describe("limits", () => {
  it("allow one email of a kind per address per minute", () => {
    expect(emailWaitSeconds("verify", "a@b.co", 0)).toBe(0);
    expect(emailWaitSeconds("verify", "a@b.co", 30_000)).toBe(30);
    expect(emailWaitSeconds("reset", "a@b.co", 30_000)).toBe(0);
    expect(emailWaitSeconds("verify", "a@b.co", 60_000)).toBe(0);
  });

  it("block sign-in after 10 failures for five minutes", () => {
    for (let i = 0; i < 10; i += 1) signInFailed("k", 0);
    expect(signInBlocked("k", 1_000)).toBe(true);
    expect(signInBlocked("k", 5 * 60_000)).toBe(false);
  });
});
