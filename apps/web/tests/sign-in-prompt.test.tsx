import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SignInPrompt } from "@/components/auth/SignInPrompt";

describe("SignInPrompt", () => {
  it("links to sign-in and sign-up with the return path", () => {
    const html = renderToStaticMarkup(<SignInPrompt returnTo="/portfolio" />);
    expect(html).toContain('href="/sign-in?next=%2Fportfolio"');
    expect(html).toContain('href="/sign-up?next=%2Fportfolio"');
    expect(html).toContain("Sign in to continue");
  });

  it("drops an invalid return path", () => {
    const html = renderToStaticMarkup(<SignInPrompt returnTo="//example.com" />);
    expect(html).toContain('href="/sign-in"');
    expect(html).not.toContain("example.com");
  });
});
