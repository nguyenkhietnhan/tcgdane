import { beforeEach, describe, expect, it, vi } from "vitest";

const getSessionUser = vi.fn();
const deleteAccount = vi.fn();
const signOutCall = vi.fn();
const captureException = vi.fn();
const redirect = vi.fn((to: string) => {
  throw new Error(`REDIRECT ${to}`);
});

vi.mock("@/lib/auth-server/session", () => ({ getSessionUser: () => getSessionUser() }));
vi.mock("@/lib/auth-server/db", () => ({ deleteAccount: (id: string) => deleteAccount(id) }));
vi.mock("@/lib/auth-server/auth", () => ({ getAuth: () => ({ api: { signOut: signOutCall } }) }));
vi.mock("@sentry/nextjs", () => ({ captureException: (...args: unknown[]) => captureException(...args) }));
vi.mock("next/navigation", () => ({ redirect: (to: string) => redirect(to) }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

import { deleteMyAccount } from "@/app/account/actions";
import { CONFIRM_FIRST, IDLE, NOT_DELETED } from "@/app/account/state";

function form(confirm: boolean) {
  const data = new FormData();
  if (confirm) data.set("confirm", "on");
  // A forged id must be ignored.
  data.set("userId", "someone-else");
  return data;
}

beforeEach(() => {
  vi.clearAllMocks();
  getSessionUser.mockResolvedValue({ id: "me", email: "me@example.com", verified: true });
});

describe("deleteMyAccount", () => {
  it("deletes the signed-in account, clears the cookie and goes home", async () => {
    await expect(deleteMyAccount(IDLE, form(true))).rejects.toThrow("REDIRECT /?deleted=1");
    expect(deleteAccount.mock.calls).toEqual([["me"]]);
    expect(signOutCall).toHaveBeenCalled();
    expect(deleteAccount.mock.invocationCallOrder[0]).toBeLessThan(signOutCall.mock.invocationCallOrder[0]);
  });

  it("deletes nothing without the confirmation", async () => {
    expect(await deleteMyAccount(IDLE, form(false))).toEqual({ message: CONFIRM_FIRST });
    expect(deleteAccount).not.toHaveBeenCalled();
  });

  it("deletes nothing for a visitor", async () => {
    getSessionUser.mockResolvedValue(null);
    await expect(deleteMyAccount(IDLE, form(true))).rejects.toThrow("REDIRECT /sign-in?next=%2Faccount");
    expect(deleteAccount).not.toHaveBeenCalled();
  });

  it("stays signed in and says so when the deletion fails", async () => {
    deleteAccount.mockRejectedValueOnce(new Error("secret@example.com"));
    expect(await deleteMyAccount(IDLE, form(true))).toEqual({ message: NOT_DELETED });
    expect(signOutCall).not.toHaveBeenCalled();
    expect(JSON.stringify(captureException.mock.calls)).not.toContain("secret@example.com");
  });

  it("deletes nothing when the sign-in cannot be checked", async () => {
    getSessionUser.mockRejectedValueOnce(new Error("down"));
    expect(await deleteMyAccount(IDLE, form(true))).toEqual({ message: NOT_DELETED });
    expect(deleteAccount).not.toHaveBeenCalled();
  });

  it("still finishes when only the sign-out fails", async () => {
    signOutCall.mockRejectedValueOnce(new Error("down"));
    await expect(deleteMyAccount(IDLE, form(true))).rejects.toThrow("REDIRECT /?deleted=1");
  });
});
