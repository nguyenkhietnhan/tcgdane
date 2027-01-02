"use client";

import Link from "next/link";
import { type KeyboardEvent, useRef, useState } from "react";
import { signOut } from "@/app/sign-in/actions";
import styles from "./shell.module.css";

/** Signed out when `email` is missing; otherwise shows the account and a sign-out button. */
export function AccountMenu({ email }: { email?: string }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "Escape" || !open) return;
    // Keep the surrounding mobile menu open.
    event.stopPropagation();
    setOpen(false);
    button.current?.focus();
  }

  return (
    <div className={styles.account} onKeyDown={onKeyDown}>
      <button
        ref={button}
        type="button"
        className={styles.button}
        aria-expanded={open}
        aria-controls="account-panel"
        onClick={() => setOpen(!open)}
      >
        Account
      </button>
      <div id="account-panel" className={styles.accountPanel} hidden={!open}>
        {email ? (
          <>
            <span className={styles.hint}>Signed in as {email}</span>
            <Link href="/account" className={styles.button} onClick={() => setOpen(false)}>
              Delete account
            </Link>
            <form action={signOut}>
              <button type="submit" className={styles.button}>
                Sign out
              </button>
            </form>
          </>
        ) : (
          <>
            <Link href="/sign-in" className={styles.button}>
              Sign in
            </Link>
            <Link href="/sign-up" className={styles.button}>
              Sign up
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
