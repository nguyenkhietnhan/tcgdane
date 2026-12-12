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
    expect(location(await call("?token_hash=abc&type=recovery"))).toBe("/sign-up?error=link");
    expect(verifyOtp).not.toHaveBeenCalled();
  });

  it("treats a thrown error as a failed link", async () => {
    clientFails = true;
    expect(location(await call("?token_hash=abc&type=email"))).toBe("/sign-up?error=link");
  });
});
