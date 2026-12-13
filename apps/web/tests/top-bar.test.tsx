import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { TopBar } from "@/components/shell/TopBar";

vi.mock("next/navigation", () => ({ usePathname: () => "/sets" }));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({}) }));
vi.mock("@/app/sign-in/actions", () => ({ signOut: async () => {} }));

const html = renderToStaticMarkup(<TopBar />);

/** The opening tag that contains the given text, e.g. an attribute. */
function tagWith(text: string) {
  return html.match(/<[a-z][^>]*>/g)?.find((tag) => tag.includes(text)) ?? "";
}

describe("TopBar", () => {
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
    expect(html.match(/aria-current/g)).toHaveLength(1);
  });

  it("has a search box that is reachable but unavailable", () => {
    const search = tagWith('aria-label="Search"');

    expect(search).toContain('aria-disabled="true"');
    expect(search).toContain("readOnly");
    expect(search).not.toMatch(/\sdisabled/);
    expect(html).toContain("Search is coming soon");
  });

  it("offers USD as the only currency", () => {
    expect(html.match(/<option/g)).toHaveLength(1);
    expect(html).toContain(">USD</option>");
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
