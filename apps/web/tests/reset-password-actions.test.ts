import { beforeEach, describe, expect, it, vi } from "vitest";

const resetPassword = vi.fn();
const captureException = vi.fn();
const cookieStore = { get: vi.fn(), delete: vi.fn() };
const redirect = vi.fn((to: string) => {
  const error = new Error(`REDIRECT ${to}`) as Error & { digest: string };
  error.digest = `NEXT_REDIRECT;replace;${to};307;`;
  throw error;
});

vi.mock("@/lib/auth-server/auth", () => ({
  getAuth: () => {
    return { api: { resetPassword } };
  },
  errorCode: (error: unknown) => (error as { body?: { code?: string } }).body?.code,
}));
vi.mock("@sentry/nextjs", () => ({
  captureException: (...args: unknown[]) => captureException(...args),
}));
vi.mock("next/headers", () => ({ cookies: async () => cookieStore }));
vi.mock("next/navigation", () => ({ redirect: (to: string) => redirect(to) }));

import { setNewPassword } from "@/app/reset-password/actions";
import { IDLE } from "@/app/reset-password/state";
import { MESSAGES } from "@/lib/auth";
import { RESET_COOKIE } from "@/lib/reset-cookie";

/** An error shaped like the sign-in library's. */
const apiError = (code: string) => Object.assign(new Error("secret@example.com refused"), { body: { code } });

function form(password: string) {
  const data = new FormData();
  data.set("password", password);
  return data;
}

beforeEach(() => {
  for (const mock of [resetPassword, captureException, cookieStore.get, cookieStore.delete, redirect]) mock.mockClear();
  cookieStore.get.mockReturnValue({ value: "tok" });
  resetPassword.mockResolvedValue({ status: true });
});

describe("setNewPassword", () => {
  it("refuses a visit without the reset cookie", async () => {
    cookieStore.get.mockReturnValue(undefined);
    await expect(setNewPassword(IDLE, form("12345678"))).rejects.toThrow("REDIRECT /forgot-password?error=link");
    expect(resetPassword).not.toHaveBeenCalled();
  });

  it("keeps the link valid when the password is too short", async () => {
    const state = await setNewPassword(IDLE, form("1234567"));
    expect(state).toEqual({ status: "error", message: MESSAGES.weakPassword });
    expect(resetPassword).not.toHaveBeenCalled();
    expect(cookieStore.delete).not.toHaveBeenCalled();
  });

  it("changes the password with the link's token, clears the cookie and goes to sign-in", async () => {
    await expect(setNewPassword(IDLE, form("12345678"))).rejects.toThrow("REDIRECT /sign-in?reset=1");
    expect(resetPassword).toHaveBeenCalledWith({ body: { newPassword: "12345678", token: "tok" } });
    expect(cookieStore.delete).toHaveBeenCalledWith(RESET_COOKIE);
  });

  it("sends a used or expired link back to the forgot-password page", async () => {
    resetPassword.mockRejectedValue(apiError("INVALID_TOKEN"));
    await expect(setNewPassword(IDLE, form("12345678"))).rejects.toThrow("REDIRECT /forgot-password?error=link");
    expect(cookieStore.delete).toHaveBeenCalledWith(RESET_COOKIE);
  });

  it("shows the weak-password message when the service refuses the password", async () => {
    resetPassword.mockRejectedValue(apiError("PASSWORD_TOO_SHORT"));
    expect(await setNewPassword(IDLE, form("12345678"))).toEqual({ status: "error", message: MESSAGES.weakPassword });
    expect(cookieStore.delete).not.toHaveBeenCalled();
  });

  it("shows a generic error for an unexpected failure and reports it", async () => {
    resetPassword.mockRejectedValue(apiError("BOOM"));
    expect(await setNewPassword(IDLE, form("12345678"))).toEqual({ status: "error", message: MESSAGES.generic });
    expect(captureException).toHaveBeenCalledTimes(1);
  });
});
