"use client";

import {
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useRef,
  useState,
} from "react";
import styles from "./shell.module.css";

/**
 * On small screens, hides its children behind a "Menu" button. On wide screens
 * the button is hidden and the children always show (see shell.module.css).
 */
export function MobileMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "Escape" || !open) return;
    setOpen(false);
    button.current?.focus();
  }

  function onClick(event: MouseEvent) {
    if ((event.target as HTMLElement).closest("a")) setOpen(false);
  }

  return (
    <div className={styles.menu} onKeyDown={onKeyDown}>
      <button
        ref={button}
        type="button"
        className={`${styles.button} ${styles.menuButton}`}
        aria-expanded={open}
        aria-controls="main-menu"
        onClick={() => setOpen(!open)}
      >
        Menu
      </button>
      <div
        id="main-menu"
        className={styles.menuPanel}
        data-open={open}
        onClick={onClick}
      >
        {children}
      </div>
    </div>
  );
}
