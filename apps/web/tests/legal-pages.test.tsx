import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import nextConfig from "../next.config";
import PrivacyPage from "../src/app/privacy/page";
import TakedownPage from "../src/app/takedown/page";
import TermsPage from "../src/app/terms/page";
import { Footer } from "../src/components/shell/Footer";
import { crumbsFor } from "../src/lib/nav";

const pages = {
  terms: renderToStaticMarkup(<TermsPage />),
  privacy: renderToStaticMarkup(<PrivacyPage />),
  takedown: renderToStaticMarkup(<TakedownPage />),
};

describe("legal pages (SCRUM-154)", () => {
  it.each(Object.entries(pages))("%s gives the contact address as an email link", (_, html) => {
    expect(html).toContain('href="mailto:contact@tcgdane.com"');
    expect(html).not.toContain("CHECK");
  });

  it("dates the terms and the privacy policy", () => {
    expect(pages.terms).toContain("26 December 2026");
    expect(pages.privacy).toContain("26 December 2026");
  });

  it("names what is kept in the browser (SCRUM-164)", () => {
    for (const item of ["Currency choice:", "Return page:", "Recent searches:", "Google sign-in, another short-lived cookie"]) {
      expect(pages.privacy).toContain(item);
    }
    expect(pages.privacy).toContain("watched cards you enter.</li>");
  });

  it("states that prices are third-party estimates and links to the takedown page", () => {
    expect(pages.terms).toContain("Prices come from third parties");
    expect(pages.terms).toContain("They are estimates");
    expect(pages.terms).toContain('href="/takedown"');
  });

  it("is linked from the footer with the fan-made line", () => {
    const footer = renderToStaticMarkup(<Footer />);
    for (const path of ["/terms", "/privacy", "/takedown"]) expect(footer).toContain(`href="${path}"`);
    expect(footer).toContain("fan-made tool, not affiliated with The Pokémon Company");
  });

  it("names each page in the breadcrumb", () => {
    expect(crumbsFor("/terms").at(-1)).toEqual({ label: "Terms of use" });
    expect(crumbsFor("/privacy").at(-1)).toEqual({ label: "Privacy policy" });
    expect(crumbsFor("/takedown").at(-1)).toEqual({ label: "Takedown and contact" });
  });

  it("sends /contact to the takedown page", async () => {
    // The Sentry wrapper keeps the app's own redirects.
    const redirects = await nextConfig.redirects!();
    expect(redirects).toContainEqual({ source: "/contact", destination: "/takedown", permanent: false });
  });
});
