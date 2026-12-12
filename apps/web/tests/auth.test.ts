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
    expect(mapAuthError({ code: "user_already_exists" })).toMatchObject({
      field: "email",
      message: MESSAGES.emailInUse,
      report: false,
    });
  });

  it("maps a weak password", () => {
    expect(mapAuthError({ code: "weak_password" })).toMatchObject({
      field: "password",
      message: MESSAGES.weakPassword,
    });
  });

  it("reads the wait time from a rate-limit error", () => {
    const mapped = mapAuthError({
      code: "over_email_send_rate_limit",
      message: "For security purposes, you can only request this after 42 seconds.",
    });
    expect(mapped.retryAfterSeconds).toBe(42);
    expect(mapped.message).toContain("42 seconds");
  });

  it("falls back to 60 seconds when no time is given", () => {
    expect(mapAuthError({ code: "over_email_send_rate_limit" }).retryAfterSeconds).toBe(60);
  });

  it("reports unknown errors without exposing their text", () => {
    const mapped = mapAuthError({ code: "boom", message: "secret detail" });
    expect(mapped.report).toBe(true);
    expect(mapped.message).toBe(MESSAGES.generic);
  });
});
