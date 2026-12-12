import Link from "next/link";
import { Suspense } from "react";
import { SITE_TITLE } from "@/lib/site";
import { AccountMenu } from "./AccountMenu";
import { MobileMenu } from "./MobileMenu";
import { NavLinks, NavList } from "./NavLinks";
import styles from "./shell.module.css";

export function TopBar() {
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.siteName}>
        {SITE_TITLE}
      </Link>
      <MobileMenu>
        {/* usePathname needs a boundary on dynamic routes. */}
        <Suspense fallback={<NavList />}>
          <NavLinks />
        </Suspense>
        <div className={styles.search}>
          <input
            type="search"
            className={styles.field}
            placeholder="Search"
            aria-label="Search"
            aria-disabled="true"
            aria-describedby="search-hint"
            readOnly
          />
          <span id="search-hint" className={styles.hint}>
            Search is coming soon
          </span>
        </div>
        <select className={styles.field} aria-label="Currency" defaultValue="USD">
          <option value="USD">USD</option>
        </select>
        <AccountMenu />
      </MobileMenu>
    </header>
  );
}
