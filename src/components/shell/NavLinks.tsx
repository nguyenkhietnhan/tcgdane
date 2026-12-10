"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isCurrentSection, SECTIONS } from "@/lib/nav";
import styles from "./shell.module.css";

/** The section links. With no pathname, none is marked as current. */
export function NavList({ pathname }: { pathname?: string }) {
  return (
    <nav aria-label="Main" className={styles.nav}>
      {SECTIONS.map(({ label, href }) => (
        <Link
          key={href}
          href={href}
          className={styles.link}
          aria-current={
            pathname && isCurrentSection(href, pathname) ? "page" : undefined
          }
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function NavLinks() {
  return <NavList pathname={usePathname()} />;
}
