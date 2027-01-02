import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { SideNav } from "@/components/shell/SideNav";
import { TopBar } from "@/components/shell/TopBar";

vi.mock("next/navigation", () => ({ usePathname: () => "/sets" }));
vi.mock("@/lib/auth-server/session", () => ({ getSessionUser: async () => null }));
vi.mock("@/app/sign-in/actions", () => ({ signOut: async () => {} }));
vi.mock("@/app/currency-actions", () => ({ setCurrency: async () => {} }));

// As the layout places them: the sections, then the top bar.
const html = renderToStaticMarkup(
  <>
    <SideNav />
    <TopBar />
  </>,
);

/** The opening tag that contains the given text, e.g. an attribute. */
function tagWith(text: string) {
  return html.match(/<[a-z][^>]*>/g)?.find((tag) => tag.includes(text)) ?? "";
}

describe("app shell", () => {
  it("shows the controls in order", () => {
    const positions = [
      'href="/"',
      'href="/explore"',
      'href="/sets"',
      'href="/portfolio"',
      'aria-label="Search"',
      'aria-label="Currency"',
      ">Account<",
    ].map((text) => html.indexOf(text));

    expect(positions).not.toContain(-1);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it("marks only the current section", () => {
    expect(tagWith('href="/sets"')).toContain('aria-current="page"');
    // One in the section list, one naming the page at the end of the breadcrumb.
    expect(html.match(/aria-current/g)).toHaveLength(2);
  });

  it("has a working search box", () => {
    const search = tagWith('aria-label="Search"');

    expect(search).toContain('type="search"');
    expect(search).not.toContain("readOnly");
    expect(search).not.toContain("aria-disabled");
    expect(html).not.toContain("Search is coming soon");
  });

  it("offers USD and VND, with USD selected", () => {
    expect(html.match(/<option/g)).toHaveLength(2);
    expect(html).toMatch(/<option value="USD" selected="">USD<\/option>/);
    expect(html).toContain('<option value="VND">VND</option>');
  });

  it("has a closed account menu that links to sign-in and sign-up while signed out", () => {
    expect(html).toMatch(/<button[^>]*aria-expanded="false"[^>]*>Account</);
    expect(html).toMatch(/<a[^>]*href="\/sign-in"[^>]*>Sign in</);
    expect(html).toMatch(/<a[^>]*href="\/sign-up"[^>]*>Sign up</);
    expect(html).not.toContain("Sign in is coming soon");
  });

  it("has a closed Menu button for small screens", () => {
    expect(html).toMatch(/<button[^>]*aria-expanded="false"[^>]*>Menu</);
  });
});
