import type { ReactNode } from "react";
import { CONTACT_EMAIL } from "@/lib/site";
import styles from "./legal.module.css";

/** The contact address as a link that opens an email. */
export function ContactLink() {
  return <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
}

/**
 * The frame of the terms, privacy and takedown pages (SCRUM-154). The wording is the owner's
 * (planning/legal/legal-text-draft.md); change it there first.
 */
export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated?: string;
  children: ReactNode;
}) {
  return (
    <main className={styles.main}>
      <h1>{title}</h1>
      {updated && <p className={styles.updated}>Last updated: {updated}</p>}
      {children}
    </main>
  );
}
