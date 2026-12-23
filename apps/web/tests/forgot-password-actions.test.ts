import { beforeEach, describe, expect, it, vi } from "vitest";

const resetPasswordForEmail = vi.fn();
const captureException = vi.fn();
let clientFails = false;

vi.mock("@/lib/auth-server/auth", () => ({
  getAuth: () => {
    if (clientFails) throw new Error("network down for secret@example.com");
    return { api: { requestPasswordReset: resetPasswordForEmail } };
  },
  errorCode: (error: unknown) => (error as { body?: { code?: string } }).body?.code,
}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("@sentry/nextjs", () => ({
  captureException: (...args: unknown[]) => captureException(...args),
}));

import { requestReset } from "@/app/forgot-password/actions";
import { IDLE } from "@/app/forgot-password/state";
import { MESSAGES } from "@/lib/auth";
import { resetLimits } from "@/lib/auth-server/limits";

/** An error shaped like the sign-in library's. */
const apiError = (code: string) => Object.assign(new Error("secret@example.com refused"), { body: { code } });

function form(email: string) {
  const data = new FormData();
  data.set("email", email);
  return data;
}

beforeEach(() => {
  resetPasswordForEmail.mockReset();
  resetLimits();
  captureException.mockReset();
  clientFails = false;
});

describe("requestReset", () => {
  it("answers the same for any account", async () => {
    resetPasswordForEmail.mockResolvedValue({ status: true });
    expect(await requestReset(IDLE, form("Me@Example.com"))).toEqual({ status: "sent", email: "me@example.com" });
    expect(resetPasswordForEmail).toHaveBeenCalledWith({ body: { email: "me@example.com" } });
  });

  it("rejects a badly formed email without calling the service", async () => {
    expect(await requestReset(IDLE, form("nope"))).toMatchObject({ status: "error", message: MESSAGES.invalidEmail });
    expect(resetPasswordForEmail).not.toHaveBeenCalled();
  });

  it("shows a wait message when asked again within a minute, known address or not", async () => {
    resetPasswordForEmail.mockResolvedValue({ status: true });
    await requestReset(IDLE, form("me@example.com"));
    const state = await requestReset(IDLE, form("me@example.com"));
    expect(state).toMatchObject({ status: "error" });
    expect(state.status === "error" && state.message).toContain("60 seconds");
    expect(resetPasswordForEmail).toHaveBeenCalledTimes(1);
    expect(captureException).not.toHaveBeenCalled();
  });

  it("shows a retryable error and reports an unexpected failure without the email", async () => {
    resetPasswordForEmail.mockRejectedValue(apiError("BOOM"));
    expect(await requestReset(IDLE, form("me@example.com"))).toMatchObject({ status: "error", message: MESSAGES.generic });
    expect(JSON.stringify(captureException.mock.calls)).not.toContain("secret@example.com");
    clientFails = true;
    expect(await requestReset(IDLE, form("other@example.com"))).toMatchObject({ status: "error", message: MESSAGES.generic });
  });
});
