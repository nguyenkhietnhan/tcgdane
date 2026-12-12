export const SECTIONS = [
  { label: "Explore", href: "/explore" },
  { label: "Sets", href: "/sets" },
  { label: "Portfolio", href: "/portfolio" },
] as const;

/** A section is current on its own page and on any page inside it. */
export function isCurrentSection(href: string, pathname: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
