import Link from "next/link";
import { Suspense } from "react";
import { SITE_TITLE } from "@/lib/site";
import { NavLinks, NavList } from "./NavLinks";
import styles from "./shell.module.css";

/** The sections: a sidebar on a wide screen, a bar at the bottom of a phone (SCRUM-135). */
export function SideNav() {
  return (
    <div className={styles.sidebar}>
      <Link href="/" className={styles.brand}>
        {SITE_TITLE}
      </Link>
      {/* usePathname needs a boundary on dynamic routes. */}
      <Suspense fallback={<NavList />}>
        <NavLinks />
      </Suspense>
    </div>
  );
}
