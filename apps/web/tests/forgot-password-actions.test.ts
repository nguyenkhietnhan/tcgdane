import { beforeEach, describe, expect, it, vi } from "vitest";

const resetPasswordForEmail = vi.fn();
const captureException = vi.fn();
let clientFails = false;

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => {
    if (clientFails) throw new Error("network");
    return { auth: { resetPasswordForEmail } };
  },
}));
vi.mock("@sentry/nextjs", () => ({
  captureException: (...args: unknown[]) => captureException(...args),
}));

import { requestReset } from "@/app/forgot-password/actions";
import { IDLE } from "@/app/forgot-password/state";
import { MESSAGES } from "@/lib/auth";

function form(email: string) {
  const data = new FormData();
  data.set("email", email);
  return data;
}

beforeEach(() => {
  resetPasswordForEmail.mockReset();
  captureException.mockReset();
  clientFails = false;
});

describe("requestReset", () => {
  it("answers the same for any account", async () => {
    resetPasswordForEmail.mockResolvedValue({ error: null });
    expect(await requestReset(IDLE, form("Me@Example.com"))).toEqual({ status: "sent", email: "me@example.com" });
    expect(resetPasswordForEmail).toHaveBeenCalledWith("me@example.com");
  });

  it("rejects a badly formed email without calling Supabase", async () => {
    expect(await requestReset(IDLE, form("nope"))).toMatchObject({ status: "error", message: MESSAGES.invalidEmail });
    expect(resetPasswordForEmail).not.toHaveBeenCalled();
  });

  it("shows a wait message when asked again within a minute", async () => {
    resetPasswordForEmail.mockResolvedValue({
      error: { code: "over_email_send_rate_limit", message: "you can only request this after 42 seconds" },
    });
    const state = await requestReset(IDLE, form("me@example.com"));
    expect(state).toMatchObject({ status: "error" });
    expect(state.status === "error" && state.message).toContain("42");
    expect(captureException).not.toHaveBeenCalled();
  });

  it("shows a retryable error and reports an unexpected failure without the email", async () => {
    resetPasswordForEmail.mockResolvedValue({ error: { code: "unexpected_failure", status: 500 } });
    expect(await requestReset(IDLE, form("me@example.com"))).toMatchObject({ status: "error", message: MESSAGES.generic });
    expect(JSON.stringify(captureException.mock.calls)).not.toContain("me@example.com");
    clientFails = true;
    expect(await requestReset(IDLE, form("me@example.com"))).toMatchObject({ status: "error", message: MESSAGES.generic });
  });
});
