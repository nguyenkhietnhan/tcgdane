"use client";

import Link from "next/link";
import { type KeyboardEvent, useRef, useState } from "react";
import styles from "./shell.module.css";

export function AccountMenu() {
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
        <Link href="/sign-up" className={styles.button}>
          Sign up
        </Link>
        <span id="sign-in-hint" className={styles.hint}>
          Sign in is coming soon
        </span>
      </div>
    </div>
  );
}
