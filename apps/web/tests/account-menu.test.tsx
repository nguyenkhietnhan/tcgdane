import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/app/sign-in/actions", () => ({ signOut: async () => {} }));

import { AccountMenu } from "@/components/shell/AccountMenu";

describe("AccountMenu", () => {
  it("offers sign-in and sign-up when signed out", () => {
    const html = renderToStaticMarkup(<AccountMenu />);
    expect(html).toMatch(/<a[^>]*href="\/sign-in"[^>]*>Sign in</);
    expect(html).toMatch(/<a[^>]*href="\/sign-up"[^>]*>Sign up</);
    expect(html).not.toContain("Sign out");
    expect(html).not.toContain('href="/account"');
  });

  it("shows the account and a sign-out button when signed in", () => {
    const html = renderToStaticMarkup(<AccountMenu email="me@example.com" />);
    expect(html).toContain("Signed in as me@example.com");
    expect(html).toMatch(/<button[^>]*type="submit"[^>]*>Sign out</);
    expect(html).not.toContain('href="/sign-in"');
    expect(html).toMatch(/<a[^>]*href="\/account"[^>]*>Delete account</);
  });
});
