import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/app/forgot-password/actions", () => ({ requestReset: async () => ({ status: "idle" }) }));
vi.mock("@/app/reset-password/actions", () => ({ setNewPassword: async () => ({ status: "idle" }) }));

import { ForgotPasswordForm } from "@/app/forgot-password/ForgotPasswordForm";
import { ResetPasswordForm } from "@/app/reset-password/ResetPasswordForm";
import { MESSAGES } from "@/lib/auth";

describe("ForgotPasswordForm", () => {
  it("asks for an email and links back to sign-in", () => {
    const html = renderToStaticMarkup(<ForgotPasswordForm />);
    expect(html).toContain('id="email"');
    expect(html).toContain("Send reset link");
    expect(html).toMatch(/<a[^>]*href="\/sign-in"/);
    expect(html).not.toContain('role="alert"');
  });

  it("explains an expired or used link", () => {
    const html = renderToStaticMarkup(<ForgotPasswordForm linkInvalid />);
    expect(html).toContain(MESSAGES.resetLinkInvalid);
  });
});

describe("ResetPasswordForm", () => {
  it("has one new-password field with the length hint", () => {
    const html = renderToStaticMarkup(<ResetPasswordForm />);
    expect(html).toContain('autoComplete="new-password"');
    expect(html).toContain("At least 8 characters.");
    expect(html.match(/type="password"/g)).toHaveLength(1);
  });
});
