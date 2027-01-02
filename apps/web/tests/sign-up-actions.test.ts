import { beforeEach, describe, expect, it, vi } from "vitest";

const signUpCall = vi.fn();
const emailInUse = vi.fn();
const resendCall = vi.fn();
const captureException = vi.fn();
const verifiedEmail = vi.fn();
const alreadyVerifiedMail = vi.fn();
const reportMailFailure = vi.fn();
// Set by a test to make the client itself fail, like a network error would.
let clientFails = false;

vi.mock("@/lib/auth-server/auth", () => ({
  getAuth: () => {
    if (clientFails) throw new Error("network down for secret@example.com");
    return { api: { signUpEmail: signUpCall, sendVerificationEmail: resendCall } };
  },
  errorCode: (error: unknown) => (error as { body?: { code?: string } }).body?.code,
}));
vi.mock("@/lib/auth-server/db", () => ({
  emailInUse: (email: string) => emailInUse(email),
  verifiedEmail: (email: string) => verifiedEmail(email),
}));
vi.mock("@/lib/auth-server/mail", () => ({
  sendAlreadyVerifiedMail: (...args: unknown[]) => alreadyVerifiedMail(...args),
  reportMailFailure: (error: unknown) => reportMailFailure(error),
}));
vi.mock("@sentry/nextjs", () => ({
  captureException: (...args: unknown[]) => captureException(...args),
}));

const cookieSet = vi.fn();
const cookieDelete = vi.fn();
// Set by a test to make opening the cookie store fail.
let cookiesFails = false;
vi.mock("next/headers", () => ({
  headers: async () => new Headers(),
  cookies: async () => {
    if (cookiesFails) throw new Error("cookie store down for secret@example.com");
    return {
      set: (...args: unknown[]) => cookieSet(...args),
      delete: (name: string) => cookieDelete(name),
    };
  },
}));

import { resendVerification, signUp } from "@/app/sign-up/actions";
import { IDLE } from "@/app/sign-up/state";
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
  signUpCall.mockReset();
  emailInUse.mockReset();
  emailInUse.mockResolvedValue(false);
  resetLimits();
  resendCall.mockReset();
  verifiedEmail.mockReset();
  verifiedEmail.mockResolvedValue(null);
  alreadyVerifiedMail.mockReset();
  reportMailFailure.mockReset();
  captureException.mockReset();
  cookieSet.mockReset();
  cookieDelete.mockReset();
  clientFails = false;
  cookiesFails = false;
});

describe("signUp", () => {
  it("says so when the verification email cannot be sent", async () => {
    signUpCall.mockResolvedValue({});
    resendCall.mockRejectedValue(apiError("BOOM"));
    const state = await signUp(IDLE, form("a@b.co", "12345678"));
    expect(state).toMatchObject({ status: "error", message: expect.stringContaining("could not be sent") });
    expect(await resendVerification("a@b.co")).not.toHaveProperty("retryAfterSeconds");
  });

  it("stops one client after 10 sign-ups in 10 minutes", async () => {
    signUpCall.mockResolvedValue({});
    for (let i = 0; i < 10; i += 1) await signUp(IDLE, form(`p${i}@b.co`, "12345678"));
    const state = await signUp(IDLE, form("p10@b.co", "12345678"));
    expect(state).toMatchObject({ status: "error", message: expect.stringContaining("Too many attempts") });
    expect(signUpCall).toHaveBeenCalledTimes(10);
  });

  it("asks the user to check their email", async () => {
    signUpCall.mockResolvedValue({});
    const state = await signUp(IDLE, form(" Me@Example.com ", "12345678"));
    expect(state).toEqual({ status: "check-email", email: "me@example.com" });
    expect(signUpCall).toHaveBeenCalledWith({
      body: { name: "", email: "me@example.com", password: "12345678" },
      headers: expect.anything(),
    });
  });

  it("rejects a weak password and a malformed email without calling the service", async () => {
    const weak = await signUp(IDLE, form("a@b.co", "1234567"));
    expect(weak).toMatchObject({ status: "error", fieldErrors: { password: expect.any(String) } });
    const bad = await signUp(IDLE, form("nope", "12345678"));
    expect(bad).toMatchObject({ status: "error", fieldErrors: { email: expect.any(String) } });
    expect(signUpCall).not.toHaveBeenCalled();
  });

  it("shows 'already in use' for a taken email, without creating anything", async () => {
    emailInUse.mockResolvedValue(true);
    const state = await signUp(IDLE, form("a@b.co", "12345678"));
    expect(state).toMatchObject({ status: "error", fieldErrors: { email: "This email is already in use." } });
    expect(signUpCall).not.toHaveBeenCalled();
  });

  it("shows a server-side weak password error", async () => {
    signUpCall.mockRejectedValue(apiError("PASSWORD_TOO_SHORT"));
    const state = await signUp(IDLE, form("a@b.co", "12345678"));
    expect(state).toMatchObject({ fieldErrors: { password: "Use at least 8 characters." } });
  });

  it("reports an unknown provider error without the email or password", async () => {
    signUpCall.mockRejectedValue(apiError("FAILED_TO_CREATE_USER"));
    const state = await signUp(IDLE, form("secret@example.com", "hunter2hunter2"));
    expect(state).toMatchObject({ status: "error", message: "Something went wrong. Try again." });
    const reported = JSON.stringify(captureException.mock.calls);
    expect(captureException).toHaveBeenCalledTimes(1);
    expect(reported).not.toContain("secret@example.com");
    expect(reported).not.toContain("hunter2hunter2");
  });

  it("keeps the email and reports a thrown error without personal data", async () => {
    clientFails = true;
    const state = await signUp(IDLE, form("secret@example.com", "hunter2hunter2"));
    expect(state).toMatchObject({
      status: "error",
      email: "secret@example.com",
      message: "Something went wrong. Try again.",
    });
    const reported = JSON.stringify(captureException.mock.calls);
    expect(reported).not.toContain("secret@example.com");
    expect(reported).not.toContain("hunter2hunter2");
  });
});

describe("resendVerification", () => {
  it("sends a new email", async () => {
    resendCall.mockResolvedValue({ status: true });
    expect(await resendVerification(" Me@Example.com ")).toEqual({ status: "sent" });
    expect(resendCall).toHaveBeenCalledWith({ body: { email: "me@example.com" } });
  });

  it("returns the wait time when asked too soon", async () => {
    resendCall.mockResolvedValue({ status: true });
    await resendVerification("a@b.co");
    expect(await resendVerification("a@b.co")).toMatchObject({ status: "error", retryAfterSeconds: 60 });
    expect(resendCall).toHaveBeenCalledTimes(1);
  });

  it("returns a generic message when the client fails", async () => {
    clientFails = true;
    expect(await resendVerification("a@b.co")).toEqual({
      status: "error",
      message: "Something went wrong. Try again.",
    });
  });
});

describe("resendVerification for a verified account (SCRUM-157)", () => {
  beforeEach(() => verifiedEmail.mockResolvedValue("Collector@example.com"));

  it("emails the stored address a sign-in link instead of asking the library", async () => {
    expect(await resendVerification(" collector@EXAMPLE.com ")).toEqual({ status: "sent" });
    expect(verifiedEmail).toHaveBeenCalledWith("collector@example.com");
    expect(alreadyVerifiedMail).toHaveBeenCalledExactlyOnceWith(
      "Collector@example.com",
      "http://localhost:3000/sign-in",
    );
    expect(resendCall).not.toHaveBeenCalled();
  });

  it("takes at least as long as the library's answer, sent or failed", async () => {
    let started = Date.now();
    await resendVerification("a@example.com");
    expect(Date.now() - started).toBeGreaterThanOrEqual(490);
    alreadyVerifiedMail.mockRejectedValue(new Error("refused"));
    started = Date.now();
    await resendVerification("b@example.com");
    expect(Date.now() - started).toBeGreaterThanOrEqual(490);
  });

  it("reports a failed send and answers like a failed verification email", async () => {
    const failure = new Error("secret@example.com refused");
    alreadyVerifiedMail.mockRejectedValue(failure);
    expect(await resendVerification("secret@example.com")).toEqual({
      status: "error",
      message: "Something went wrong. Try again.",
    });
    expect(reportMailFailure).toHaveBeenCalledWith(failure);
    expect(JSON.stringify(captureException.mock.calls)).not.toContain("secret@example.com");
  });

  it("sends one email a minute to an address", async () => {
    await resendVerification("a@example.com");
    expect(await resendVerification("a@example.com")).toMatchObject({ retryAfterSeconds: 60 });
    expect(alreadyVerifiedMail).toHaveBeenCalledTimes(1);
  });

  it("stops one client after 10 requests", async () => {
    alreadyVerifiedMail.mockResolvedValue(undefined);
    await Promise.all(Array.from({ length: 10 }, (_, i) => resendVerification(`p${i}@example.com`)));
    expect(await resendVerification("p10@example.com")).toMatchObject({
      message: expect.stringContaining("Too many attempts"),
    });
    expect(alreadyVerifiedMail).toHaveBeenCalledTimes(10);
  });
});

describe("signUp return-to cookie", () => {
  const ok = {};
  function withNext(next?: string) {
    const data = form("me@example.com", "12345678");
    if (next !== undefined) data.set("next", next);
    return data;
  }

  it("removes an older return path when no next is posted", async () => {
    signUpCall.mockResolvedValue(ok);
    await signUp(IDLE, withNext());
    expect(cookieDelete).toHaveBeenCalledWith("return-to");
    expect(cookieSet).not.toHaveBeenCalled();
  });

  it("removes an older return path when next is not an internal path", async () => {
    signUpCall.mockResolvedValue(ok);
    await signUp(IDLE, withNext("https://example.com"));
    expect(cookieDelete).toHaveBeenCalledWith("return-to");
    expect(cookieSet).not.toHaveBeenCalled();
  });

  it("still saves a valid next path and does not delete it", async () => {
    signUpCall.mockResolvedValue(ok);
    await signUp(IDLE, withNext("/portfolio"));
    expect(cookieSet).toHaveBeenCalledWith("return-to", "/portfolio", expect.objectContaining({ httpOnly: true }));
    expect(cookieDelete).not.toHaveBeenCalled();
  });

  it("leaves the cookie alone when sign-up fails", async () => {
    await signUp(IDLE, form("nope", "12345678"));
    emailInUse.mockResolvedValueOnce(true);
    await signUp(IDLE, withNext());
    signUpCall.mockRejectedValue(apiError("PASSWORD_TOO_SHORT"));
    await signUp(IDLE, withNext());
    expect(cookieDelete).not.toHaveBeenCalled();
    expect(cookieSet).not.toHaveBeenCalled();
  });
});

describe("signUp return-to cookie failure", () => {
  const created = {};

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

  it("still asks to check the email when the cookie store cannot be opened", async () => {
    signUpCall.mockResolvedValue(created);
    cookiesFails = true;
    const state = await signUp(IDLE, withNext("/explore"));
    expect(state).toEqual({ status: "check-email", email: "secret@example.com" });
    expect(captureException).toHaveBeenCalledTimes(1);
    expectNoPersonalData();
  });

  it("still asks to check the email when saving the cookie fails", async () => {
    signUpCall.mockResolvedValue(created);
    cookieSet.mockImplementation(() => {
      throw new Error("write failed for secret@example.com");
    });
    const state = await signUp(IDLE, withNext("/explore"));
    expect(state).toEqual({ status: "check-email", email: "secret@example.com" });
    expect(captureException).toHaveBeenCalledTimes(1);
    expectNoPersonalData();
  });

  it("still asks to check the email when clearing the cookie fails", async () => {
    signUpCall.mockResolvedValue(created);
    cookieDelete.mockImplementation(() => {
      throw new Error("delete failed for secret@example.com");
    });
    const state = await signUp(IDLE, withNext());
    expect(state).toEqual({ status: "check-email", email: "secret@example.com" });
    expect(captureException).toHaveBeenCalledTimes(1);
    expectNoPersonalData();
  });

  it("reports nothing when the cookie store works", async () => {
    signUpCall.mockResolvedValue(created);
    expect(await signUp(IDLE, withNext("/explore"))).toMatchObject({ status: "check-email" });
    expect(cookieSet).toHaveBeenCalledTimes(1);
    expect(await signUp(IDLE, withNext())).toMatchObject({ status: "check-email" });
    expect(cookieDelete).toHaveBeenCalledWith("return-to");
    expect(captureException).not.toHaveBeenCalled();
  });

  it("does not use the cookie store when the sign-up fails", async () => {
    cookiesFails = true;
    emailInUse.mockResolvedValue(true);
    const state = await signUp(IDLE, withNext());
    expect(state).toMatchObject({ status: "error" });
    expect(captureException).not.toHaveBeenCalled();
  });
});
