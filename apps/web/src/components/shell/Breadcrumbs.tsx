"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { crumbsFor } from "@/lib/nav";
import styles from "./shell.module.css";

/** Where the visitor is, above the page. */
export function Breadcrumbs() {
  return (
    <nav aria-label="Breadcrumb" className={styles.crumbs}>
      <ol>
        {crumbsFor(usePathname()).map(({ label, href }) => (
          <li key={href ?? "page"}>{href ? <Link href={href}>{label}</Link> : <span aria-current="page">{label}</span>}</li>
        ))}
      </ol>
    </nav>
  );
}
