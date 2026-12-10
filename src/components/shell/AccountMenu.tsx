"use client";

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
        <button
          type="button"
          className={styles.button}
          aria-disabled="true"
          aria-describedby="sign-in-hint"
        >
          Sign in
        </button>
        <span id="sign-in-hint" className={styles.hint}>
          Coming soon
        </span>
      </div>
    </div>
  );
}
