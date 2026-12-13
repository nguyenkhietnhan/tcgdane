import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/app/sign-in/actions", () => ({ signIn: async () => ({ status: "idle" }) }));
vi.mock("@/app/sign-up/actions", () => ({
  signUp: async () => ({ status: "idle" }),
  resendVerification: async () => ({ status: "sent" }),
}));

import { SignInForm } from "@/app/sign-in/SignInForm";

describe("SignInForm", () => {
  const html = renderToStaticMarkup(<SignInForm />);

  it("has email and password fields with the right autocomplete", () => {
    expect(html).toMatch(/<input[^>]*id="email"[^>]*autoComplete="email"/);
    expect(html).toMatch(/<input[^>]*id="password"[^>]*type="password"|<input[^>]*type="password"[^>]*id="password"/);
    expect(html).toContain('autoComplete="current-password"');
  });

  it("links to the forgot-password page and has a submit button", () => {
    expect(html).toMatch(/<a[^>]*href="\/forgot-password"/);
    expect(html).toContain(">Sign in</button>");
  });

  it("shows no error before anything is submitted", () => {
    expect(html).not.toContain('role="alert"');
  });
});
