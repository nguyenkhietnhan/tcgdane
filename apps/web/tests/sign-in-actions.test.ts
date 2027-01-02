import { beforeEach, describe, expect, it, vi } from "vitest";

const signInEmail = vi.fn();
const signOutCall = vi.fn();
const signInSocial = vi.fn();
const captureException = vi.fn();
const redirect = vi.fn((to: string) => {
  throw new Error(`REDIRECT ${to}`);
});
let clientFails = false;

vi.mock("@/lib/auth-server/auth", () => ({
  getAuth: () => {
    if (clientFails) throw new Error("network down for secret@example.com");
    return { api: { signInEmail, signOut: signOutCall, signInSocial } };
  },
  errorCode: (error: unknown) => (error as { body?: { code?: string } }).body?.code,
}));
let google: object | null = null;
vi.mock("@/lib/auth-server/config", () => ({ googleClient: () => google }));
vi.mock("@sentry/nextjs", () => ({
  captureException: (...args: unknown[]) => captureException(...args),
}));
vi.mock("next/navigation", () => ({ redirect: (to: string) => redirect(to) }));
const cookieDelete = vi.fn();
// Set by a test to make opening the cookie store fail.
let cookiesFails = false;
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": "203.0.113.7" }),
  cookies: async () => {
    if (cookiesFails) throw new Error("cookie store down for secret@example.com");
    return { delete: (name: string) => cookieDelete(name) };
  },
}));

import { signIn, signInWithGoogle, signOut } from "@/app/sign-in/actions";
import { IDLE } from "@/app/sign-in/state";
import { MESSAGES } from "@/lib/auth";
import { resetLimits } from "@/lib/auth-server/limits";

/** An error shaped like the sign-in library's. */
const apiError = (code: string) => Object.assign(new Error("secret@example.com refused"), { body: { code } });

function form(email: string, password: string) {
  const data = new FormData();
  data.set("email", email);
  data.set("password", password);
  return data;
}

beforeEach(() => {
  signInEmail.mockReset();
  signInSocial.mockReset();
  google = null;
  resetLimits();
  signOutCall.mockReset();
  captureException.mockReset();
  redirect.mockClear();
  cookieDelete.mockReset();
  clientFails = false;
  cookiesFails = false;
});

describe("signIn", () => {
  it("signs in and goes to the portfolio page", async () => {
    signInEmail.mockResolvedValue({});
    await expect(signIn(IDLE, form(" Me@Example.com ", "pw"))).rejects.toThrow("REDIRECT /portfolio");
    expect(signInEmail).toHaveBeenCalledWith({
      body: { email: "me@example.com", password: "pw" },
      headers: expect.anything(),
    });
  });

  it("shows the same error for a wrong password and an unknown email, and keeps the email", async () => {
    signInEmail.mockRejectedValue(apiError("INVALID_EMAIL_OR_PASSWORD"));
    const state = await signIn(IDLE, form("me@example.com", "wrong"));
    expect(state).toEqual({
      status: "error",
      email: "me@example.com",
      fieldErrors: {},
      message: MESSAGES.invalidCredentials,
    });
    expect(captureException).not.toHaveBeenCalled();
  });

  it("does not sign in an unverified account and offers the resend", async () => {
    signInEmail.mockRejectedValue(apiError("EMAIL_NOT_VERIFIED"));
    const state = await signIn(IDLE, form("me@example.com", "pw"));
    expect(state).toMatchObject({ status: "unverified", email: "me@example.com" });
  });

  it("rejects empty or malformed fields without calling the service", async () => {
    const bad = await signIn(IDLE, form("nope", ""));
    expect(bad).toMatchObject({
      status: "error",
      fieldErrors: { email: expect.any(String), password: expect.any(String) },
    });
    expect(signInEmail).not.toHaveBeenCalled();
  });

  it("shows a retryable error and keeps the email when the service fails, without leaking the email", async () => {
    clientFails = true;
    const state = await signIn(IDLE, form("secret@example.com", "pw"));
    expect(state).toMatchObject({ status: "error", email: "secret@example.com", message: MESSAGES.generic });
    expect(JSON.stringify(captureException.mock.calls)).not.toContain("secret@example.com");
  });

  it("reports an unexpected provider error without the email", async () => {
    signInEmail.mockRejectedValue(apiError("FAILED_TO_CREATE_SESSION"));
    await signIn(IDLE, form("secret@example.com", "pw"));
    expect(captureException).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(captureException.mock.calls)).not.toContain("secret@example.com");
  });
});

describe("signOut", () => {
  it("ends the session and goes to the home page", async () => {
    signOutCall.mockResolvedValue({ error: null });
    await expect(signOut()).rejects.toThrow("REDIRECT /");
    expect(signOutCall).toHaveBeenCalled();
  });

  it("still goes home when the service fails", async () => {
    clientFails = true;
    await expect(signOut()).rejects.toThrow("REDIRECT /");
  });
});

describe("signIn return path", () => {
  function withNext(next: string) {
    const data = form("me@example.com", "pw");
    data.set("next", next);
    return data;
  }

  it("goes to a valid next path", async () => {
    signInEmail.mockResolvedValue({});
    await expect(signIn(IDLE, withNext("/explore"))).rejects.toThrow("REDIRECT /explore");
  });

  it("ignores an invalid next path", async () => {
    signInEmail.mockResolvedValue({});
    for (const next of ["//example.com", "https://example.com", "/\\example.com", ""]) {
      await expect(signIn(IDLE, withNext(next))).rejects.toThrow("REDIRECT /portfolio");
    }
  });
});

describe("signIn return-to cookie", () => {
  it("removes the saved return path after a successful sign-in", async () => {
    signInEmail.mockResolvedValue({});
    await expect(signIn(IDLE, form("me@example.com", "pw"))).rejects.toThrow("REDIRECT /portfolio");
    expect(cookieDelete).toHaveBeenCalledWith("return-to");
  });

  it("removes it before going to a valid next path", async () => {
    signInEmail.mockResolvedValue({});
    const data = form("me@example.com", "pw");
    data.set("next", "/explore");
    await expect(signIn(IDLE, data)).rejects.toThrow("REDIRECT /explore");
    expect(cookieDelete).toHaveBeenCalledWith("return-to");
  });

  it("keeps it after a wrong password, an unverified account and a service failure", async () => {
    signInEmail.mockRejectedValue(apiError("INVALID_EMAIL_OR_PASSWORD"));
    await signIn(IDLE, form("me@example.com", "wrong"));
    signInEmail.mockRejectedValue(apiError("EMAIL_NOT_VERIFIED"));
    await signIn(IDLE, form("me@example.com", "pw"));
    clientFails = true;
    await signIn(IDLE, form("me@example.com", "pw"));
    expect(cookieDelete).not.toHaveBeenCalled();
  });
});

describe("signIn return-to cookie failure", () => {
  function withNext(next?: string) {
    const data = form("secret@example.com", "hunter2hunter2");
    if (next) data.set("next", next);
    return data;
  }

  function expectNoPersonalData() {
    const reported = JSON.stringify(captureException.mock.calls);
    expect(reported).not.toContain("secret@example.com");
    expect(reported).not.toContain("hunter2hunter2");
    expect(reported).not.toContain("cookie store down");
  }

  it("still goes to the portfolio when the cookie store cannot be opened", async () => {
    signInEmail.mockResolvedValue({});
    cookiesFails = true;
    await expect(signIn(IDLE, withNext())).rejects.toThrow("REDIRECT /portfolio");
    expect(captureException).toHaveBeenCalledTimes(1);
    expectNoPersonalData();
  });

  it("still goes to a valid next path when clearing the cookie fails", async () => {
    signInEmail.mockResolvedValue({});
    cookieDelete.mockImplementation(() => {
      throw new Error("delete failed for secret@example.com");
    });
    await expect(signIn(IDLE, withNext("/explore"))).rejects.toThrow("REDIRECT /explore");
    expect(captureException).toHaveBeenCalledTimes(1);
    expectNoPersonalData();
  });

  it("does not report the redirect when the cookie store works", async () => {
    signInEmail.mockResolvedValue({});
    await expect(signIn(IDLE, withNext())).rejects.toThrow("REDIRECT /portfolio");
    expect(captureException).not.toHaveBeenCalled();
  });

  it("does not use the cookie store after a wrong password or an unverified account", async () => {
    cookiesFails = true;
    signInEmail.mockRejectedValue(apiError("INVALID_EMAIL_OR_PASSWORD"));
    expect(await signIn(IDLE, withNext())).toMatchObject({ status: "error" });
    signInEmail.mockRejectedValue(apiError("EMAIL_NOT_VERIFIED"));
    expect(await signIn(IDLE, withNext())).toMatchObject({ status: "unverified" });
    expect(captureException).not.toHaveBeenCalled();
  });
});

describe("signIn limit", () => {
  it("stops after 10 wrong passwords for one email and address, without asking again", async () => {
    signInEmail.mockRejectedValue(apiError("INVALID_EMAIL_OR_PASSWORD"));
    for (let i = 0; i < 10; i += 1) await signIn(IDLE, form("me@example.com", "wrong"));
    const state = await signIn(IDLE, form("me@example.com", "right"));
    expect(state).toMatchObject({ status: "error", message: MESSAGES.tooManyAttempts });
    expect(signInEmail).toHaveBeenCalledTimes(10);
    expect(await signIn(IDLE, form("other@example.com", "wrong"))).toMatchObject({ message: MESSAGES.invalidCredentials });
  });
});

describe("signInWithGoogle", () => {
  it("does nothing without a configured client", async () => {
    await expect(signInWithGoogle(new FormData())).rejects.toThrow("REDIRECT /sign-in");
    expect(signInSocial).not.toHaveBeenCalled();
  });

  it("goes to Google and asks to come back to a valid path only", async () => {
    google = {};
    signInSocial.mockResolvedValue({ url: "https://accounts.google.com/x" });
    const data = new FormData();
    data.set("next", "//example.com");
    await expect(signInWithGoogle(data)).rejects.toThrow("REDIRECT https://accounts.google.com/x");
    expect(signInSocial.mock.calls[0][0].body).toMatchObject({
      provider: "google",
      callbackURL: "/portfolio",
      newUserCallbackURL: "/portfolio?signup=google",
    });
  });

  it("drops a sign-up marker that came with the wanted path", async () => {
    google = {};
    signInSocial.mockResolvedValue({ url: "https://accounts.google.com/x" });
    const data = new FormData();
    data.set("next", "/portfolio?signup=google");
    await expect(signInWithGoogle(data)).rejects.toThrow("REDIRECT");
    expect(signInSocial.mock.calls[0][0].body.callbackURL).toBe("/portfolio");
  });
});
