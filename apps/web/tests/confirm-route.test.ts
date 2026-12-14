import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const verifyOtp = vi.fn();
// Set by a test to make the client itself fail, like a network error would.
let clientFails = false;
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => {
    if (clientFails) throw new Error("network");
    return { auth: { verifyOtp } };
  },
}));
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));

import { GET } from "@/app/auth/confirm/route";

function call(query: string) {
  return GET(new NextRequest(`http://localhost:3000/auth/confirm${query}`));
}

function location(response: Response) {
  return new URL(response.headers.get("location") ?? "").pathname +
    new URL(response.headers.get("location") ?? "").search;
}

describe("GET /auth/confirm", () => {
  beforeEach(() => {
    verifyOtp.mockReset();
    clientFails = false;
  });

  it("verifies and goes to the home page", async () => {
    verifyOtp.mockResolvedValue({ error: null });
    const response = await call("?token_hash=abc&type=email");
    expect(verifyOtp).toHaveBeenCalledWith({ type: "email", token_hash: "abc" });
    expect(location(response)).toBe("/?verified=1");
  });

  it("sends an expired or used link back to sign-up", async () => {
    verifyOtp.mockResolvedValue({ error: { code: "otp_expired" } });
    expect(location(await call("?token_hash=abc&type=email"))).toBe("/sign-up?error=link");
  });

  it("does not call Supabase without a token or with a wrong type", async () => {
    expect(location(await call(""))).toBe("/sign-up?error=link");
    expect(location(await call("?token_hash=abc&type=magiclink"))).toBe("/sign-up?error=link");
    expect(verifyOtp).not.toHaveBeenCalled();
  });

  it("verifies a reset link, sets the reset cookie and goes to the new-password page", async () => {
    verifyOtp.mockResolvedValue({ error: null });
    const response = await call("?token_hash=abc&type=recovery");
    expect(verifyOtp).toHaveBeenCalledWith({ type: "recovery", token_hash: "abc" });
    expect(location(response)).toBe("/reset-password");
    const cookie = response.headers.get("set-cookie") ?? "";
    expect(cookie).toContain("pw-reset=1");
    expect(cookie.toLowerCase()).toContain("httponly");
    expect(cookie).toContain("Max-Age=3600");
  });

  it("sends an expired or used reset link to forgot-password, with no cookie", async () => {
    verifyOtp.mockResolvedValue({ error: { code: "otp_expired" } });
    const response = await call("?token_hash=abc&type=recovery");
    expect(location(response)).toBe("/forgot-password?error=link");
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it("sends a reset link without a token to forgot-password", async () => {
    expect(location(await call("?type=recovery"))).toBe("/forgot-password?error=link");
  });

  it("treats a thrown error as a failed link", async () => {
    clientFails = true;
    expect(location(await call("?token_hash=abc&type=email"))).toBe("/sign-up?error=link");
  });
});

describe("GET /auth/confirm return path", () => {
  beforeEach(() => {
    verifyOtp.mockReset();
    clientFails = false;
  });

  function callWithCookie(query: string, cookie?: string) {
    const headers: Record<string, string> = cookie ? { cookie: `return-to=${cookie}` } : {};
    return GET(new NextRequest(`http://localhost:3000/auth/confirm${query}`, { headers }));
  }

  it("goes to the saved path and clears the cookie", async () => {
    verifyOtp.mockResolvedValue({ error: null });
    const response = await callWithCookie("?token_hash=abc&type=email", "%2Fexplore");
    expect(location(response)).toBe("/explore");
    expect(response.headers.get("set-cookie") ?? "").toContain("return-to=;");
  });

  it("ignores an invalid saved path", async () => {
    verifyOtp.mockResolvedValue({ error: null });
    const response = await callWithCookie("?token_hash=abc&type=email", "%2F%2Fexample.com");
    expect(location(response)).toBe("/?verified=1");
  });

  it("ignores a next parameter in the link", async () => {
    verifyOtp.mockResolvedValue({ error: null });
    const response = await callWithCookie("?token_hash=abc&type=email&next=%2Fexplore");
    expect(location(response)).toBe("/?verified=1");
  });

  it("does not use the saved path for a reset link", async () => {
    verifyOtp.mockResolvedValue({ error: null });
    const response = await callWithCookie("?token_hash=abc&type=recovery", "%2Fexplore");
    expect(location(response)).toBe("/reset-password");
  });
});
