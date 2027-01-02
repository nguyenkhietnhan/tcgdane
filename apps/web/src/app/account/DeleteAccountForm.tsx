"use client";

import { useActionState, useState } from "react";
import { deleteMyAccount } from "./actions";
import { IDLE } from "./state";
import styles from "../sign-up/sign-up.module.css";

export function DeleteAccountForm() {
  const [state, action, pending] = useActionState(deleteMyAccount, IDLE);
  // Controlled, so that the tick survives a refused or failed attempt.
  const [confirmed, setConfirmed] = useState(false);

  return (
    <form action={action} className={styles.form} noValidate>
      {state.message && (
        <p role="alert" className={styles.error}>
          {state.message}
        </p>
      )}
      <label>
        <input
          type="checkbox"
          name="confirm"
          checked={confirmed}
          onChange={(event) => setConfirmed(event.target.checked)}
        />{" "}
        I understand that this cannot be undone
      </label>
      <button type="submit" className={styles.submit} disabled={pending}>
        {pending ? "Deleting…" : "Delete account"}
      </button>
    </form>
  );
}
