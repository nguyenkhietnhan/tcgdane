export const SECTIONS = [
  { label: "Home", href: "/" },
  { label: "Explore", href: "/explore" },
  { label: "Sets", href: "/sets" },
  { label: "Portfolio", href: "/portfolio" },
] as const;

/** A section is current on its own page and on any page inside it. */
export function isCurrentSection(href: string, pathname: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export type Crumb = { label: string; href?: string };

const PAGES: Record<string, string> = {
  account: "Account",
  cards: "Card",
  "forgot-password": "Forgot password",
  "reset-password": "Reset password",
  "sign-in": "Sign in",
  "sign-up": "Sign up",
  terms: "Terms of use",
  privacy: "Privacy policy",
  takedown: "Takedown and contact",
};

/**
 * The trail shown above a page, from its address. The last entry is the page itself and has no
 * link. A detail page is named by its kind ("Card", "Set"), so no data is read for it.
 */
export function crumbsFor(pathname: string): Crumb[] {
  const [first, second] = pathname.split("/").filter(Boolean);
  if (!first) return [{ label: "Home" }];
  const home = { label: "Home", href: "/" };
  const section = SECTIONS.find((s) => s.href === `/${first}`);
  if (!section) return [home, { label: PAGES[first] ?? "Page" }];
  if (!second) return [home, { label: section.label }];
  return [home, { ...section }, { label: first === "sets" ? "Set" : "Portfolio" }];
}
