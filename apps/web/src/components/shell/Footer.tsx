import Link from "next/link";
import { LEGAL_LINKS, SITE_TITLE } from "@/lib/site";
import styles from "./shell.module.css";

/** The build version (a tag number or short commit), or "dev" for a local build. SCRUM-67. */
export function versionLabel(version = process.env.NEXT_PUBLIC_APP_VERSION): string {
  return version || "dev";
}

export function Footer({ version = process.env.NEXT_PUBLIC_APP_VERSION }: { version?: string }) {
  return (
    <footer className={styles.footer}>
      <p>
        TCG Dane is a fan-made tool, not affiliated with The Pokémon Company, Nintendo, Creatures
        Inc., Game Freak, TCGplayer or TCGdex. Card data and images from TCGdex; prices from TCGCSV
        (TCGplayer) are estimates.
      </p>
      <nav aria-label="Legal" className={styles.footerLinks}>
        {LEGAL_LINKS.map(({ label, href }) => (
          <Link key={href} href={href}>
            {label}
          </Link>
        ))}
      </nav>
      {SITE_TITLE} <span data-testid="app-version">{versionLabel(version)}</span>
    </footer>
  );
}
