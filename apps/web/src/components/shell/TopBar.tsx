import Link from "next/link";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { SITE_TITLE } from "@/lib/site";
import { AccountMenu } from "./AccountMenu";
import { MobileMenu } from "./MobileMenu";
import { NavLinks, NavList } from "./NavLinks";
import styles from "./shell.module.css";

/** Reads the signed-in user. Request data, so it sits behind Suspense. */
async function AccountSlot() {
  let email: string | undefined;
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    email = data.user?.email ?? undefined;
  } catch {
    // Supabase missing or unreachable: show the signed-out menu.
  }
  return <AccountMenu email={email} />;
}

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
        <Suspense fallback={<AccountMenu />}>
          <AccountSlot />
        </Suspense>
      </MobileMenu>
    </header>
  );
}
