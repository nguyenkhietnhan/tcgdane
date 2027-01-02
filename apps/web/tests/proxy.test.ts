import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const getSession = vi.fn();
vi.mock("@/lib/auth-server/auth", () => ({ getAuth: () => ({ api: { getSession } }) }));

import { proxy } from "@/proxy";

function call(path: string, cookie = "better-auth.session_token=s") {
  const headers: Record<string, string> = cookie ? { cookie } : {};
  return proxy(new NextRequest(`http://localhost:3000${path}`, { headers }));
}

const answer = (user: object | null, cookie?: string) => ({
  response: user ? { user } : null,
  headers: new Headers(cookie ? { "set-cookie": cookie } : {}),
});

beforeEach(() => {
  getSession.mockReset();
});

describe("proxy", () => {
  it("sends a signed-in user from the sign-in pages to the portfolio page", async () => {
    getSession.mockResolvedValue(answer({ id: "u" }));
    for (const path of ["/sign-in", "/forgot-password"]) {
      const response = await call(path);
      expect(new URL(response.headers.get("location") ?? "").pathname).toBe("/portfolio");
    }
  });

  it("lets a signed-out visitor open them", async () => {
    getSession.mockResolvedValue(answer(null));
    expect((await call("/sign-in")).headers.get("location")).toBeNull();
  });

  it("leaves the reset page and other pages alone for a signed-in user", async () => {
    getSession.mockResolvedValue(answer({ id: "u" }));
    expect((await call("/reset-password")).headers.get("location")).toBeNull();
    expect((await call("/portfolio")).headers.get("location")).toBeNull();
  });
});

describe("proxy return path", () => {
  it("sends a signed-in user on sign-in to a valid next path", async () => {
    getSession.mockResolvedValue(answer({ id: "u" }));
    const response = await call("/sign-in?next=%2Fexplore");
    expect(new URL(response.headers.get("location") ?? "").pathname).toBe("/explore");
  });

  it("ignores an invalid next path", async () => {
    getSession.mockResolvedValue(answer({ id: "u" }));
    for (const next of ["//example.com", "https%3A%2F%2Fexample.com", "%2F%5Cexample.com"]) {
      const response = await call(`/sign-in?next=${next}`);
      expect(new URL(response.headers.get("location") ?? "").pathname).toBe("/portfolio");
    }
  });

  it("does not block a signed-out visitor on public pages", async () => {
    getSession.mockResolvedValue(answer(null));
    for (const path of ["/", "/explore", "/sets", "/portfolio", "/api/search?q=pikachu"]) {
      expect((await call(path)).headers.get("location")).toBeNull();
    }
  });
});

describe("proxy session", () => {
  it("passes a refreshed session cookie on", async () => {
    getSession.mockResolvedValue(answer({ id: "u" }, "better-auth.session_token=new; Path=/"));
    expect((await call("/sets")).headers.get("set-cookie")).toContain("session_token=new");
  });

  it("asks nothing without a session cookie", async () => {
    await call("/sign-in", "");
    expect(getSession).not.toHaveBeenCalled();
  });

  it("lets pages load when the check fails", async () => {
    getSession.mockRejectedValue(new Error("database down"));
    expect((await call("/sign-in")).headers.get("location")).toBeNull();
  });
});

describe("proxy behind a reverse proxy", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("redirects to the public address, not the internal one", async () => {
    vi.stubEnv("AUTH_URL", "");
    vi.stubEnv("APP_URL", "https://tcg.example.com");
    getSession.mockResolvedValue(answer({ id: "u" }));
    const headers = { cookie: "better-auth.session_token=s" };
    for (const [path, target] of [["/sign-in?next=%2Fexplore", "/explore"], ["/forgot-password", "/portfolio"]]) {
      const response = await proxy(new NextRequest(`http://0.0.0.0:3000${path}`, { headers }));
      expect(response.headers.get("location")).toBe(`https://tcg.example.com${target}`);
    }
  });
});
