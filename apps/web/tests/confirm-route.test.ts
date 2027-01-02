import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/auth/confirm/route";

const verifyEmail = vi.fn();
const resetTokenIsLive = vi.fn();
// Set by a test to make the service itself fail, like a network error would.
let clientFails = false;
vi.mock("@/lib/auth-server/auth", () => ({
  getAuth: () => {
    if (clientFails) throw new Error("network");
    return { api: { verifyEmail } };
  },
}));
vi.mock("@/lib/auth-server/db", () => ({ resetTokenIsLive: (token: string) => resetTokenIsLive(token) }));
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));

/** The library's answer: a good link comes with a session cookie. */
const verified = () => new Response("{}", { status: 200, headers: { "set-cookie": "better-auth.session_token=s; Path=/; HttpOnly" } });

function call(query: string, returnTo?: string) {
  const headers: Record<string, string> = returnTo ? { cookie: `return-to=${returnTo}` } : {};
  return GET(new NextRequest(`http://localhost:3000/auth/confirm${query}`, { headers }));
}

function location(response: Response) {
  const url = new URL(response.headers.get("location") ?? "");
  return url.pathname + url.search;
}

beforeEach(() => {
  verifyEmail.mockReset().mockResolvedValue(verified());
  resetTokenIsLive.mockReset().mockResolvedValue(true);
  clientFails = false;
});

describe("GET /auth/confirm", () => {
  it("verifies, starts the session and goes to the home page", async () => {
    const response = await call("?token=abc&type=signup");
    expect(verifyEmail).toHaveBeenCalledWith(expect.objectContaining({ query: { token: "abc" } }));
    expect(location(response)).toBe("/?verified=1");
    expect(response.headers.get("set-cookie")).toContain("session_token=s");
  });

  it("sends a bad or expired link back to sign-up", async () => {
    verifyEmail.mockResolvedValue(new Response("{}", { status: 401 }));
    expect(location(await call("?token=abc&type=signup"))).toBe("/sign-up?error=link");
  });

  it("treats a used link, which starts no session, as failed", async () => {
    verifyEmail.mockResolvedValue(new Response("{}", { status: 200 }));
    expect(location(await call("?token=abc&type=signup"))).toBe("/sign-up?error=link");
  });

  it("does not call the service without a token or with a wrong type", async () => {
    expect(location(await call(""))).toBe("/sign-up?error=link");
    expect(location(await call("?token=abc&type=magiclink"))).toBe("/sign-up?error=link");
    expect(verifyEmail).not.toHaveBeenCalled();
  });

  it("keeps a live reset token in the reset cookie and goes to the new-password page", async () => {
    const response = await call("?token=abc&type=recovery");
    expect(location(response)).toBe("/reset-password");
    const cookie = response.headers.get("set-cookie") ?? "";
    expect(cookie).toContain("pw-reset=abc");
    expect(cookie.toLowerCase()).toContain("httponly");
    expect(cookie).toContain("Max-Age=3600");
    expect(verifyEmail).not.toHaveBeenCalled();
  });

  it("sends an expired or used reset link to forgot-password, with no cookie", async () => {
    resetTokenIsLive.mockResolvedValue(false);
    const response = await call("?token=abc&type=recovery");
    expect(location(response)).toBe("/forgot-password?error=link");
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it("sends a reset link without a token to forgot-password", async () => {
    expect(location(await call("?type=recovery"))).toBe("/forgot-password?error=link");
  });

  it("treats a thrown error as a failed link", async () => {
    clientFails = true;
    expect(location(await call("?token=abc&type=signup"))).toBe("/sign-up?error=link");
  });
});

describe("GET /auth/confirm return path", () => {
  it("goes to the saved path, clears the cookie and keeps the session cookie", async () => {
    const response = await call("?token=abc&type=signup", "%2Fexplore");
    expect(location(response)).toBe("/explore");
    const cookies = response.headers.get("set-cookie") ?? "";
    expect(cookies).toContain("return-to=;");
    expect(cookies).toContain("session_token=s");
  });

  it("ignores an invalid saved path", async () => {
    expect(location(await call("?token=abc&type=signup", "%2F%2Fexample.com"))).toBe("/?verified=1");
  });

  it("ignores a next parameter in the link", async () => {
    expect(location(await call("?token=abc&type=signup&next=%2Fexplore"))).toBe("/?verified=1");
  });

  it("does not use the saved path for a reset link", async () => {
    expect(location(await call("?token=abc&type=recovery", "%2Fexplore"))).toBe("/reset-password");
  });
});

describe("GET /auth/confirm behind a proxy", () => {
  // The server sees its own internal address, never the public one.
  async function redirectOf(query: string, returnTo?: string) {
    const headers: Record<string, string> = returnTo ? { cookie: `return-to=${returnTo}` } : {};
    const response = await GET(new NextRequest(`http://0.0.0.0:3000/auth/confirm${query}`, { headers }));
    return response.headers.get("location");
  }

  beforeEach(() => {
    vi.stubEnv("AUTH_URL", "");
    vi.stubEnv("APP_URL", "https://tcg.example.com/");
  });
  afterEach(() => vi.unstubAllEnvs());

  it("redirects to the public address after verification", async () => {
    expect(await redirectOf("?token=abc&type=signup", "%2Fportfolio")).toBe("https://tcg.example.com/portfolio");
    expect(await redirectOf("?token=abc&type=signup")).toBe("https://tcg.example.com/?verified=1");
  });

  it("redirects a reset link to the public address", async () => {
    expect(await redirectOf("?token=abc&type=recovery")).toBe("https://tcg.example.com/reset-password");
  });

  it("redirects failed links to the public address", async () => {
    expect(await redirectOf("?type=signup")).toBe("https://tcg.example.com/sign-up?error=link");
    resetTokenIsLive.mockResolvedValue(false);
    expect(await redirectOf("?token=abc&type=recovery")).toBe("https://tcg.example.com/forgot-password?error=link");
  });

  it("prefers AUTH_URL over APP_URL", async () => {
    vi.stubEnv("AUTH_URL", "https://auth.example.com");
    expect(await redirectOf("?token=abc&type=recovery")).toBe("https://auth.example.com/reset-password");
  });
});
