"use client";

import Link from "next/link";
import { useActionState, useEffect, useState, useTransition } from "react";
import { track } from "@/lib/analytics/track";
import { MESSAGES, RESEND_COOLDOWN_SECONDS, normalizeEmail } from "@/lib/auth";
import { withReturnPath } from "@/lib/return-path";
import { resendVerification, signUp } from "./actions";
import { IDLE } from "./state";
import styles from "./sign-up.module.css";

export function SignUpForm({
  linkExpired = false,
  next = null,
}: {
  linkExpired?: boolean;
  next?: string | null;
}) {
  const [state, action, pending] = useActionState(signUp, IDLE);
  const [resentTo, setResentTo] = useState<string>();
  // An account was asked for; the address is not recorded.
  useEffect(() => {
    if (state.status === "check-email") track({ name: "sign_up" });
  }, [state.status]);

  if (state.status === "check-email") {
    return <CheckEmail email={state.email} />;
  }
  if (resentTo) {
    return <CheckEmail email={resentTo} />;
  }

  const errors = state.status === "error" ? state.fieldErrors : {};
  const message = state.status === "error" ? state.message : undefined;

  return (
    <>
      {linkExpired && <ExpiredLink onSent={setResentTo} />}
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
          defaultValue={state.status === "error" ? state.email : ""}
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
          autoComplete="new-password"
          required
          minLength={8}
          aria-invalid={Boolean(errors.password)}
          aria-describedby={
            errors.password ? "password-error" : "password-hint"
          }
          className={styles.field}
        />
        {errors.password ? (
          <p id="password-error" role="alert" className={styles.error}>
            {errors.password}
          </p>
        ) : (
          <p id="password-hint" className={styles.hint}>
            At least 8 characters.
          </p>
        )}
        <button type="submit" className={styles.submit} disabled={pending}>
          {pending ? "Creating account…" : "Create account"}
        </button>
        <p className={styles.hint}>
          <Link href={withReturnPath("/sign-in", next)}>Already have an account? Sign in</Link>
        </p>
      </form>
    </>
  );
}

export function CheckEmail({ email }: { email: string }) {
  const [wait, setWait] = useState(RESEND_COOLDOWN_SECONDS);
  const [note, setNote] = useState<string>();
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  function resend() {
    setNote(undefined);
    startTransition(async () => {
      const result = await resendVerification(email);
      if (result.status === "sent") {
        setNote("A new email is on its way.");
        setWait(RESEND_COOLDOWN_SECONDS);
      } else {
        setNote(result.message);
        if (result.retryAfterSeconds) setWait(result.retryAfterSeconds);
      }
    });
  }

  return (
    <div className={styles.form} role="status">
      <h2>Check your email</h2>
      <p>
        We sent a link to <strong>{email}</strong>. Open it to verify your
        address. You can not save anything until you do.
      </p>
      <button
        type="button"
        className={styles.submit}
        onClick={resend}
        disabled={pending || wait > 0}
      >
        {wait > 0 ? `Send again in ${wait}s` : "Send the email again"}
      </button>
      {note && <p className={styles.hint}>{note}</p>}
    </div>
  );
}

/** An expired or used link: ask for the email again and send a new one. */
function ExpiredLink({ onSent }: { onSent: (email: string) => void }) {
  const [note, setNote] = useState<string>();
  const [pending, startTransition] = useTransition();

  function send(formData: FormData) {
    const email = normalizeEmail(String(formData.get("resend-email") ?? ""));
    setNote(undefined);
    startTransition(async () => {
      const result = await resendVerification(email);
      if (result.status === "sent") onSent(email);
      else setNote(result.message);
    });
  }

  return (
    <form action={send} className={styles.form}>
      <p role="alert" className={styles.error}>
        {MESSAGES.linkExpired}
      </p>
      <label className={styles.label} htmlFor="resend-email">
        Email
      </label>
      <input
        id="resend-email"
        name="resend-email"
        type="email"
        autoComplete="email"
        required
        className={styles.field}
      />
      <button type="submit" className={styles.submit} disabled={pending}>
        Send a new link
      </button>
      {note && (
        <p role="alert" className={styles.error}>
          {note}
        </p>
      )}
    </form>
  );
}
