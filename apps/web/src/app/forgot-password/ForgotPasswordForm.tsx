"use client";

import Link from "next/link";
import { useActionState } from "react";
import { MESSAGES } from "@/lib/auth";
import { withReturnPath } from "@/lib/return-path";
import { requestReset } from "./actions";
import { IDLE } from "./state";
import styles from "../sign-up/sign-up.module.css";

export function ForgotPasswordForm({
  linkInvalid = false,
  next = null,
}: {
  linkInvalid?: boolean;
  next?: string | null;
}) {
  const [state, action, pending] = useActionState(requestReset, IDLE);

  if (state.status === "sent") {
    return (
      <div className={styles.form} role="status">
        <p>{MESSAGES.resetSent}</p>
        <p className={styles.hint}>
          <Link href={withReturnPath("/sign-in", next)}>Back to sign in</Link>
        </p>
      </div>
    );
  }

  return (
    <form action={action} className={styles.form} noValidate>
      {linkInvalid && state.status === "idle" && (
        <p role="alert" className={styles.error}>
          {MESSAGES.resetLinkInvalid}
        </p>
      )}
      {state.status === "error" && (
        <p role="alert" className={styles.error}>
          {state.message}
        </p>
      )}
      <label className={styles.label} htmlFor="email">
        Email
      </label>
      <input
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={state.status === "error" ? state.email : ""}
        className={styles.field}
      />
      <button type="submit" className={styles.submit} disabled={pending}>
        {pending ? "Sending…" : "Send reset link"}
      </button>
      <p className={styles.hint}>
        <Link href={withReturnPath("/sign-in", next)}>Back to sign in</Link>
      </p>
    </form>
  );
}
