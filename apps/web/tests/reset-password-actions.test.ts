import { beforeEach, describe, expect, it, vi } from "vitest";

const getUser = vi.fn();
const updateUser = vi.fn();
const signOutCall = vi.fn();
const captureException = vi.fn();
const cookieStore = { has: vi.fn(), delete: vi.fn() };
const redirect = vi.fn((to: string) => {
  const error = new Error(`REDIRECT ${to}`) as Error & { digest: string };
  error.digest = `NEXT_REDIRECT;replace;${to};307;`;
  throw error;
});

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth: { getUser, updateUser, signOut: signOutCall } }),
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

function form(password: string) {
  const data = new FormData();
  data.set("password", password);
  return data;
}

beforeEach(() => {
  for (const mock of [getUser, updateUser, signOutCall, captureException, cookieStore.has, cookieStore.delete, redirect]) {
    mock.mockClear();
  }
  cookieStore.has.mockReturnValue(true);
  getUser.mockResolvedValue({ data: { user: { id: "u" } } });
  updateUser.mockResolvedValue({ error: null });
  signOutCall.mockResolvedValue({ error: null });
});

describe("setNewPassword", () => {
  it("refuses a visit without the reset cookie", async () => {
    cookieStore.has.mockReturnValue(false);
    await expect(setNewPassword(IDLE, form("12345678"))).rejects.toThrow("REDIRECT /forgot-password?error=link");
    expect(updateUser).not.toHaveBeenCalled();
  });

  it("keeps the link valid when the password is too short", async () => {
    const state = await setNewPassword(IDLE, form("1234567"));
    expect(state).toEqual({ status: "error", message: MESSAGES.weakPassword });
    expect(updateUser).not.toHaveBeenCalled();
    expect(cookieStore.delete).not.toHaveBeenCalled();
  });

  it("changes the password, ends other sessions, clears the cookie and goes to the portfolio", async () => {
    await expect(setNewPassword(IDLE, form("12345678"))).rejects.toThrow("REDIRECT /portfolio");
    expect(updateUser).toHaveBeenCalledWith({ password: "12345678" });
    expect(signOutCall).toHaveBeenCalledWith({ scope: "others" });
    expect(cookieStore.delete).toHaveBeenCalledWith(RESET_COOKIE);
  });

  it("sends a missing session back to the forgot-password page", async () => {
    getUser.mockResolvedValue({ data: { user: null } });
    await expect(setNewPassword(IDLE, form("12345678"))).rejects.toThrow("REDIRECT /forgot-password?error=link");
  });

  it("shows the weak-password message when the service refuses the password", async () => {
    updateUser.mockResolvedValue({ error: { code: "weak_password" } });
    expect(await setNewPassword(IDLE, form("12345678"))).toEqual({ status: "error", message: MESSAGES.weakPassword });
    expect(cookieStore.delete).not.toHaveBeenCalled();
  });

  it("shows a generic error for an unexpected failure and reports it", async () => {
    updateUser.mockResolvedValue({ error: { code: "unexpected_failure", status: 500 } });
    expect(await setNewPassword(IDLE, form("12345678"))).toEqual({ status: "error", message: MESSAGES.generic });
    expect(captureException).toHaveBeenCalledTimes(1);
  });
});
