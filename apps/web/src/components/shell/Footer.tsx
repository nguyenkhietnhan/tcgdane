import { SITE_TITLE } from "@/lib/site";
import styles from "./shell.module.css";

/** The build version (a tag number or short commit), or "dev" for a local build. SCRUM-67. */
export function versionLabel(version = process.env.NEXT_PUBLIC_APP_VERSION): string {
  return version || "dev";
}

export function Footer({ version = process.env.NEXT_PUBLIC_APP_VERSION }: { version?: string }) {
  return (
    <footer className={styles.footer}>
      {SITE_TITLE} <span data-testid="app-version">{versionLabel(version)}</span>
    </footer>
  );
}
