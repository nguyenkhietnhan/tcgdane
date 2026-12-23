import { describe, expect, it } from "vitest";
import {
  MESSAGES,
  mapSignInError,
  validateNewPassword,
  validateSignIn,
} from "@/lib/auth";

describe("validateSignIn", () => {
  it("accepts a valid email and any non-empty password", () => {
    expect(validateSignIn("a@b.co", "x")).toEqual({});
  });

  it("flags a missing or badly formed email and an empty password", () => {
    expect(validateSignIn("", "x").email).toBe(MESSAGES.invalidEmail);
    expect(validateSignIn("not-an-email", "x").email).toBe(MESSAGES.invalidEmail);
    expect(validateSignIn("a@b.co", "").password).toBe(MESSAGES.passwordRequired);
  });
});

describe("validateNewPassword", () => {
  it("refuses 7 characters and accepts 8", () => {
    expect(validateNewPassword("1234567").password).toBe(MESSAGES.weakPassword);
    expect(validateNewPassword("12345678")).toEqual({});
  });
});

describe("mapSignInError", () => {
  it("gives one result for wrong password and unknown email", () => {
    expect(mapSignInError("INVALID_EMAIL_OR_PASSWORD")).toEqual({
      kind: "invalid-credentials",
      message: MESSAGES.invalidCredentials,
    });
  });

  it("recognises an unverified email", () => {
    expect(mapSignInError("EMAIL_NOT_VERIFIED").kind).toBe("unverified");
  });

  it("reports anything unexpected", () => {
    expect(mapSignInError("BOOM")).toMatchObject({
      kind: "failed",
      report: true,
    });
  });
});
