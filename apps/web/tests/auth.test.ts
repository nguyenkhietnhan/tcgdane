import { describe, expect, it } from "vitest";
import {
  MESSAGES,
  isValidEmail,
  mapAuthError,
  normalizeEmail,
  validateSignUp,
} from "@/lib/auth";

describe("validateSignUp", () => {
  it("accepts a valid email and an 8-character password", () => {
    expect(validateSignUp("a@b.co", "12345678")).toEqual({});
  });

  it("rejects a 7-character password", () => {
    expect(validateSignUp("a@b.co", "1234567").password).toBe(MESSAGES.weakPassword);
  });

  it("rejects a malformed email", () => {
    for (const bad of ["", "a", "a@b", "a b@c.de", "@b.co"]) {
      expect(validateSignUp(bad, "12345678").email).toBe(MESSAGES.invalidEmail);
    }
  });

  it("reports both errors together", () => {
    expect(Object.keys(validateSignUp("x", "y"))).toEqual(["email", "password"]);
  });
});

describe("email", () => {
  it("ignores case and surrounding spaces", () => {
    expect(normalizeEmail("  Me@Example.COM ")).toBe("me@example.com");
    expect(isValidEmail(normalizeEmail("  Me@Example.COM "))).toBe(true);
  });
});

describe("mapAuthError", () => {
  it("maps a duplicate email", () => {
    expect(mapAuthError("USER_ALREADY_EXISTS")).toMatchObject({ field: "email", message: MESSAGES.emailInUse, report: false });
  });

  it("maps a weak and a too long password", () => {
    expect(mapAuthError("PASSWORD_TOO_SHORT")).toMatchObject({ field: "password", message: MESSAGES.weakPassword });
    expect(mapAuthError("PASSWORD_TOO_LONG")).toMatchObject({ field: "password", message: MESSAGES.longPassword });
  });

  it("reports unknown errors", () => {
    expect(mapAuthError("BOOM")).toEqual({ message: MESSAGES.generic, report: true });
  });
});
