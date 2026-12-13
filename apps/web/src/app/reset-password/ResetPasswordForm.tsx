"use client";

import { useActionState } from "react";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth";
import { setNewPassword } from "./actions";
import { IDLE } from "./state";
import styles from "../sign-up/sign-up.module.css";

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState(setNewPassword, IDLE);
  const message = state.status === "error" ? state.message : undefined;

  return (
    <form action={action} className={styles.form} noValidate>
      <label className={styles.label} htmlFor="password">
        New password
      </label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        minLength={MIN_PASSWORD_LENGTH}
        aria-invalid={Boolean(message)}
        aria-describedby={message ? "password-error" : "password-hint"}
        className={styles.field}
      />
      {message ? (
        <p id="password-error" role="alert" className={styles.error}>
          {message}
        </p>
      ) : (
        <p id="password-hint" className={styles.hint}>
          At least {MIN_PASSWORD_LENGTH} characters.
        </p>
      )}
      <button type="submit" className={styles.submit} disabled={pending}>
        {pending ? "Saving…" : "Save new password"}
      </button>
    </form>
  );
}
