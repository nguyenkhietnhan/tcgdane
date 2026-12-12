import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/app/sign-up/actions", () => ({
  signUp: vi.fn(),
  resendVerification: vi.fn(),
}));

import { CheckEmail, SignUpForm } from "@/app/sign-up/SignUpForm";

describe("SignUpForm", () => {
  const html = renderToStaticMarkup(<SignUpForm />);

  it("shows the email and password fields with the password rule", () => {
    expect(html).toMatch(/<input[^>]*name="email"/);
    expect(html).toMatch(/<input[^>]*name="password"[^>]*type="password"|<input[^>]*type="password"[^>]*name="password"/);
    expect(html).toContain("At least 8 characters.");
    expect(html).toContain("Create account");
  });

  it("shows no error at first", () => {
    expect(html).not.toContain('role="alert"');
  });

  it("explains an expired or used link", () => {
    const expired = renderToStaticMarkup(<SignUpForm linkExpired />);
    expect(expired).toContain("expired or was already used");
    expect(expired).toContain('role="alert"');
  });

  it("offers a new link on an expired or used link, without a password", () => {
    const expired = renderToStaticMarkup(<SignUpForm linkExpired />);
    expect(expired).toContain("Send a new link");
    expect(expired).toMatch(/<input[^>]*name="resend-email"/);
    // Forms must not be nested.
    expect(expired.match(/<form/g)).toHaveLength(2);
    expect(expired).not.toMatch(/<form[^>]*>(?:(?!<\/form>)[\s\S])*<form/);
  });

  it("shows the check-your-email state with a disabled resend countdown", () => {
    const check = renderToStaticMarkup(<CheckEmail email="me@example.com" />);
    expect(check).toContain("Check your email");
    expect(check).toContain("me@example.com");
    expect(check).toMatch(/<button[^>]*disabled[^>]*>Send again in 60s</);
  });
});
