"use client";

import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import { withReturnPath } from "@/lib/return-path";
import { resendVerification } from "@/app/sign-up/actions";
import { CheckEmail } from "@/app/sign-up/SignUpForm";
import { signIn } from "./actions";
import { IDLE } from "./state";
import styles from "../sign-up/sign-up.module.css";

export function SignInForm({ next = null }: { next?: string | null }) {
  const [state, action, pending] = useActionState(signIn, IDLE);
  const [resentTo, setResentTo] = useState<string>();

  if (resentTo) return <CheckEmail email={resentTo} />;

  const errors = state.status === "error" ? state.fieldErrors : {};
  const message = state.status === "error" ? state.message : undefined;

  return (
    <>
      {state.status === "unverified" && (
        <Unverified
          email={state.email}
          message={state.message}
          onSent={setResentTo}
        />
      )}
      <form action={action} className={styles.form} noValidate>
        {next && <input type="hidden" name="next" value={next} />}
        {message && (
          <p role="alert" className={styles.error}>
            {message}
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
          defaultValue={state.status === "idle" ? "" : state.email}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
          className={styles.field}
        />
        {errors.email && (
          <p id="email-error" role="alert" className={styles.error}>
            {errors.email}
          </p>
        )}
        <label className={styles.label} htmlFor="password">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "password-error" : undefined}
          className={styles.field}
        />
        {errors.password && (
          <p id="password-error" role="alert" className={styles.error}>
            {errors.password}
          </p>
        )}
        <button type="submit" className={styles.submit} disabled={pending}>
          {pending ? "Signing in…" : "Sign in"}
        </button>
        <p className={styles.hint}>
          <Link href={withReturnPath("/forgot-password", next)}>Forgot your password?</Link>
        </p>
        <p className={styles.hint}>
          <Link href={withReturnPath("/sign-up", next)}>Create an account</Link>
        </p>
      </form>
    </>
  );
}

/** The account exists but its email is not verified: offer to send the link again. */
function Unverified({
  email,
  message,
  onSent,
}: {
  email: string;
  message: string;
  onSent: (email: string) => void;
}) {
  const [note, setNote] = useState<string>();
  const [pending, startTransition] = useTransition();

  function resend() {
    setNote(undefined);
    startTransition(async () => {
      const result = await resendVerification(email);
      if (result.status === "sent") onSent(email);
      else setNote(result.message);
    });
  }

  return (
    <div className={styles.form} role="alert">
      <p className={styles.error}>{message}</p>
      <button type="button" className={styles.submit} onClick={resend} disabled={pending}>
        Send the verification email again
      </button>
      {note && <p className={styles.hint}>{note}</p>}
    </div>
  );
}
